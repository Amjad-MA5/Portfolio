// The ground: the board game's map, wrapped round a small globe and cut into ten nations.
// The map is SIZE units wide. A place on it is [x, z], measured from the middle of the map.
export const SIZE = 10;
export const R = 5.7; // radius of the globe; its top, the middle of the map, is the origin
export const RISE = 0.37; // height of the highest mountain
export const SLAB = 0.07; // how far the land stands out of the sea
export const ASPECT = 0.63086;
export const H = SIZE * ASPECT;

export const fromMap = ([u, v]) => [(u - 0.5) * SIZE, (v - ASPECT / 2) * SIZE];

/** Straight up from a place on the map. */
export const normalAt = (x, z) => {
  const d = Math.hypot(x, z);
  const s = d < 1e-6 ? 1 / R : Math.sin(d / R) / d;
  return [x * s, Math.cos(d / R), z * s];
};
/** A place on the map, `h` above the sea, as a point in space. */
export const place = (x, z, h = 0) => {
  const [a, b, c] = normalAt(x, z);
  return [a * (R + h), b * (R + h) - R, c * (R + h)];
};
/** And back again. */
export const flat = ([x, y, z]) => {
  const d = Math.hypot(x, z);
  const s = d < 1e-6 ? 1 : (Math.atan2(d, y + R) * R) / d;
  return [x * s, z * s];
};

let field = null;
export const readHeights = (image) => {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  field = { data: context.getImageData(0, 0, canvas.width, canvas.height).data, w: canvas.width, h: canvas.height };
};
/** Height of the land above its base. */
export const rise = (x, z) => {
  if (!field) return 0;
  const { data, w, h } = field;
  const fx = Math.min(w - 2, Math.max(0, (x / SIZE + 0.5) * w - 0.5));
  const fy = Math.min(h - 2, Math.max(0, (z / H + 0.5) * h - 0.5));
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  const a = fx - i;
  const b = fy - j;
  const at = (x0, y0) => data[(y0 * w + x0) * 4];
  return (((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) / 255) * RISE;
};
export const ground = (x, z, up = 0) => place(x, z, SLAB + rise(x, z) + up);

export const inside = (polys, x, z) => {
  let isIn = false;
  polys.forEach((p) => {
    for (let i = 0, j = p.length - 1; i < p.length; j = i, i += 1) {
      const [ax, az] = p[i];
      const [bx, bz] = p[j];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) isIn = !isIn;
    }
  });
  return isIn;
};

/** Cuts a polygon with a straight line and keeps one side. */
const cut = (poly, axis, at, below) => {
  const out = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const isA = below ? a[axis] <= at : a[axis] >= at;
    const isB = below ? b[axis] <= at : b[axis] >= at;
    if (isA) out.push(a);
    if (isA !== isB) {
      const t = (at - a[axis]) / (b[axis] - a[axis]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
};

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Splits a small polygon into triangles by cutting off its ears. */
const triangles = (points) => {
  const ring = points.map((_, i) => i);
  let area = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const turn = Math.sign(area) || 1;
  const out = [];
  while (ring.length > 3) {
    let ear = ring.findIndex((b, i) => {
      const a = ring[(i + ring.length - 1) % ring.length];
      const c = ring[(i + 1) % ring.length];
      if (cross(points[a], points[b], points[c]) * turn <= 1e-12) return false;
      return !ring.some((k) => k !== a && k !== b && k !== c
        && cross(points[a], points[b], points[k]) * turn > 1e-12
        && cross(points[b], points[c], points[k]) * turn > 1e-12
        && cross(points[c], points[a], points[k]) * turn > 1e-12);
    });
    if (ear < 0) ear = 0; // a sliver without area: dropping any corner is fine
    out.push(ring[(ear + ring.length - 1) % ring.length], ring[ear], ring[(ear + 1) % ring.length]);
    ring.splice(ear, 1);
  }
  out.push(...ring);
  return out;
};

/**
 * One nation as a raised piece of the globe: a fine grid cut to its border, with cliffs down to the sea.
 * A corner is x, z, height and part (0 land, 1 top of a cliff, 2 foot of a cliff).
 */
export const nationMesh = (polys, cell) => {
  const corners = [];
  const index = [];
  const put = (x, z, h, part) => corners.push(x, z, h, part) / 4 - 1;
  polys.forEach((poly) => {
    const xs = poly.map((p) => p[0]);
    const from = Math.floor(Math.min(...xs) / cell);
    const to = Math.ceil(Math.max(...xs) / cell);
    const known = new Map();
    const node = ([x, z]) => {
      const key = `${x.toFixed(4)},${z.toFixed(4)}`;
      if (!known.has(key)) known.set(key, put(x, z, SLAB + rise(x, z), 0));
      return known.get(key);
    };
    for (let i = from; i < to; i += 1) {
      const strip = cut(cut(poly, 0, i * cell, false), 0, (i + 1) * cell, true);
      if (strip.length < 3) continue;
      const zs = strip.map((p) => p[1]);
      const last = Math.ceil(Math.max(...zs) / cell);
      let rest = strip;
      for (let j = Math.floor(Math.min(...zs) / cell); j < last; j += 1) {
        const piece = cut(rest, 1, (j + 1) * cell, true);
        rest = cut(rest, 1, (j + 1) * cell, false);
        if (piece.length >= 3) triangles(piece).forEach((k) => index.push(node(piece[k])));
      }
    }
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      const p = put(a[0], a[1], SLAB + rise(...a), 1);
      const q = put(b[0], b[1], SLAB + rise(...b), 1);
      const r = put(a[0], a[1], -0.05, 2);
      const s = put(b[0], b[1], -0.05, 2);
      index.push(p, q, r, q, s, r);
    });
  });
  return { corners: new Float32Array(corners), index: new Uint32Array(index) };
};

/** A flat strip laid over the ground, for lettering: x, y, z, u, v per corner. */
export const drape = (cx, cz, w, h, degrees, up = 0.05) => {
  const across = 28;
  const down = 8;
  const c = Math.cos((degrees * Math.PI) / 180);
  const s = Math.sin((degrees * Math.PI) / 180);
  const corners = [];
  const index = [];
  for (let j = 0; j <= down; j += 1) {
    for (let i = 0; i <= across; i += 1) {
      const a = (i / across - 0.5) * w;
      const b = (j / down - 0.5) * h;
      const x = cx + a * c + b * s;
      const z = cz - a * s + b * c;
      const smooth = [[0, 0], [0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]].reduce((sum, [dx, dz]) => sum + rise(x + dx, z + dz) / 5, 0);
      corners.push(...place(x, z, SLAB + smooth + up), i / across, 1 - j / down);
      if (i && j) {
        const k = j * (across + 1) + i;
        index.push(k, k - 1, k - across - 1, k - 1, k - across - 2, k - across - 1);
      }
    }
  }
  return { corners: new Float32Array(corners), index: new Uint32Array(index) };
};
