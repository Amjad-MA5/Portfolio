// Draws the globe. It knows how things look, not why: every frame it is handed a `view` (see main.js)
// that says where the camera is and what the world is going through.
import { add, cameraMatrix, clamp, colour, createProgram, createShape, createTexture, cross, dot, finishProgram, mix, sub, unit } from "./gl.js";
import { drape, flat, fromMap, ground, inside, nationMesh, normalAt, place, R, readHeights, rise } from "./terrain.js";
import * as S from "./shaders.js";

export const NATIONS = ["gobsil", "barakir", "zirilom", "kuldrikal", "lyelesya", "nulia", "cregbia", "gewalt", "bilbiza", "lilaurthalo"]; // the order is `uKind` in the shader

// Where the lettering sits, on a map 1700 wide: x, y, size, slant. The words are the ones on the printed map.
const LETTERING = {
  cregbia: [[312, 312, 1, 7], "Principality of", "Cregbia"],
  zirilom: [[255, 552, 1, 4], "Kingdom of", "Zirilom"],
  lyelesya: [[640, 226, 1, 5], "", "Lyelesyan", "Empire"],
  gobsil: [[625, 392, 1.2, 4], "", "Gobsilian", "Empire"],
  lilaurthalo: [[990, 256, 0.92, -4], "Thearchy of", "Lilaurthalo"],
  kuldrikal: [[1300, 330, 0.72, -2], "", "Kuldrikalitian", "Thearchy"],
  nulia: [[1262, 470, 1.12, 0], "", "Nulian", "Empire"],
  gewalt: [[905, 742, 1.02, 5], "Principality of", "Gewalt"],
  bilbiza: [[1420, 418, 0.56, 0], "Republic of", "Bilbiza"],
  barakir: [[1512, 668, 0.62, 10], "Grand Duchy of", "Barakir"],
};
const FOV = Math.tan((15 * Math.PI) / 180);
const TEXTURES = ["relief", "ink", "lights", "edge", "coast", "clouds", "height"];
const DIR = new URL("./art/", import.meta.url).href;

// The same dice every time, so the world looks the same on every visit.
const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const letteringTexture = (gl, [, small, big, below]) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 320;
  const c = canvas.getContext("2d");
  c.textAlign = "center";
  c.fillStyle = "#fff";
  c.shadowColor = "rgba(0,0,0,.95)";
  c.shadowBlur = 18;
  let y = below ? 10 : 0;
  [[small, 58, 0.16], [big, 136, 0.06], [below, 58, 0.3]].forEach(([word, size, gap]) => {
    if (!word) return;
    let px = size;
    const set = () => {
      c.font = `${px}px "IM Fell English SC", Georgia, serif`;
      c.letterSpacing = `${Math.round(px * gap)}px`;
    };
    set();
    while (c.measureText(word).width > 960) {
      px -= 4;
      set();
    }
    y += px * 1.02;
    for (let i = 0; i < 2; i += 1) c.fillText(word, 512 + (px * gap) / 2, y);
  });
  return createTexture(gl, canvas);
};

const loadImage = async (name) => {
  const image = new Image();
  image.src = `${DIR}${name}.webp`;
  await image.decode();
  return image;
};

export async function createPlanet(canvas, { lite, eyePath, onLost }) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL 2 is not available");
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    onLost();
  });
  const isDeep = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const parts = { land: S.LAND, sea: S.SEA, clouds: S.CLOUDS, sky: S.SKY, stars: S.STARS, letters: S.LETTERS, people: S.PEOPLE, arrows: S.ARROWS, beams: S.BEAMS, sign: S.SIGN, down: S.DOWN, up: S.UP, film: S.FILM };
  const compiling = Object.entries(parts).map(([name, { vertex, fragment }]) => [name, createProgram(gl, vertex, fragment)]);
  const [map, ...images] = await Promise.all([
    fetch(`${DIR}map.json`).then((response) => response.json()),
    ...TEXTURES.map(loadImage),
    document.fonts.load('60px "IM Fell English SC"', "Aa").catch(() => {}),
  ]);
  const programs = Object.fromEntries(compiling.map(([name, made]) => [name, finishProgram(gl, made)]));
  const image = Object.fromEntries(TEXTURES.map((name, i) => [name, images[i]]));
  readHeights(image.height);
  const texture = Object.fromEntries(TEXTURES.map((name) => [name, createTexture(gl, image[name], { repeat: name === "clouds", mipmaps: name !== "relief" && name !== "height" })]));

  // ---------- Shapes
  const lands = NATIONS.map((id, kind) => {
    const polys = map.nations[id].polys.map((poly) => poly.map(fromMap));
    const mesh = nationMesh(polys, lite ? 0.075 : 0.05);
    const [[x, y, size, slant]] = LETTERING[id];
    const strip = drape(...fromMap([x / 1700, y / 1700]), 1.75 * size, 0.55 * size, slant);
    return {
      id, kind, polys,
      home: fromMap(map.nations[id].c),
      draw: createShape(gl, mesh.corners, [4], mesh.index),
      letters: createShape(gl, strip.corners, [3, 2], strip.index),
      text: letteringTexture(gl, LETTERING[id]),
    };
  });
  const byId = Object.fromEntries(lands.map((land) => [land.id, land]));

  const ball = (radius) => {
    const across = 192;
    const down = 112;
    const corners = [];
    const index = [];
    for (let j = 0; j <= down; j += 1) {
      for (let i = 0; i <= across; i += 1) {
        const a = (i / across) * Math.PI * 2;
        const b = (j / down) * Math.PI;
        corners.push(Math.sin(b) * Math.cos(a) * radius, Math.cos(b) * radius - R, Math.sin(b) * Math.sin(a) * radius);
        if (i && j) {
          const k = j * (across + 1) + i;
          index.push(k, k - 1, k - across - 1, k - 1, k - across - 2, k - across - 1);
        }
      }
    }
    return createShape(gl, new Float32Array(corners), [3], new Uint32Array(index));
  };
  const sea = ball(R);
  const clouds = ball(R + 0.34);

  const next = dice(7);
  const tints = [[0.62, 0.74, 1], [1, 0.9, 0.72], [0.9, 0.94, 1], [0.5, 0.64, 1]];
  const stars = createShape(gl, new Float32Array(Array.from({ length: lite ? 1700 : 3200 }, () => [
    Math.acos(1 - next() * 2), next() * Math.PI * 2, next() ** 5 * 2.6 + 0.12, next(), ...tints[Math.floor(next() * 4)], next(),
  ]).flat()), [4, 4]);

  // The armies, exactly as many as the documentary counts.
  const people = [];
  for (let i = 0; i < 300; i += 1) {
    const isLeader = i === 157;
    const survives = isLeader || i % 23 === 3;
    const early = next() < 0.14; // shot before they reached the other side
    const end = survives ? 2 : early ? 0.17 + next() * 0.2 : 0.42 + next() * 0.36;
    people.push(0.235 + (i % 10) * 0.0165 + next() * 0.004, (Math.floor(i / 10) - 14.5) * 0.0195 + next() * 0.005, 0, end, next(), next(), next(), isLeader ? -1 : next());
  }
  for (let i = 0; i < 2000; i += 1) {
    const end = next() < 0.13 ? 0.4 + next() * 0.42 : 2;
    people.push(-0.075 - (i % 40) * 0.0086 + next() * 0.003, (Math.floor(i / 40) - 24.5) * 0.0142 + next() * 0.003, 1, end, next(), next(), next(), next());
  }
  const shelter = byId.bilbiza;
  while (people.length < 8 * (2300 + (lite ? 1400 : 2600))) {
    const x = shelter.home[0] + (next() - 0.5) * 1.3;
    const z = shelter.home[1] + (next() - 0.5) * 1.9;
    if (inside(shelter.polys, x, z)) people.push(x, z, 2, 2, next(), next(), next(), next());
  }
  const crowd = createShape(gl, new Float32Array(people), [4, 4]);

  // The archers stand on the spur of the mountains to the left of Bilbiza's people.
  const arrows = createShape(gl, new Float32Array(Array.from({ length: 130 }, () => {
    const from = [S.SPUR[0] - 0.06 + next() * 0.12, S.SPUR[1] - 0.03 + next() * 0.06];
    const to = [S.PLAIN[0] - 0.24 + next() * 0.30, S.PLAIN[1] + (next() - 0.5) * 0.44];
    const luck = next();
    return [0, 1].flatMap((tail) => [...from, ...to, luck, tail, 0]);
  }).flat()), [4, 3]);

  const beams = [];
  const beamIndex = [];
  const crown = byId.lilaurthalo.home;
  for (let id = 0; id <= 18; id += 1) {
    const angle = Math.PI / 2 + (id / 18) * Math.PI * 2; // the Eighteenth stands in front
    const at = id ? [crown[0] + Math.cos(angle) * 0.46, crown[1] + Math.sin(angle) * 0.40] : crown;
    const foot = ground(...at);
    const k = beams.length / 7;
    [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([x, y]) => beams.push(...foot, x, y, id, 0));
    beamIndex.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const pillars = createShape(gl, new Float32Array(beams), [3, 4], new Uint32Array(beamIndex));

  const eyeCanvas = document.createElement("canvas");
  eyeCanvas.width = eyeCanvas.height = 1024;
  const pen = eyeCanvas.getContext("2d");
  pen.scale(5.12, 5.12);
  pen.fillStyle = "#fff";
  pen.fill(new Path2D(eyePath), "evenodd");
  const eyeTexture = createTexture(gl, eyeCanvas);
  const empty = gl.createVertexArray();

  // ---------- Targets
  let width = 0;
  let height = 0;
  let targets = null;
  let scale = 1; // lowered when the graphics card cannot keep up
  const colourTarget = (w, h) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, isDeep ? gl.RGBA16F : gl.RGBA8, w, h);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((side) => gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((side) => gl.texParameteri(gl.TEXTURE_2D, side, gl.LINEAR));
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, buffer, w, h, free: () => { gl.deleteTexture(t); gl.deleteFramebuffer(buffer); } };
  };
  const build = () => {
    const w = Math.max(2, Math.round(width * scale));
    const h = Math.max(2, Math.round(height * scale));
    if (targets?.w === w && targets?.h === h) return;
    targets?.free();
    canvas.width = w;
    canvas.height = h;
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const sharp = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, sharp);
    const buffers = [[isDeep ? gl.RGBA16F : gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([format, slot]) => {
      const b = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, b);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b);
      return b;
    });
    const main = colourTarget(w, h);
    const small = Array.from({ length: 6 }, (_, i) => colourTarget(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
    targets = {
      w, h, sharp, main, small,
      free: () => {
        gl.deleteFramebuffer(sharp);
        buffers.forEach((b) => gl.deleteRenderbuffer(b));
        [main, ...small].forEach((t) => t.free());
      },
    };
  };

  const bind = (unitAt, t) => {
    gl.activeTexture(gl.TEXTURE0 + unitAt);
    gl.bindTexture(gl.TEXTURE_2D, t);
  };
  const full = () => {
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // ---------- The camera
  let camera = null;
  const aim = (view) => {
    const { x, z, tilt, yaw, sink, dist } = view;
    const n = normalAt(x, z);
    const spot = place(x, z, 0.06);
    const target = [spot[0] * (1 - sink), mix(spot[1], -R, sink), spot[2] * (1 - sink)];
    const south = unit(sub([0, 0, 1], n.map((v) => v * dot(n, [0, 0, 1]))));
    const east = cross(n, south);
    const flatWay = add(south.map((v) => v * Math.cos(yaw)), east, Math.sin(yaw));
    const eye = add(target, add(n.map((v) => v * Math.cos(tilt)), flatWay, Math.sin(tilt)), dist);
    const ahead = unit(sub(target, eye));
    const side = unit(cross(ahead, Math.abs(Math.sin(tilt)) < 0.02 ? flatWay.map((v) => -v) : n));
    const up = cross(side, ahead);
    const aspect = width / height;
    const shift = [view.sx, view.sy];
    const far = Math.max(30, dist + R * 2.4);
    return { eye, ahead, side, up, aspect, shift, lens: [FOV * aspect, FOV], matrix: cameraMatrix({ eye, side, up, ahead }, FOV, aspect, Math.max(0.05, dist * 0.04), far, shift) };
  };

  return {
    byId,
    fov: FOV,
    resize(w, h) {
      width = w;
      height = h;
      build();
    },
    /** Renders smaller. Returns whether there was anything left to give up. */
    relax() {
      if (scale < 0.55) return false;
      scale *= 0.82;
      build();
      return true;
    },
    /** The place on the map under a point of the screen (-1 to 1), or null for the sky. */
    placeAt(sx, sy) {
      if (!camera) return null;
      const { eye, ahead, side, up, shift, lens } = camera;
      const ray = unit(add(add(ahead, side, (sx - shift[0]) * lens[0]), up, (sy - shift[1]) * lens[1]));
      const o = [eye[0], eye[1] + R, eye[2]];
      const b = dot(o, ray);
      const c = dot(o, o) - (R + 0.13) ** 2;
      const k = b * b - c;
      return k < 0 ? null : flat(add(eye, ray, -b - Math.sqrt(k)));
    },
    nationAt(point) {
      return point ? lands.find((land) => inside(land.polys, ...point))?.id ?? null : null;
    },
    /** Where a place on the map is on the screen, -1 to 1. */
    screenOf(x, z) {
      const [a, b, c] = place(x, z, 0.1 + rise(x, z));
      const m = camera.matrix;
      const w = m[3] * a + m[7] * b + m[11] * c + m[15];
      return [(m[0] * a + m[4] * b + m[8] * c + m[12]) / w, (m[1] * a + m[5] * b + m[9] * c + m[13]) / w];
    },
    draw(view, time) {
      camera = aim(view);
      const { eye, ahead, side, up, aspect, shift, lens, matrix } = camera;
      const sun = unit([Math.cos(view.sun), Math.sin(view.sun), -0.22]);
      const away = Math.hypot(eye[0], eye[1] + R, eye[2]);
      const close = clamp(1.6 - view.dist / 6);
      const pixel = targets.h / 900;
      const world = {
        uCamera: matrix, uEye: eye, uSide: side, uUp: up, uAhead: ahead, uLens: lens, uShift: shift, uTime: time, uSun: sun, uSunP: view.sunP, uAir: view.air.map((c) => c * (1 - view.dark * 0.55)),
        uSky: view.sky, uCloud: view.cloud, uStars: view.stars, uBirth: view.birth, uLights: view.lights, uDark: view.dark, uAnthem: view.anthem, uShock: view.shock, uDoubt: view.doubt, uGlint: view.glint, uClose: close,
        uHoly: view.holy, uHeirs: view.heirs, uHalo: view.halo, uRing: Math.asin(Math.min(0.98, R / away)), uBattle: view.battle, uArmy: view.army, uCrowd: view.crowd, uVolley: view.volley, uPixel: Math.max(1, pixel),
        uFrom: view.from, uWipe: view.wipe, tRelief: 0, tInk: 1, tLights: 2, tEdge: 3, tCoast: 4, tClouds: 5, tHeight: 6, tText: 7, tFrom: 0, tGlow: 1,
      };
      const use = (name, more) => {
        programs[name].use();
        programs[name].set(world);
        if (more) programs[name].set(more);
        return programs[name];
      };
      TEXTURES.forEach((name, i) => bind(i, texture[name]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.sharp);
      gl.viewport(0, 0, targets.w, targets.h);
      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      use("sky");
      full();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (view.stars > 0.002) {
        use("stars");
        stars(gl.POINTS);
      }
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      use("land");
      lands.forEach((land) => {
        const n = view.nations[land.id];
        programs.land.set({ uKind: land.kind, uHome: land.home, uA: n.was, uB: n.is, uHeld: n.held, uLift: n.lift, uFocus: n.focus, uMist: n.mist, uFire: n.fire, uScorch: n.scorch, uHot: n.hot, uHoly: land.id === "lilaurthalo" ? view.holy : 0, uWipe: land.id === "lilaurthalo" ? 99 : view.wipe });
        land.draw();
      });
      use("sea"); // after the land, so that none of it is painted twice
      sea();

      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      if (view.names > 0.004) {
        use("letters");
        lands.forEach((land) => {
          const n = view.nations[land.id];
          const alpha = view.names * n.name * (1 - n.mist * 1.4);
          if (alpha < 0.004) return;
          bind(7, land.text);
          const k = 0.62 + n.focus * 0.6 + n.hot * 0.25;
          programs.letters.set({ uLift: n.lift, uInk: [k, k * 0.985, k * 0.93, alpha] });
          land.letters();
        });
      }
      use("clouds");
      clouds();
      gl.blendFunc(gl.ONE, gl.ONE);
      if (view.army > 0.004 || view.crowd > 0.004) {
        use("people");
        crowd(gl.POINTS);
        if (view.volley > 0.01) {
          use("arrows");
          arrows(gl.LINES);
        }
      }
      if (view.holy > 0.004 || view.heirs > 0.004) {
        use("beams");
        pillars();
      }
      if (view.eye.open > 0.004) {
        const { at, open, turn, tint } = view.eye;
        const n = normalAt(...at);
        const south = unit(sub([0, 0, 1], n.map((v) => v * n[2])));
        const east = cross(n, south);
        const size = 1.75 * (0.1 + open * 0.9);
        const c = Math.cos(turn) * size;
        const s = Math.sin(turn) * size;
        gl.disable(gl.DEPTH_TEST);
        bind(7, eyeTexture);
        use("sign", { uAt: place(...at, 0.3 + open), uAcross: add(east.map((v) => v * c), south, s), uDown: add(south.map((v) => v * -c), east, s), uTint: tint.map((v) => v * open) });
        gl.bindVertexArray(empty);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // The picture
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets.sharp);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, targets.main.buffer);
      gl.blitFramebuffer(0, 0, targets.w, targets.h, 0, 0, targets.w, targets.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const pass = (name, from, to, more) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, to?.buffer ?? null);
        gl.viewport(0, 0, to?.w ?? targets.w, to?.h ?? targets.h);
        bind(0, from.t);
        programs[name].use();
        programs[name].set({ tFrom: 0, uTexel: [1 / from.w, 1 / from.h], ...more });
        full();
      };
      const { main, small } = targets;
      small.forEach((to, i) => pass("down", i ? small[i - 1] : main, to, { uFirst: i ? 0 : 1 }));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = small.length - 1; i > 0; i -= 1) pass("up", small[i], small[i - 1]);
      gl.disable(gl.BLEND);
      bind(1, small[0].t);
      pass("film", main, null, { tGlow: 1, uTime: time % 7, uGlow: 0.27, uAspect: aspect, uFade: view.fade });
    },
  };
}
