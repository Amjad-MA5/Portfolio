// Matrices and a small mesh builder. Everything in the world is folded, cut and stacked here
// from a handful of shapes, so there are no model files to download.

export const TAU = Math.PI * 2;
export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (a, b, t) => a + (b - a) * t;
export const smoothstep = (low, high, value) => {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
};
// Frame-rate independent smoothing: how far to move toward a target this frame.
export const ease = (rate, seconds) => 1 - Math.exp(-rate * seconds);

export const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---------- 4x4 matrices, column-major
export const identity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export const multiply = (a, b, out = new Float32Array(16)) => {
  for (let column = 0; column < 4; column += 1) {
    const x = b[column * 4];
    const y = b[column * 4 + 1];
    const z = b[column * 4 + 2];
    const w = b[column * 4 + 3];
    for (let row = 0; row < 4; row += 1) out[column * 4 + row] = a[row] * x + a[row + 4] * y + a[row + 8] * z + a[row + 12] * w;
  }
  return out;
};

export const perspective = (fov, aspect, near, far) => {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
};

export const lookAt = (eye, target, up = [0, 1, 0]) => {
  let [zx, zy, zz] = [eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]];
  let length = Math.hypot(zx, zy, zz) || 1;
  zx /= length; zy /= length; zz /= length;
  let [xx, xy, xz] = [up[1] * zz - up[2] * zy, up[2] * zx - up[0] * zz, up[0] * zy - up[1] * zx];
  length = Math.hypot(xx, xy, xz) || 1;
  xx /= length; xy /= length; xz /= length;
  const [yx, yy, yz] = [zy * xz - zz * xy, zz * xx - zx * xz, zx * xy - zy * xx];
  return new Float32Array([
    xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]), -(yx * eye[0] + yy * eye[1] + yz * eye[2]), -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1,
  ]);
};

export const translate = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
export const scale = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
export const rotateX = (angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
};
export const rotateY = (angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
};
export const rotateZ = (angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
};
export const chain = (...matrices) => matrices.reduce((left, right) => multiply(left, right));
export const transform = (m, [x, y, z]) => [
  m[0] * x + m[4] * y + m[8] * z + m[12],
  m[1] * x + m[5] * y + m[9] * z + m[13],
  m[2] * x + m[6] * y + m[10] * z + m[14],
];

// ---------- Meshes
// One vertex is 24 bytes: position (3 floats), normal (3 signed bytes + a "cut edge" flag),
// colour (3 bytes + how strongly it glows) and which light group it belongs to, with its phase:
// the moment within that group's awakening at which this vertex lights up.
export const STRIDE = 24;

export class Builder {
  constructor(vertices = 4096) {
    this.count = 0;
    this.indexCount = 0;
    this.allocate(vertices);
    this.index = new Uint32Array(vertices * 2);
    this.matrix = identity();
    this.stack = [];
    this.rgb = [120, 100, 90];
    this.glow = 0;
    this.group = 0;
    this.phase = 0;
    this.edge = 0;
  }

  allocate(vertices) {
    const buffer = new ArrayBuffer(vertices * STRIDE);
    if (this.bytes) new Uint8Array(buffer).set(this.bytes);
    this.capacity = vertices;
    this.bytes = new Uint8Array(buffer);
    this.signed = new Int8Array(buffer);
    this.shorts = new Uint16Array(buffer);
    this.floats = new Float32Array(buffer);
  }

  // ---------- Pen settings
  paint(color, glow = 0) {
    this.rgb = color;
    this.glow = glow;
    return this;
  }
  light(group, phase = 0) {
    this.group = group;
    this.phase = phase;
    return this;
  }
  at(matrix, draw) {
    this.stack.push(this.matrix);
    this.matrix = multiply(this.matrix, matrix);
    draw(this);
    this.matrix = this.stack.pop();
    return this;
  }

  // ---------- Raw geometry
  vertex(x, y, z, nx, ny, nz) {
    if (this.count === this.capacity) this.allocate(this.capacity * 2);
    const m = this.matrix;
    const f = this.count * 6;
    const b = this.count * STRIDE;
    this.floats[f] = m[0] * x + m[4] * y + m[8] * z + m[12];
    this.floats[f + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    this.floats[f + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    const ax = m[0] * nx + m[4] * ny + m[8] * nz;
    const ay = m[1] * nx + m[5] * ny + m[9] * nz;
    const az = m[2] * nx + m[6] * ny + m[10] * nz;
    const length = Math.hypot(ax, ay, az) || 1;
    this.signed[b + 12] = (ax / length) * 127;
    this.signed[b + 13] = (ay / length) * 127;
    this.signed[b + 14] = (az / length) * 127;
    this.signed[b + 15] = this.edge * 127;
    this.bytes[b + 16] = this.rgb[0];
    this.bytes[b + 17] = this.rgb[1];
    this.bytes[b + 18] = this.rgb[2];
    this.bytes[b + 19] = this.glow * 255;
    this.shorts[b / 2 + 10] = this.group;
    this.shorts[b / 2 + 11] = clamp(this.phase) * 65535;
    this.count += 1;
    return this.count - 1;
  }
  triangle(a, b, c) {
    if (this.indexCount + 3 > this.index.length) {
      const next = new Uint32Array(this.index.length * 2);
      next.set(this.index);
      this.index = next;
    }
    this.index[this.indexCount] = a;
    this.index[this.indexCount + 1] = b;
    this.index[this.indexCount + 2] = c;
    this.indexCount += 3;
  }
  // A flat polygon from corners given counter-clockwise as seen from the front.
  face(...corners) {
    const [a, b, c] = corners;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const ids = corners.map((corner) => this.vertex(...corner, ...normal));
    for (let i = 2; i < ids.length; i += 1) this.triangle(ids[0], ids[i - 1], ids[i]);
    return this;
  }

  // ---------- Shapes
  // A box standing on y = 0, with softly bevelled edges that catch the light.
  box(w, h, d, bevel = 0.02) {
    const half = [w / 2, h / 2, d / 2];
    const ids = [];
    for (let corner = 0; corner < 8; corner += 1) {
      const s = [corner & 1 ? 1 : -1, corner & 2 ? 1 : -1, corner & 4 ? 1 : -1];
      ids.push([0, 1, 2].map((axis) => {
        const p = s.map((sign, i) => sign * (half[i] - (i === axis ? 0 : bevel)));
        const n = [0, 0, 0];
        n[axis] = s[axis];
        return this.vertex(p[0], p[1] + half[1], p[2], ...n);
      }));
    }
    const quad = (a, b, c, e) => {
      this.triangle(a, b, c);
      this.triangle(a, c, e);
    };
    for (let axis = 0; axis < 3; axis += 1) {
      const u = 1 << ((axis + 1) % 3);
      const v = 1 << ((axis + 2) % 3);
      const top = 1 << axis;
      quad(ids[top][axis], ids[top | u][axis], ids[top | u | v][axis], ids[top | v][axis]);
      quad(ids[0][axis], ids[v][axis], ids[u | v][axis], ids[u][axis]);
      // The four bevels that run along this axis.
      const b = (axis + 1) % 3;
      const c = (axis + 2) % 3;
      for (const [q, flip] of [[0, true], [u, false], [v, false], [u | v, true]]) {
        const strip = [ids[q][b], ids[q | top][b], ids[q | top][c], ids[q][c]];
        if (flip) strip.reverse();
        quad(...strip);
      }
    }
    for (let corner = 0; corner < 8; corner += 1) {
      const odd = (corner & 1) ^ ((corner >> 1) & 1) ^ (corner >> 2);
      if (odd) this.triangle(ids[corner][0], ids[corner][1], ids[corner][2]);
      else this.triangle(ids[corner][0], ids[corner][2], ids[corner][1]);
    }
    return this;
  }

  // Spin a profile of [radius, height] points around the y axis. Sharp corners repeat a point.
  lathe(profile, segments = 16, sweep = TAU, from = 0) {
    const rings = [];
    for (let i = 0; i < profile.length; i += 1) {
      const point = profile[i];
      const before = profile[i - 1];
      const after = profile[i + 1];
      const same = (a, b) => a && b && Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
      const a = before && !same(before, point) ? before : point;
      const b = after && !same(after, point) ? after : point;
      const nx = b[1] - a[1];
      const ny = a[0] - b[0];
      const ring = [];
      for (let s = 0; s <= segments; s += 1) {
        const angle = from + (s / segments) * sweep;
        ring.push(this.vertex(Math.cos(angle) * point[0], point[1], Math.sin(angle) * point[0], Math.cos(angle) * nx, ny, Math.sin(angle) * nx));
      }
      rings.push(ring);
    }
    for (let i = 1; i < rings.length; i += 1) {
      for (let s = 0; s < segments; s += 1) {
        this.triangle(rings[i - 1][s], rings[i][s], rings[i][s + 1]);
        this.triangle(rings[i - 1][s], rings[i][s + 1], rings[i - 1][s + 1]);
      }
    }
    return this;
  }
  cylinder(radius, height, segments = 14, top = radius, bevel = 0.012) {
    return this.lathe([[0, 0], [radius, 0], [radius, 0], [top, height - bevel], [top - bevel, height], [top - bevel, height], [0, height]], segments);
  }
  cone(radius, height, segments = 12) {
    return this.lathe([[0, 0], [radius, 0], [radius, 0], [0.001, height]], segments);
  }
  // A sphere or an egg, centred on the origin.
  ball(rx, ry = rx, segments = 16, rings = 9) {
    const profile = [];
    for (let i = 0; i <= rings; i += 1) {
      const angle = -Math.PI / 2 + (i / rings) * Math.PI;
      profile.push([Math.max(Math.cos(angle) * rx, 0.0005), Math.sin(angle) * ry]);
    }
    return this.lathe(profile, segments);
  }
  // A rod with round ends, from y = 0 to y = height.
  capsule(radius, height, segments = 12, tip = radius) {
    const profile = [];
    for (let i = 0; i <= 4; i += 1) profile.push([Math.max(Math.sin((i / 4) * Math.PI / 2) * radius, 0.0005), -Math.cos((i / 4) * Math.PI / 2) * radius]);
    for (let i = 0; i <= 4; i += 1) profile.push([Math.max(Math.cos((i / 4) * Math.PI / 2) * tip, 0.0005), height + Math.sin((i / 4) * Math.PI / 2) * tip]);
    return this.lathe(profile, segments);
  }
  // A thin rod between two points.
  rod(from, to, radius, segments = 6) {
    const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const length = Math.hypot(...d);
    const pitch = Math.acos(clamp(d[1] / length, -1, 1));
    const yaw = Math.atan2(d[0], d[2]);
    return this.at(chain(translate(...from), rotateY(yaw), rotateX(pitch)), () => this.lathe([[radius, 0], [radius, length]], segments));
  }
  // A tube along a path. Its phase runs from 0 to 1 along the way, so it can be drawn over time.
  tube(points, radius, segments = 5, from = 0, to = 1) {
    let previous = null;
    points.forEach((point, i) => {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(points.length - 1, i + 1)];
      const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const length = Math.hypot(...t) || 1;
      const dir = t.map((v) => v / length);
      const helper = Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      let side = [dir[1] * helper[2] - dir[2] * helper[1], dir[2] * helper[0] - dir[0] * helper[2], dir[0] * helper[1] - dir[1] * helper[0]];
      const sl = Math.hypot(...side) || 1;
      side = side.map((v) => v / sl);
      const up = [side[1] * dir[2] - side[2] * dir[1], side[2] * dir[0] - side[0] * dir[2], side[0] * dir[1] - side[1] * dir[0]];
      this.phase = mix(from, to, i / (points.length - 1));
      const ring = [];
      for (let s = 0; s <= segments; s += 1) {
        const angle = (s / segments) * TAU;
        const n = side.map((v, k) => v * Math.cos(angle) + up[k] * Math.sin(angle));
        ring.push(this.vertex(point[0] + n[0] * radius, point[1] + n[1] * radius, point[2] + n[2] * radius, ...n));
      }
      if (previous) {
        for (let s = 0; s < segments; s += 1) {
          this.triangle(previous[s], ring[s], ring[s + 1]);
          this.triangle(previous[s], ring[s + 1], previous[s + 1]);
        }
      }
      previous = ring;
    });
    return this;
  }

  // Bounds, for skipping what the camera or the ember cannot see.
  finish() {
    const low = [Infinity, Infinity, Infinity];
    const high = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < this.count; i += 1) {
      for (let axis = 0; axis < 3; axis += 1) {
        const value = this.floats[i * 6 + axis];
        if (value < low[axis]) low[axis] = value;
        if (value > high[axis]) high[axis] = value;
      }
    }
    const center = low.map((value, axis) => (value + high[axis]) / 2);
    return {
      vertices: this.bytes.subarray(0, this.count * STRIDE),
      indices: this.index.subarray(0, this.indexCount),
      center,
      radius: Math.hypot(high[0] - center[0], high[1] - center[1], high[2] - center[2]),
    };
  }
}
