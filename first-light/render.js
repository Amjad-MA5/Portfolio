// The renderer. One real light, the ember, with shadows in every direction. Everything that has
// woken up is splatted into a small light map of the ground instead, so a hundred lamps and
// windows cost no more than one. Then bloom, a tilt-shift blur and a little film grain.
import { STRIDE, multiply, perspective, lookAt } from "./geometry.js";
import { WORLD } from "./terrain.js";

const HEAD = "#version 300 es\nprecision highp float;\nprecision highp int;\n";

const MODEL_VERTEX = `${HEAD}
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aNormal;
layout(location = 2) in vec4 aColor;
layout(location = 3) in uvec2 aLight;
uniform mat4 uCamera;
uniform mat4 uModel;
uniform vec4 uWake[32];
out vec3 vPosition;
out vec3 vNormal;
out vec3 vColor;
out float vEdge;
out float vGlow;
out float vLit;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vPosition = world.xyz;
  vNormal = mat3(uModel) * aNormal.xyz;
  vEdge = aNormal.w;
  vColor = pow(aColor.rgb, vec3(2.2));
  float wake = uWake[aLight.x >> 2u][aLight.x & 3u];
  float phase = float(aLight.y) / 65535.0;
  float since = wake * 1.04 - phase;
  vLit = smoothstep(0.0, 0.04, since);
  // A lamp or window that is off is dark glass, not a painted yellow square.
  if (aColor.a > 0.0) vColor *= mix(0.07, 1.0, vLit);
  // Whatever has just come on is a touch brighter for a moment.
  vGlow = aColor.a * vLit * (1.0 + 1.6 * exp(-max(since - 0.03, 0.0) * 16.0) * step(0.001, phase));
  gl_Position = uCamera * world;
}`;

const MODEL_FRAGMENT = `${HEAD}
precision highp samplerCubeShadow;
in vec3 vPosition;
in vec3 vNormal;
in vec3 vColor;
in float vEdge;
in float vGlow;
in float vLit;
uniform int uKind; // 0 card, 1 ground, 2 water, 3 a line of light
uniform vec3 uEye;
uniform vec3 uEmber;
uniform vec3 uEmberColor;
uniform float uRange;
uniform float uAwake;
uniform float uClock;
uniform vec4 uPulse[2];  // x, z, radius, strength
uniform vec4 uScan;
uniform sampler2D uMap;
uniform sampler2D uGrain;
uniform sampler2D uPools;
uniform samplerCubeShadow uShadow;
out vec4 outColor;

const float NEAR = 0.06;

// Soft shadow. The samples lie in the plane of the surface, so flat ground never shades itself.
float shadowAt(vec3 fromLight, float reach, vec3 normal) {
  float far = 0.5 * (uRange + NEAR) / (uRange - NEAR) + 0.5 - 0.00035;
  float bend = uRange * NEAR / (uRange - NEAR);
  vec3 side = normalize(cross(normal, abs(normal.y) > 0.9 ? vec3(1, 0, 0) : vec3(0, 1, 0)));
  vec3 up = cross(side, normal);
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float spread = (0.012 + reach * 0.011) * reach;
  float lit = 0.0;
  for (int i = 0; i < TAPS; i++) {
    float angle = float(i) * 2.399963 + turn;
    vec3 at = fromLight + (side * cos(angle) + up * sin(angle)) * sqrt((float(i) + 0.5) / float(TAPS)) * spread;
    vec3 a = abs(at);
    lit += texture(uShadow, vec4(at, far - bend / max(a.x, max(a.y, a.z))));
  }
  return lit / float(TAPS);
}

void main() {
  if (uKind == 3) {
    if (vLit < 0.01) discard;
    outColor = vec4(vColor * vGlow * 5.5, 1.0);
    return;
  }
  vec3 normal = normalize(vNormal);
  vec3 view = normalize(uEye - vPosition);
  vec3 toEmber = uEmber - vPosition;
  float reach = length(toEmber);
  vec3 light = toEmber / reach;
  float fade = max(0.0, 1.0 - pow(reach / uRange, 4.0));
  float falloff = fade * fade / (0.35 + reach * reach * 0.62);

  vec2 uv = vPosition.xz / ${WORLD.toFixed(1)} + 0.5;
  vec4 pools = texture(uPools, uv);
  float glowHeight = pools.a / max(pools.r + pools.g + pools.b, 0.0001);

  if (uKind == 2) {
    // Still, dark water: it only shows what shines on it.
    float t = uClock;
    vec2 p = vPosition.xz;
    vec3 ripple = normalize(vec3(
      0.05 * sin(p.x * 9.0 + t * 1.1) + 0.04 * sin(p.y * 13.0 - t * 1.4 + p.x * 4.0),
      1.0,
      0.05 * cos(p.y * 8.0 - t) + 0.04 * sin(p.x * 11.0 + t * 1.7 + p.y * 5.0)));
    vec3 bounce = reflect(-view, ripple);
    float glint = pow(max(dot(bounce, light), 0.0), 90.0) * 7.0 + pow(max(dot(bounce, light), 0.0), 9.0) * 0.28;
    vec3 far = texture(uPools, uv + bounce.xz * 0.03).rgb;
    vec3 water = vec3(0.007, 0.0065, 0.008) + uEmberColor * falloff * glint + far * 0.16;
    outColor = vec4(water, 1.0);
    return;
  }

  vec3 grain = texture(uGrain, vPosition.xz * 0.61 + vPosition.y * 0.83).rgb - 0.5;
  normal = normalize(normal + vec3(grain.x, 0.0, grain.y) * 0.16);
  vec3 albedo = vColor * (1.0 + grain.z * 0.34);
  if (uKind == 1) {
    vec3 print = texture(uMap, uv).rgb * 2.0;
    albedo *= mix(pow(print, vec3(2.2)), vec3(1.0), clamp(vEdge, 0.0, 1.0));
  }

  // The ember
  float facing = dot(normal, light);
  float wrapped = max(0.0, (facing + 0.12) / 1.12);
  float shadow = 1.0;
  if (falloff > 0.0005 && wrapped > 0.0) shadow = shadowAt(-toEmber + normal * (0.018 + reach * 0.006), reach, normal);
  vec3 lit = uEmberColor * falloff * wrapped * shadow;
  // Card is thin: a little warmth comes through it.
  lit += uEmberColor * falloff * 0.035;

  // Lamps, windows and everything else that has woken up
  vec2 texel = vec2(1.0 / 256.0, 0.0);
  float right = dot(texture(uPools, uv + texel.xy * 1.5).rgb, vec3(0.33));
  float down = dot(texture(uPools, uv + texel.yx * 1.5).rgb, vec3(0.33));
  float here = dot(pools.rgb, vec3(0.33));
  vec2 toward = vec2(right - here, down - here) / (here * 0.16 + 0.004);
  float side = clamp(0.55 + dot(normal.xz, toward) * 0.9, 0.05, 1.5);
  float above = max(0.0, vPosition.y - glowHeight - 0.05);
  lit += pools.rgb * mix(side, 0.85, max(normal.y, 0.0)) * exp(-above * 1.9);

  // A dusky sky, just enough to find the outlines. It warms as the world wakes.
  vec3 sky = mix(vec3(0.030, 0.029, 0.044), vec3(0.070, 0.054, 0.056), uAwake);
  vec3 floorLight = mix(vec3(0.010, 0.007, 0.006), vec3(0.030, 0.018, 0.012), uAwake);
  lit += mix(floorLight, sky, normal.y * 0.5 + 0.5);
  float rim = pow(1.0 - max(dot(normal, view), 0.0), 3.0);
  lit += vec3(0.075, 0.062, 0.074) * rim * max(0.0, 0.35 - normal.z * 0.65 + normal.y * 0.3);

  // A ring of light runs out from each thing that wakes.
  for (int i = 0; i < 2; i++) {
    float from = distance(vPosition.xz, uPulse[i].xy) - uPulse[i].z;
    float ring = exp(-from * from * 7.0) + 0.35 * exp(min(from, 0.0) * 1.1) * step(from, 0.0);
    lit += vec3(1.0, 0.46, 0.22) * ring * uPulse[i].w * (0.8 + vEdge * 2.2);
  }

  vec3 color = albedo * lit * 3.2 + vColor * vGlow * 3.4;

  // Raven maps the ground: the cut edges of the card light up as contour lines.
  float mapped = distance(vPosition.xz, uScan.xy) - uScan.z;
  float edge = clamp(vEdge, 0.0, 1.0) * uScan.w * (1.0 - smoothstep(6.5, 8.3, distance(vPosition.xz, uScan.xy)));
  color += vec3(1.0, 0.52, 0.2) * edge * (exp(-mapped * mapped * 9.0) * 2.6 + step(mapped, 0.0) * 0.30);
  outColor = vec4(color, 1.0);
}`;

const DEPTH_VERTEX = `${HEAD}
layout(location = 0) in vec3 aPosition;
uniform mat4 uCamera;
uniform mat4 uModel;
void main() { gl_Position = uCamera * uModel * vec4(aPosition, 1.0); }`;
const DEPTH_FRAGMENT = `${HEAD}void main() {}`;

const POOL_VERTEX = `${HEAD}
layout(location = 0) in vec4 aPlace;  // x, z, radius, height
layout(location = 1) in vec3 aColor;
out vec2 vCorner;
flat out vec3 vColor;
flat out float vHeight;
void main() {
  vCorner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vColor = aColor;
  vHeight = aPlace.w;
  gl_Position = vec4((aPlace.xy + vCorner * aPlace.z) / ${(WORLD / 2).toFixed(1)}, 0.0, 1.0);
}`;
const POOL_FRAGMENT = `${HEAD}
in vec2 vCorner;
flat in vec3 vColor;
flat in float vHeight;
out vec4 outColor;
void main() {
  float d = max(0.0, 1.0 - dot(vCorner, vCorner));
  vec3 light = vColor * d * d * (0.55 + 0.45 * d);
  outColor = vec4(light, (light.r + light.g + light.b) * vHeight);
}`;

const BEAM_VERTEX = `${HEAD}
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aNormal;
uniform mat4 uCamera;
uniform mat4 uModel;
out vec3 vPosition;
out vec3 vNormal;
out float vUp;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vPosition = world.xyz;
  vNormal = mat3(uModel) * aNormal.xyz;
  vUp = aPosition.y;
  gl_Position = uCamera * world;
}`;
const BEAM_FRAGMENT = `${HEAD}
in vec3 vPosition;
in vec3 vNormal;
in float vUp;
uniform vec3 uEye;
uniform vec3 uColor;
uniform float uClock;
uniform sampler2D uGrain;
out vec4 outColor;
void main() {
  vec3 normal = normalize(vec3(vNormal.x, 0.0, vNormal.z));
  vec3 view = normalize(uEye - vPosition);
  float soft = pow(abs(dot(normal, normalize(vec3(view.x, 0.0, view.z)))), 1.6);
  float dust = 0.75 + 0.5 * texture(uGrain, vPosition.xy * 0.35 + vec2(uClock * 0.01, -uClock * 0.016)).b;
  outColor = vec4(uColor * soft * dust * (0.10 + 0.34 * vUp), 0.0);
}`;

const SPRITE_VERTEX = `${HEAD}
layout(location = 0) in vec4 aPlace;  // position, size
layout(location = 1) in vec4 aColor;  // colour, kind
uniform mat4 uCamera;
uniform vec3 uEye;
uniform vec3 uRight;
uniform vec3 uUp;
out vec2 vCorner;
flat out vec4 vColor;
void main() {
  vCorner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vColor = aColor;
  // Lean toward the camera, so a glow is not sliced by the ground it hovers over.
  vec3 toEye = normalize(uEye - aPlace.xyz);
  vec4 near = uCamera * vec4(aPlace.xyz + toEye * aPlace.w * 0.7, 1.0);
  vec4 here = uCamera * vec4(aPlace.xyz + (uRight * vCorner.x + uUp * vCorner.y) * aPlace.w, 1.0);
  gl_Position = vec4(here.xy / here.w * near.w, near.zw);
}`;
const SPRITE_FRAGMENT = `${HEAD}
in vec2 vCorner;
flat in vec4 vColor;
uniform float uClock;
uniform sampler2D uGrain;
out vec4 outColor;
void main() {
  float d = length(vCorner);
  if (d > 1.0) discard;
  float edge = 1.0 - d;
  if (vColor.a > 1.5) {
    // The ember: a small coal with a restless skin.
    float angle = atan(vCorner.y, vCorner.x);
    float skin = texture(uGrain, vec2(angle * 0.32, uClock * 0.21)).r * 0.6 + texture(uGrain, vCorner * 0.22 + vec2(0.0, -uClock * 0.36)).g * 0.7;
    float body = smoothstep(0.20, 0.0, d - 0.20 - skin * 0.42);
    float veins = smoothstep(0.35, 0.75, texture(uGrain, vCorner * 0.13 + vec2(uClock * 0.05, uClock * -0.03)).b);
    float heart = exp(-d * d * 11.0);
    vec3 color = mix(vec3(1.0, 0.16, 0.03), vec3(1.0, 0.44, 0.12), body * (0.4 + veins)) * body * (0.5 + veins * 1.1);
    color += vec3(1.0, 0.72, 0.40) * heart * (0.9 + veins * 0.9);
    outColor = vec4(color * vColor.rgb, 0.0);
    return;
  }
  float shape = vColor.a > 0.5 ? smoothstep(0.0, 0.7, edge) : edge * edge * (0.25 + 0.75 * edge * edge);
  outColor = vec4(vColor.rgb * shape, 0.0);
}`;

const SCREEN_VERTEX = `${HEAD}
out vec2 vUv;
void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}`;
const DOWN_FRAGMENT = `${HEAD}
in vec2 vUv;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uFirst;
out vec4 outColor;
void main() {
  vec3 a = texture(uSource, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  vec3 b = texture(uSource, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  vec3 c = texture(uSource, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  vec3 d = texture(uSource, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  vec3 e = texture(uSource, vUv).rgb;
  // Tiny bright points are held back once, so they do not flicker.
  if (uFirst > 0.5) {
    vec4 w = 1.0 / (1.0 + vec4(dot(a, vec3(0.33)), dot(b, vec3(0.33)), dot(c, vec3(0.33)), dot(d, vec3(0.33))));
    float we = 1.0 / (1.0 + dot(e, vec3(0.33)));
    outColor = vec4((a * w.x + b * w.y + c * w.z + d * w.w + e * we) / (w.x + w.y + w.z + w.w + we), 1.0);
  } else outColor = vec4((a + b + c + d) * 0.2 + e * 0.2, 1.0);
}`;
const UP_FRAGMENT = `${HEAD}
in vec2 vUv;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uGain;
out vec4 outColor;
void main() {
  vec3 sum = texture(uSource, vUv).rgb * 4.0;
  sum += (texture(uSource, vUv + uTexel * vec2(1, 0)).rgb + texture(uSource, vUv - uTexel * vec2(1, 0)).rgb + texture(uSource, vUv + uTexel * vec2(0, 1)).rgb + texture(uSource, vUv - uTexel * vec2(0, 1)).rgb) * 2.0;
  sum += texture(uSource, vUv + uTexel).rgb + texture(uSource, vUv - uTexel).rgb + texture(uSource, vUv + uTexel * vec2(1, -1)).rgb + texture(uSource, vUv + uTexel * vec2(-1, 1)).rgb;
  outColor = vec4(sum / 16.0 * uGain, 1.0);
}`;
const FINAL_FRAGMENT = `${HEAD}
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uSoft;
uniform sampler2D uBloom;
uniform vec2 uTexel;
uniform float uTilt;
uniform float uFade;
uniform float uExposure;
uniform float uClock;
out vec4 outColor;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 color = texture(uScene, vUv).rgb;
#ifdef TILT
  // Tilt-shift: only a band across the middle is sharp, which is what makes it look tiny.
  float blur = smoothstep(0.17, 0.56, abs(vUv.y - 0.47)) * uTilt;
  if (blur > 0.01) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 14; i++) {
      float r = sqrt((float(i) + 0.5) / 14.0) * blur * 5.0;
      float a = float(i) * 2.399963;
      sum += texture(uSoft, vUv + vec2(cos(a), sin(a)) * r * uTexel).rgb;
    }
    color = mix(color, sum / 14.0, smoothstep(0.0, 0.45, blur));
  }
#endif
  color = color * 0.94 + texture(uBloom, vUv).rgb * 0.085;
  vec2 p = vUv - 0.5;
  color *= mix(1.0, 1.0 - dot(p, p) * 1.25, 0.8);
  color = pow(film(color * uExposure), vec3(1.0 / 2.2));
  // Lift the blacks into the site's own dark brown.
  color = color * 0.965 + vec3(0.042, 0.031, 0.029) * (1.0 - color);
  float noise = fract(sin(dot(gl_FragCoord.xy + fract(uClock) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  color += noise * 0.018;
  outColor = vec4(mix(color, vec3(21.0, 17.0, 16.0) / 255.0, uFade), 1.0);
}`;

export function createRenderer(canvas, { lite }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const floats = gl.getExtension("EXT_color_buffer_float");
  const halves = floats || gl.getExtension("EXT_color_buffer_half_float");
  gl.getExtension("OES_texture_float_linear");

  // ---------- Programs
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const pending = [];
  const program = (vertex, fragment, defines = "") => {
    const id = gl.createProgram();
    const shaders = [compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment.replace(HEAD, HEAD + defines))];
    shaders.forEach((shader) => gl.attachShader(id, shader));
    gl.linkProgram(id);
    const item = { id, at: {} };
    pending.push([item, shaders]);
    return item;
  };
  const model = program(MODEL_VERTEX, MODEL_FRAGMENT, `#define TAPS ${lite ? 5 : 9}\n`);
  const depth = program(DEPTH_VERTEX, DEPTH_FRAGMENT);
  const poolProgram = program(POOL_VERTEX, POOL_FRAGMENT);
  const beamProgram = program(BEAM_VERTEX, BEAM_FRAGMENT);
  const spriteProgram = program(SPRITE_VERTEX, SPRITE_FRAGMENT);
  const down = program(SCREEN_VERTEX, DOWN_FRAGMENT);
  const up = program(SCREEN_VERTEX, UP_FRAGMENT);
  const final = program(SCREEN_VERTEX, FINAL_FRAGMENT, lite ? "" : "#define TILT\n");
  const finishPrograms = () => {
    pending.forEach(([item, shaders]) => {
      if (!gl.getProgramParameter(item.id, gl.LINK_STATUS)) throw new Error(`First Light: ${gl.getProgramInfoLog(item.id) || shaders.map((shader) => gl.getShaderInfoLog(shader)).join("\n")}`);
      const count = gl.getProgramParameter(item.id, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i += 1) {
        const { name } = gl.getActiveUniform(item.id, i);
        item.at[name.replace("[0]", "")] = gl.getUniformLocation(item.id, name);
      }
    });
    pending.length = 0;
  };

  // ---------- Meshes
  const upload = ({ vertices, indices, center, radius }) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.BYTE, true, STRIDE, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribIPointer(3, 2, gl.UNSIGNED_SHORT, STRIDE, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: indices.length, center, radius };
  };
  const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  // Small streams of quads: light pools and glowing points.
  const stream = (perItem, layout, limit) => {
    const data = new Float32Array(perItem * limit);
    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    layout.forEach(([size, offset], index) => {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, gl.FLOAT, false, perItem * 4, offset * 4);
      gl.vertexAttribDivisor(index, 1);
    });
    gl.bindVertexArray(null);
    return {
      data,
      limit,
      count: 0,
      draw() {
        if (!this.count) return;
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, this.count * perItem);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.count);
      },
    };
  };
  const poolStream = stream(7, [[4, 0], [3, 4]], 256);
  const spriteStream = stream(8, [[4, 0], [4, 4]], 512);

  // ---------- Textures and targets
  const texture = (target, filter, wrap = gl.CLAMP_TO_EDGE) => {
    const id = gl.createTexture();
    gl.bindTexture(target, id);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap);
    return id;
  };
  const HDR = floats ? gl.R11F_G11F_B10F : halves ? gl.RGBA16F : gl.RGBA8;
  const LIGHT = halves ? gl.RGBA16F : gl.RGBA8;

  // Paper grain: tiling noise at three scales
  const grain = texture(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  {
    const size = 256;
    const layer = (cells) => {
      const values = Float32Array.from({ length: cells * cells }, Math.random);
      return (x, y) => {
        const u = (x / size) * cells;
        const v = (y / size) * cells;
        const i = Math.floor(u);
        const j = Math.floor(v);
        const s = (u - i) ** 2 * (3 - 2 * (u - i));
        const t = (v - j) ** 2 * (3 - 2 * (v - j));
        const at = (a, b) => values[(a % cells) + (b % cells) * cells];
        return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
      };
    };
    const channels = [0, 1, 2].map(() => [layer(8), layer(24), layer(96), layer(256)]);
    const bytes = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        channels.forEach(([a, b, c, d], k) => {
          bytes[(y * size + x) * 4 + k] = (a(x, y) * 0.3 + b(x, y) * 0.28 + c(x, y) * 0.24 + d(x, y) * 0.18) * 255;
        });
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  // The ember's shadow map: six views, one per direction
  const SHADOW = lite ? 320 : 512;
  const RANGE = 8.5;
  const shadow = texture(gl.TEXTURE_CUBE_MAP, gl.LINEAR);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 1, lite ? gl.DEPTH_COMPONENT16 : gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const FACES = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]].map(([direction, upward], i) => {
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, shadow, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    return { target, direction, upward };
  });
  const shadowLens = perspective(Math.PI / 2, 1, 0.06, RANGE);

  const colorTarget = (width, height, format) => {
    const id = texture(gl.TEXTURE_2D, gl.LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, id, 0);
    return { id, target, width, height };
  };
  const poolMap = colorTarget(256, 256, LIGHT);

  let width = 0;
  let height = 0;
  let scene = null;
  let multisampled = null;
  let chainDown = [];
  let chainUp = [];
  const drop = (item) => {
    if (!item) return;
    gl.deleteFramebuffer(item.target);
    if (item.id) gl.deleteTexture(item.id);
    item.buffers?.forEach((buffer) => gl.deleteRenderbuffer(buffer));
  };
  const resize = (w, h) => {
    w = Math.max(16, Math.round(w));
    h = Math.max(16, Math.round(h));
    if (w === width && h === height) return;
    width = w;
    height = h;
    canvas.width = w;
    canvas.height = h;
    [scene, multisampled, ...chainDown, ...chainUp].forEach(drop);
    scene = colorTarget(w, h, HDR);
    const most = gl.getInternalformatParameter(gl.RENDERBUFFER, HDR, gl.SAMPLES);
    const samples = Math.min(4, most?.length ? Math.max(...most) : 0);
    const buffers = [HDR, gl.DEPTH_COMPONENT24].map((format) => {
      const buffer = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
      return buffer;
    });
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, buffers[0]);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, buffers[1]);
    multisampled = { target, buffers };
    chainDown = [];
    chainUp = [];
    for (let level = 1; level <= (lite ? 5 : 6); level += 1) {
      const cw = Math.max(2, w >> level);
      const ch = Math.max(2, h >> level);
      chainDown.push(colorTarget(cw, ch, HDR));
      if (level <= (lite ? 4 : 5)) chainUp.push(colorTarget(cw, ch, HDR));
    }
  };

  // ---------- Visibility
  const planes = (m) => [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2], [-1, 2]].map(([sign, row]) => {
    const p = [0, 1, 2, 3].map((c) => m[c * 4 + 3] + sign * m[c * 4 + row]);
    const length = Math.hypot(p[0], p[1], p[2]);
    return p.map((value) => value / length);
  });
  const inside = (list, x, y, z, radius) => list.every((p) => p[0] * x + p[1] * y + p[2] * z + p[3] > -radius);

  const bind = (unit, target, id) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, id);
  };
  const screen = gl.createVertexArray();
  const pass = (target, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, w, h);
  };

  let world = null;
  let items = [];
  let map = null;

  return {
    gl,
    get size() {
      return [width, height];
    },
    resize,
    // The browser compiles shaders in the background; this asks whether it is done.
    get isCompiled() {
      const parallel = gl.getExtension("KHR_parallel_shader_compile");
      return !parallel || pending.every(([item]) => gl.getProgramParameter(item.id, parallel.COMPLETION_STATUS_KHR));
    },
    load(next) {
      finishPrograms();
      world = next;
      const still = (mesh, kind) => ({ ...upload(mesh), kind, matrix: IDENTITY, shadow: kind !== 2, visible: true });
      items = [
        ...world.ground.map((mesh) => still(mesh, 1)),
        ...world.props.map((mesh) => still(mesh, 0)),
        still(world.water, 2),
      ];
      world.parts.forEach((part) => {
        const mesh = upload(part.mesh);
        items.push({
          ...mesh,
          kind: part.line ? 3 : 0,
          shadow: part.shadow,
          get matrix() { return part.matrix; },
          get visible() { return part.visible; },
        });
      });
      world.beams.forEach((beam) => { beam.vao = upload(beam.mesh); });
      map = texture(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, world.terrain.map);
      gl.generateMipmap(gl.TEXTURE_2D);
      const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
      if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, lite ? 2 : 8);
    },

    draw({ eye, target, fov, ember, emberPower, clock, awake, pulses, scan, sprites, fade = 0, tilt = 1, exposure = 1 }) {
      const aspect = width / height;
      const lens = perspective(fov, aspect, 1, 200);
      const view = lookAt(eye, target);
      const camera = multiply(lens, view);
      const visiblePlanes = planes(camera);
      // Where each item is right now
      const placed = items.filter((item) => item.visible).map((item) => {
        const m = item.matrix;
        const [cx, cy, cz] = item.center;
        const grow = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10]));
        return { item, m, x: m[0] * cx + m[4] * cy + m[8] * cz + m[12], y: m[1] * cx + m[5] * cy + m[9] * cz + m[13], z: m[2] * cx + m[6] * cy + m[10] * cz + m[14], r: item.radius * grow };
      });

      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);

      // Shadows
      gl.useProgram(depth.id);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      const casters = emberPower > 0.01 ? placed.filter(({ item, x, y, z, r }) => item.shadow && Math.hypot(x - ember[0], y - ember[1], z - ember[2]) - r < RANGE) : [];
      FACES.forEach(({ target: face, direction, upward }) => {
        pass(face, SHADOW, SHADOW);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        if (!casters.length) return;
        const matrix = multiply(shadowLens, lookAt(ember, ember.map((v, i) => v + direction[i]), upward));
        const sides = planes(matrix);
        gl.uniformMatrix4fv(depth.at.uCamera, false, matrix);
        casters.forEach(({ item, m, x, y, z, r }) => {
          if (!inside(sides, x, y, z, r)) return;
          gl.uniformMatrix4fv(depth.at.uModel, false, m);
          gl.bindVertexArray(item.vao);
          gl.drawElements(gl.TRIANGLES, item.count, gl.UNSIGNED_INT, 0);
        });
      });
      gl.disable(gl.POLYGON_OFFSET_FILL);

      // Light map
      let n = 0;
      world.pools.forEach((light) => {
        const power = light.gain * light.extra * world.levelOf(light);
        if (power < 0.004 || n >= poolStream.limit) return;
        poolStream.data.set([light.x, light.z, light.radius, light.y, light.color[0] * power, light.color[1] * power, light.color[2] * power], n * 7);
        n += 1;
      });
      poolStream.count = n;
      pass(poolMap.target, 256, 256);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(poolProgram.id);
      poolStream.draw();
      gl.disable(gl.BLEND);

      // The world
      pass(multisampled.target, width, height);
      gl.clearColor(0.0022, 0.0016, 0.0015, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.useProgram(model.id);
      bind(0, gl.TEXTURE_2D, map);
      bind(1, gl.TEXTURE_2D, grain);
      bind(2, gl.TEXTURE_2D, poolMap.id);
      bind(3, gl.TEXTURE_CUBE_MAP, shadow);
      const at = model.at;
      gl.uniform1i(at.uMap, 0);
      gl.uniform1i(at.uGrain, 1);
      gl.uniform1i(at.uPools, 2);
      gl.uniform1i(at.uShadow, 3);
      gl.uniformMatrix4fv(at.uCamera, false, camera);
      gl.uniform4fv(at.uWake, world.wake);
      gl.uniform3fv(at.uEye, eye);
      gl.uniform3fv(at.uEmber, ember);
      gl.uniform3f(at.uEmberColor, 1 * emberPower, 0.47 * emberPower, 0.2 * emberPower);
      gl.uniform1f(at.uRange, RANGE);
      gl.uniform1f(at.uAwake, awake);
      gl.uniform1f(at.uClock, clock);
      gl.uniform4fv(at.uPulse, pulses);
      gl.uniform4fv(at.uScan, scan);
      let kind = -1;
      placed.forEach(({ item, m, x, y, z, r }) => {
        if (!inside(visiblePlanes, x, y, z, r)) return;
        if (item.kind !== kind) gl.uniform1i(at.uKind, (kind = item.kind));
        gl.uniformMatrix4fv(at.uModel, false, m);
        gl.bindVertexArray(item.vao);
        gl.drawElements(gl.TRIANGLES, item.count, gl.UNSIGNED_INT, 0);
      });

      // Beams and glowing points, added on top
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(beamProgram.id);
      gl.uniformMatrix4fv(beamProgram.at.uCamera, false, camera);
      gl.uniform3fv(beamProgram.at.uEye, eye);
      gl.uniform1f(beamProgram.at.uClock, clock);
      gl.uniform1i(beamProgram.at.uGrain, 1);
      world.beams.forEach((beam) => {
        if (beam.strength < 0.01) return;
        gl.uniformMatrix4fv(beamProgram.at.uModel, false, beam.matrix);
        gl.uniform3fv(beamProgram.at.uColor, beam.color.map((v) => (v / 255) ** 2.2 * beam.strength));
        gl.bindVertexArray(beam.vao.vao);
        gl.drawElements(gl.TRIANGLES, beam.vao.count, gl.UNSIGNED_INT, 0);
      });
      gl.useProgram(spriteProgram.id);
      gl.uniformMatrix4fv(spriteProgram.at.uCamera, false, camera);
      gl.uniform3fv(spriteProgram.at.uEye, eye);
      gl.uniform3f(spriteProgram.at.uRight, view[0], view[4], view[8]);
      gl.uniform3f(spriteProgram.at.uUp, view[1], view[5], view[9]);
      gl.uniform1f(spriteProgram.at.uClock, clock);
      gl.uniform1i(spriteProgram.at.uGrain, 1);
      spriteStream.count = Math.min(sprites.length, spriteStream.limit);
      for (let i = 0; i < spriteStream.count; i += 1) spriteStream.data.set(sprites[i], i * 8);
      spriteStream.draw();
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);

      // Resolve, then blur in steps
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multisampled.target);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scene.target);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.bindVertexArray(screen);
      gl.useProgram(down.id);
      gl.uniform1i(down.at.uSource, 0);
      let source = scene;
      chainDown.forEach((step, i) => {
        pass(step.target, step.width, step.height);
        bind(0, gl.TEXTURE_2D, source.id);
        gl.uniform2f(down.at.uTexel, 1 / source.width, 1 / source.height);
        gl.uniform1f(down.at.uFirst, i === 0 ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        source = step;
      });
      gl.useProgram(up.id);
      gl.uniform1i(up.at.uSource, 0);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = chainUp.length - 1; i >= 0; i -= 1) {
        const step = chainUp[i];
        pass(step.target, step.width, step.height);
        gl.disable(gl.BLEND);
        bind(0, gl.TEXTURE_2D, source.id);
        gl.uniform2f(up.at.uTexel, 1 / source.width, 1 / source.height);
        gl.uniform1f(up.at.uGain, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND);
        bind(0, gl.TEXTURE_2D, chainDown[i].id);
        gl.uniform2f(up.at.uTexel, 1 / step.width, 1 / step.height);
        gl.uniform1f(up.at.uGain, 0.8);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        source = step;
      }
      gl.disable(gl.BLEND);

      // To the screen
      pass(null, width, height);
      gl.useProgram(final.id);
      bind(0, gl.TEXTURE_2D, scene.id);
      bind(1, gl.TEXTURE_2D, chainDown[1].id);
      bind(2, gl.TEXTURE_2D, chainUp[0].id);
      gl.uniform1i(final.at.uScene, 0);
      gl.uniform1i(final.at.uSoft, 1);
      gl.uniform1i(final.at.uBloom, 2);
      gl.uniform2f(final.at.uTexel, 1 / chainDown[1].width, 1 / chainDown[1].height);
      gl.uniform1f(final.at.uTilt, tilt);
      gl.uniform1f(final.at.uFade, fade);
      gl.uniform1f(final.at.uExposure, exposure);
      gl.uniform1f(final.at.uClock, clock % 10);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return camera;
    },
  };
}
