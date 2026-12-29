// The few pieces of WebGL and vector maths the globe needs.
const HEAD = "#version 300 es\nprecision highp float;\nprecision highp int;\n";

export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => add(a, b, -1);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** "#rrggbb" as light, not as numbers on a screen. */
export const colour = (hex) => [1, 3, 5].map((i) => {
  const c = parseInt(hex.slice(i, i + 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

/** Projection times view, for a camera with the axes `side`, `up`, `ahead`. `shift` moves the picture, in halves of the screen. */
export const cameraMatrix = ({ eye, side, up, ahead }, tan, aspect, near, far, shift) => {
  const px = 1 / (tan * aspect);
  const py = 1 / tan;
  const pz = (far + near) / (near - far);
  const pw = (2 * far * near) / (near - far);
  const out = new Float32Array(16);
  const rows = [side, up, ahead.map((v) => -v)];
  const moved = rows.map((r) => -dot(r, eye));
  for (let i = 0; i < 4; i += 1) {
    const [x, y, z] = i < 3 ? rows.map((r) => r[i]) : moved;
    const w = i < 3 ? 0 : 1;
    out[i * 4] = x * px - z * shift[0];
    out[i * 4 + 1] = y * py - z * shift[1];
    out[i * 4 + 2] = z * pz + w * pw;
    out[i * 4 + 3] = -z;
  }
  return out;
};

export const createProgram = (gl, vertex, fragment) => {
  const program = gl.createProgram();
  const shaders = [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].map(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, HEAD + source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  return { program, shaders };
};
/** Checked after all of them were started, so that the driver can compile them side by side. */
export const finishProgram = (gl, { program, shaders }) => {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(shaders.map((s) => gl.getShaderInfoLog(s)).join("\n") || gl.getProgramInfoLog(program));
  }
  const places = {};
  const set = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i += 1) {
    const { name, type } = gl.getActiveUniform(program, i);
    const at = gl.getUniformLocation(program, name);
    places[name] = at;
    set[name] = {
      [gl.FLOAT]: (v) => gl.uniform1f(at, v),
      [gl.FLOAT_VEC2]: (v) => gl.uniform2fv(at, v),
      [gl.FLOAT_VEC3]: (v) => gl.uniform3fv(at, v),
      [gl.FLOAT_VEC4]: (v) => gl.uniform4fv(at, v),
      [gl.FLOAT_MAT4]: (v) => gl.uniformMatrix4fv(at, false, v),
      [gl.INT]: (v) => gl.uniform1i(at, v),
      [gl.SAMPLER_2D]: (v) => gl.uniform1i(at, v),
    }[type];
  }
  return {
    use: () => gl.useProgram(program),
    /** Sets whatever this program knows and ignores the rest. */
    set: (values) => Object.entries(values).forEach(([name, value]) => set[name]?.(value)),
  };
};

/** Corners on the graphics card. `layout` lists how many numbers belong to each attribute, in order. */
export const createShape = (gl, corners, layout, index) => {
  const array = gl.createVertexArray();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  const stride = layout.reduce((a, b) => a + b, 0);
  let offset = 0;
  layout.forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4);
    offset += size;
  });
  if (index) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  const count = index ? index.length : corners.length / stride;
  return (mode = gl.TRIANGLES) => {
    gl.bindVertexArray(array);
    if (index) gl.drawElements(mode, count, gl.UNSIGNED_INT, 0);
    else gl.drawArrays(mode, 0, count);
  };
};

export const createTexture = (gl, source, { repeat = false, mipmaps = true } = {}) => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mipmaps) {
    gl.generateMipmap(gl.TEXTURE_2D);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  return texture;
};
