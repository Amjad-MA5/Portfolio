// The ground: a height map cut into stacked sheets of card, like an architect's site model,
// with roads and survey marks printed on it.
import { Builder, clamp, mix, seeded, smoothstep } from "./geometry.js";

export const WORLD = 32;
export const SHEET = 0.16;
const HALF = WORLD / 2;

// Where everything stands. "sheet" is the level a place is built on, "flat" its cleared radius.
export const SITES = {
  start: { x: 0, z: 0, sheet: 4, flat: 0.9, blend: 2.2 },
  arm: { x: 6.1, z: 6.5, sheet: 5, flat: 2, blend: 3.4 },
  drone: { x: -8.7, z: -2.4, sheet: 6, flat: 1.7, blend: 3.2 },
  robot: { x: -5.5, z: 6.9, sheet: 4, flat: 1.7, blend: 3 },
  city: { x: 8.9, z: -2.7, sheet: 5, flat: 2.75, blend: 4 },
  passport: { x: 0.3, z: -8.8, sheet: 5, flat: 1.25, blend: 1.3 },
  pond: { x: 0.7, z: 4.6, sheet: 3, flat: 1.25, blend: 2.1 },
};

const HILLS = [
  [4.9, -7.9, 2.6, 2.1], [-5.2, -7.6, 2.9, 2.3], [-10.3, 3, 2.7, 1.7], [11, 3.4, 2.5, 1.5], [3.2, -4, 1.3, 0.55],
  [-3.9, -3.6, 1.5, 0.75], [-1.8, 9.9, 2.4, 1.05], [0.3, -12.6, 3, 2.2], [3.5, 3, 1.1, 0.4], [-4.3, 2.9, 1.3, 0.45], [9.6, 9.6, 2, 0.9],
];

const bezier = (a, b, c, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
const road = (from, bend, to, name) => {
  const points = [];
  for (let i = 0; i <= 28; i += 1) points.push([bezier(from.x, bend[0], to[0], i / 28), bezier(from.z, bend[1], to[1], i / 28)]);
  return { name, points, from: SITES.start.sheet, to: SITES[name].sheet };
};
export const ROADS = [
  road(SITES.start, [3.2, 3.2], [5.1, 6.9], "arm"),
  road(SITES.start, [-4.6, 0.6], [-7.4, -2.3], "drone"),
  road(SITES.start, [-2, 5.2], [-4.6, 7.3], "robot"),
  road(SITES.start, [4.2, 0.6], [6.4, -2.2], "city"),
  road(SITES.start, [-1.4, -3.6], [0.1, -6], "passport"),
];

// The box within which each road shapes the ground
ROADS.forEach((item) => {
  const xs = item.points.map(([x]) => x);
  const zs = item.points.map(([, z]) => z);
  item.near = [Math.min(...xs) - 1.2, Math.max(...xs) + 1.2, Math.min(...zs) - 1.2, Math.max(...zs) + 1.2];
});

const nearestOnRoad = (points, x, z) => {
  let best = Infinity;
  let along = 0;
  for (let i = 1; i < points.length; i += 1) {
    const [ax, az] = points[i - 1];
    const [bx, bz] = points[i];
    const dx = bx - ax;
    const dz = bz - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    const distance = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (distance < best) {
      best = distance;
      along = (i - 1 + t) / (points.length - 1);
    }
  }
  return [best, along];
};

export const roadDistance = (x, z) => Math.min(...ROADS.map(({ points }) => nearestOnRoad(points, x, z)[0]));

export async function createTerrain({ detail, mapSize, breathe }) {
  // ---------- Height map
  const random = seeded(7);
  const lattice = Float32Array.from({ length: 64 * 64 }, random);
  const noise = (x, z) => {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = smoothstep(0, 1, x - ix);
    const fz = smoothstep(0, 1, z - iz);
    const at = (i, j) => lattice[(i & 63) + (j & 63) * 64];
    return mix(mix(at(ix, iz), at(ix + 1, iz), fx), mix(at(ix, iz + 1), at(ix + 1, iz + 1), fx), fz);
  };
  const heightOf = (x, z) => {
    let h = 0.5 + noise(x * 0.22 + 9, z * 0.22 + 4) * 0.7 + noise(x * 0.55, z * 0.55 + 20) * 0.26 + noise(x * 1.3 + 3, z * 1.3) * 0.07;
    for (const [hx, hz, radius, height] of HILLS) h += height * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (radius * radius));
    for (const { points, from, to, near } of ROADS) {
      if (x < near[0] || x > near[1] || z < near[2] || z > near[3]) continue;
      const [distance, along] = nearestOnRoad(points, x, z);
      if (distance < 1.2) h = mix(h, (mix(from, to, smoothstep(0.15, 0.85, along)) + 0.5) * SHEET, smoothstep(1.2, 0.3, distance));
    }
    // The passport sits in a small amphitheatre whose rows are the contour lines themselves.
    const { passport } = SITES;
    const away = Math.hypot(x - passport.x, z - passport.z);
    if (away < 4.4) {
      const front = smoothstep(-0.5, 0.9, z - passport.z);
      const rows = (passport.sheet + 0.5 + clamp((away - 1.42) / 0.37, 0, 5)) * SHEET;
      const lane = smoothstep(0.16, 0.34, Math.abs(x - passport.x + (z - passport.z - 2.4) * 0.05));
      h = mix(h, mix((passport.sheet + 0.5) * SHEET, rows, lane), front * smoothstep(4.2, 3.2, away));
    }
    for (const site of Object.values(SITES)) {
      const distance = Math.hypot(x - site.x, z - site.z);
      if (distance < site.blend) h = mix(h, (site.sheet + 0.5) * SHEET, smoothstep(site.blend, site.flat, distance));
    }
    // An uneven coast where the model ends.
    const angle = Math.atan2(z, x);
    const coast = 13.3 + Math.sin(angle * 3 + 1) * 0.5 + Math.sin(angle * 7) * 0.28 + noise(x * 0.7, z * 0.7) * 0.7;
    return h - smoothstep(coast - 0.9, coast + 1.4, Math.hypot(x, z)) * 4.2;
  };

  const size = detail + 1;
  const cell = WORLD / detail;
  const heights = new Float32Array(size * size);
  for (let j = 0; j < size; j += 1) {
    for (let i = 0; i < size; i += 1) heights[i + j * size] = heightOf(i * cell - HALF, j * cell - HALF);
    if (j % 24 === 23) await breathe();
  }
  const slopeX = new Float32Array(size * size);
  const slopeZ = new Float32Array(size * size);
  for (let j = 0; j < size; j += 1) {
    for (let i = 0; i < size; i += 1) {
      const at = (a, b) => heights[clamp(a, 0, detail) + clamp(b, 0, detail) * size];
      slopeX[i + j * size] = (at(i + 1, j) - at(i - 1, j)) / (2 * cell);
      slopeZ[i + j * size] = (at(i, j + 1) - at(i, j - 1)) / (2 * cell);
    }
  }
  const sample = (field, x, z) => {
    const u = clamp((x + HALF) / cell, 0, detail - 0.001);
    const v = clamp((z + HALF) / cell, 0, detail - 0.001);
    const i = Math.floor(u);
    const j = Math.floor(v);
    const k = i + j * size;
    return mix(mix(field[k], field[k + 1], u - i), mix(field[k + size], field[k + size + 1], u - i), v - j);
  };
  const smoothHeight = (x, z) => sample(heights, x, z);
  const groundAt = (x, z) => Math.max(0, Math.floor(smoothHeight(x, z) / SHEET)) * SHEET;
  await breathe();

  // ---------- Sheets of card, cut along the contours
  const low = [66, 50, 43];
  const high = [138, 112, 94];
  const tint = Array.from({ length: 24 }, (_, level) => {
    const t = clamp(level / 16);
    const wobble = 1 + (random() - 0.5) * 0.1;
    return low.map((value, i) => clamp(mix(value, high[i], t) * wobble, 0, 255));
  });
  const BLOCKS = 5;
  const builders = Array.from({ length: BLOCKS * BLOCKS }, () => new Builder(detail > 170 ? 12000 : 7000));
  for (let j = 0; j < detail; j += 1) {
    for (let i = 0; i < detail; i += 1) {
      const k = i + j * size;
      const ids = [k, k + size, k + size + 1, k + 1];
      const h = ids.map((id) => heights[id]);
      const most = Math.max(...h);
      if (most < 0) continue;
      const x = i * cell - HALF;
      const z = j * cell - HALF;
      const corner = [[x, z], [x, z + cell], [x + cell, z + cell], [x + cell, z]];
      const builder = builders[Math.floor((i / detail) * BLOCKS) + Math.floor((j / detail) * BLOCKS) * BLOCKS];
      const first = Math.max(0, Math.floor(Math.min(...h) / SHEET));
      for (let level = first; level <= Math.floor(most / SHEET); level += 1) {
        const y = level * SHEET;
        const color = tint[Math.min(level, 23)];
        const outline = [];
        const cuts = [];
        for (let a = 0; a < 4; a += 1) {
          const b = (a + 1) % 4;
          const inside = h[a] >= y;
          if (inside) outline.push(corner[a]);
          if (inside === h[b] >= y) continue;
          const t = (y - h[a]) / (h[b] - h[a]);
          const point = [mix(corner[a][0], corner[b][0], t), mix(corner[a][1], corner[b][1], t)];
          outline.push(point);
          let nx = -mix(slopeX[ids[a]], slopeX[ids[b]], t);
          let nz = -mix(slopeZ[ids[a]], slopeZ[ids[b]], t);
          const length = Math.hypot(nx, nz) || 1;
          nx /= length;
          nz /= length;
          cuts.push({ point, nx, nz, leaving: inside });
        }
        if (outline.length < 3) continue;
        builder.edge = 0;
        builder.paint(color);
        const top = outline.map(([px, pz]) => builder.vertex(px, y, pz, 0, 1, 0));
        for (let n = 2; n < top.length; n += 1) builder.triangle(top[0], top[n - 1], top[n]);
        // The cut edge of the sheet. It is paler than the face, and leans up a little at the top
        // so that light catches it.
        builder.edge = 1;
        builder.paint(color.map((value) => Math.min(255, value * 1.32)));
        for (let c = 0; c < cuts.length; c += 1) {
          const from = cuts[c];
          if (!from.leaving) continue;
          const to = cuts[(c + 1) % cuts.length];
          const a = builder.vertex(from.point[0], y, from.point[1], from.nx, 0.9, from.nz);
          const b = builder.vertex(from.point[0], y - SHEET, from.point[1], from.nx, 0, from.nz);
          const d = builder.vertex(to.point[0], y - SHEET, to.point[1], to.nx, 0, to.nz);
          const e = builder.vertex(to.point[0], y, to.point[1], to.nx, 0.9, to.nz);
          builder.triangle(a, b, d);
          builder.triangle(a, d, e);
        }
      }
    }
    if (j % 16 === 15) await breathe();
  }

  // ---------- The printed surface, painted from above
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = mapSize;
  const pen = canvas.getContext("2d");
  const unit = mapSize / WORLD;
  const place = () => pen.setTransform(unit, 0, 0, unit, mapSize / 2, mapSize / 2);
  pen.fillStyle = "#808080";
  pen.fillRect(0, 0, mapSize, mapSize);
  place();
  // Survey grid
  pen.lineWidth = 0.012;
  pen.strokeStyle = "rgb(255 255 255 / 9%)";
  pen.beginPath();
  for (let line = -HALF; line <= HALF; line += 1) {
    pen.moveTo(line, -HALF); pen.lineTo(line, HALF);
    pen.moveTo(-HALF, line); pen.lineTo(HALF, line);
  }
  pen.stroke();
  pen.strokeStyle = "rgb(255 255 255 / 30%)";
  pen.lineWidth = 0.022;
  pen.beginPath();
  for (let x = -14; x <= 14; x += 4) {
    for (let z = -14; z <= 14; z += 4) {
      pen.moveTo(x - 0.1, z); pen.lineTo(x + 0.1, z);
      pen.moveTo(x, z - 0.1); pen.lineTo(x, z + 0.1);
    }
  }
  pen.stroke();
  // Ploughed fields
  for (const [x, z, w, d, turn] of [[-2.7, -1.9, 1.7, 1.2, 0.3], [2.9, 8.2, 2, 1.3, -0.2], [-8.6, 5.9, 1.8, 1.4, 0.5], [6.5, 2.6, 1.6, 1.2, 0.15], [-3.4, -10.9, 1.8, 1.1, -0.3]]) {
    pen.save();
    pen.translate(x, z);
    pen.rotate(turn);
    pen.fillStyle = "rgb(60 44 34 / 26%)";
    pen.fillRect(-w / 2, -d / 2, w, d);
    pen.strokeStyle = "rgb(255 236 214 / 22%)";
    pen.lineWidth = 0.035;
    pen.beginPath();
    for (let row = -d / 2 + 0.08; row < d / 2; row += 0.13) {
      pen.moveTo(-w / 2 + 0.05, row); pen.lineTo(w / 2 - 0.05, row);
    }
    pen.stroke();
    pen.restore();
  }
  // Roads: a pale strip, two kerbs and a dashed centre line
  pen.lineCap = "round";
  pen.lineJoin = "round";
  const trace = (points) => {
    pen.beginPath();
    points.forEach(([x, z], i) => (i ? pen.lineTo(x, z) : pen.moveTo(x, z)));
    pen.stroke();
  };
  for (const [width, style, dash] of [[0.62, "rgb(40 28 22 / 40%)", []], [0.52, "rgb(188 172 156)", []], [0.45, "rgb(150 134 120)", []], [0.028, "rgb(238 226 212)", [0.16, 0.2]]]) {
    pen.lineWidth = width;
    pen.strokeStyle = style;
    pen.setLineDash(dash);
    pen.lineCap = dash.length ? "butt" : "round";
    ROADS.forEach(({ points }) => trace(points));
  }
  pen.setLineDash([]);
  const disc = (x, z, radius, style) => {
    pen.fillStyle = style;
    pen.beginPath();
    pen.arc(x, z, radius, 0, Math.PI * 2);
    pen.fill();
  };
  disc(0, 0, 0.62, "rgb(188 172 156)");
  disc(0, 0, 0.56, "rgb(150 134 120)");
  disc(0, 0, 0.2, "rgb(188 172 156)");
  // Aprons in front of the places
  for (const [key, radius] of [["arm", 1.75], ["robot", 1.35], ["passport", 1.36], ["drone", 1.3]]) {
    const { x, z } = SITES[key];
    disc(x, z, radius, "rgb(168 152 137)");
    pen.strokeStyle = "rgb(226 212 196 / 55%)";
    pen.lineWidth = 0.022;
    pen.beginPath();
    pen.arc(x, z, radius - 0.09, 0, Math.PI * 2);
    pen.stroke();
  }
  await breathe();

  // Soft shade at the foot of every step, so the sheets read as stacked even in flat light.
  const shadeSize = Math.min(1024, mapSize);
  const shade = document.createElement("canvas");
  shade.width = shade.height = shadeSize;
  const shadePen = shade.getContext("2d");
  const pixels = shadePen.createImageData(shadeSize, shadeSize);
  for (let row = 0; row < shadeSize; row += 1) {
    for (let column = 0; column < shadeSize; column += 1) {
      const x = ((column + 0.5) / shadeSize) * WORLD - HALF;
      const z = ((row + 0.5) / shadeSize) * WORLD - HALF;
      const h = smoothHeight(x, z) / SHEET;
      const rise = (1 - (h - Math.floor(h))) * SHEET;
      const steep = Math.hypot(sample(slopeX, x, z), sample(slopeZ, x, z)) + 0.02;
      const p = (row * shadeSize + column) * 4;
      pixels.data[p + 3] = 122 * Math.exp(-rise / steep / 0.11);
    }
    if (row % 128 === 127) await breathe();
  }
  shadePen.putImageData(pixels, 0, 0);
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.drawImage(shade, 0, 0, mapSize, mapSize);
  place();

  return {
    blocks: builders.filter((builder) => builder.indexCount).map((builder) => builder.finish()),
    map: canvas,
    // Props call this so they sit on the card instead of floating over it.
    contact(x, z, radius, strength = 0.55) {
      const fill = pen.createRadialGradient(x, z, 0, x, z, radius);
      fill.addColorStop(0, `rgb(14 9 7 / ${strength})`);
      fill.addColorStop(0.55, `rgb(14 9 7 / ${strength * 0.55})`);
      fill.addColorStop(1, "rgb(14 9 7 / 0)");
      pen.fillStyle = fill;
      pen.fillRect(x - radius, z - radius, radius * 2, radius * 2);
    },
    pen,
    groundAt,
    smoothHeight,
  };
}
