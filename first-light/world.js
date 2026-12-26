// Everything that stands on the terrain, and how it wakes up.
import { Builder, TAU, chain, clamp, ease, identity, mix, rotateX, rotateY, rotateZ, scale, seeded, smoothstep, transform, translate } from "./geometry.js";
import { ROADS, SITES, WORLD, createTerrain, roadDistance } from "./terrain.js";

export const PLACES = ["arm", "drone", "robot", "city", "passport"];

// Paper and card
const CARD = [150, 125, 107];
const CARD_DARK = [96, 78, 68];
const CARD_DEEP = [66, 52, 46];
const CREAM = [196, 172, 150];
const CLAY = [158, 92, 70];
const RUST = [128, 72, 56];
const SAGE = [104, 112, 84];
const MOSS = [84, 94, 72];
const BARK = [98, 74, 58];
const INK = [34, 27, 25];
// Light
const WARM = [255, 206, 146];
const GOLD = [255, 186, 96];
const EMBER = [255, 138, 92];
const MILK = [255, 232, 204];

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const backOut = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

export async function createWorld({ lite, breathe }) {
  const terrain = await createTerrain({ detail: lite ? 184 : 200, mapSize: lite ? 1536 : 2048, breathe });
  const { groundAt, contact } = terrain;
  const random = seeded(21);
  const between = (a, b) => a + (b - a) * random();
  const pick = (list) => list[Math.floor(random() * list.length)];

  // ---------- Light groups. A group goes from 0 (asleep) to 1 (awake); group 1 is always on.
  const wake = new Float32Array(128);
  wake[1] = 1;
  let groups = 2;
  const newGroup = () => {
    groups += 1;
    return groups - 1;
  };
  // Pools of light on the ground, and the points that become stars in the reveal.
  const pools = [];
  const glints = [];
  const pool = (x, y, z, radius, color, gain, group, phase = 0) => {
    const light = { x, y, z, radius, color: color.map((v) => (v / 255) ** 2.2), gain, group, phase, extra: 1 };
    pools.push(light);
    return light;
  };
  const glint = (x, y, z, color, group = 1, phase = 0) => glints.push({ x, y, z, color, group, phase });
  const levelOf = ({ group, phase }) => smoothstep(phase, phase + 0.04, wake[group] * 1.04);

  // ---------- Static props, split into blocks so whatever is out of sight can be skipped
  const BLOCKS = 5;
  const statics = Array.from({ length: BLOCKS * BLOCKS }, () => new Builder(3000));
  const blockAt = (x, z) => {
    const cell = (v) => clamp(Math.floor(((v + WORLD / 2) / WORLD) * BLOCKS), 0, BLOCKS - 1);
    return statics[cell(x) + cell(z) * BLOCKS];
  };
  // Stand something on the ground.
  const stand = (x, z, turn, draw, y = groundAt(x, z)) => blockAt(x, z).at(chain(translate(x, y, z), rotateY(turn)), draw);

  // Small things that wake as the ember passes.
  const sleepers = [];
  const sleeper = (kind, x, z, reach, group, duration) => {
    const item = { kind, x, z, reach, group, duration, time: 0, awake: false };
    sleepers.push(item);
    return item;
  };

  // ---------- Moving parts: a mesh and a matrix that changes
  const parts = [];
  const part = (draw, { shadow = true, line = false, size = 600 } = {}) => {
    const builder = new Builder(size);
    draw(builder);
    const item = { mesh: builder.finish(), matrix: identity(), shadow, line, visible: true };
    parts.push(item);
    return item;
  };
  // Beams of light, drawn as soft see-through cones.
  const beams = [];
  const beam = (draw, color) => {
    const builder = new Builder(200);
    draw(builder);
    const item = { mesh: builder.finish(), matrix: identity(), color, strength: 0 };
    beams.push(item);
    return item;
  };

  // ---------- Trees: discs of card threaded on a stick, like the ones in site models
  const blocked = (x, z, margin) => {
    if (Math.hypot(x, z) > 12.4 || roadDistance(x, z) < 0.42 + margin) return true;
    return Object.entries(SITES).some(([key, site]) => Math.hypot(x - site.x, z - site.z) < site.flat + margin + (key === "passport" ? 2.1 : 0.1));
  };
  const occupied = [];
  const free = (x, z, radius) => !blocked(x, z, radius) && occupied.every(([ox, oz, or]) => Math.hypot(x - ox, z - oz) > or + radius);
  const tree = (x, z, size, color) => {
    contact(x, z, size * 0.62, 0.5);
    stand(x, z, random() * TAU, (b) => {
      b.paint(BARK).lathe([[size * 0.045, 0], [size * 0.03, size * 1.45]], 5);
      const discs = lite ? 5 : 6;
      const sides = lite ? 8 : 11;
      for (let i = 0; i < discs; i += 1) {
        const t = i / (discs - 1);
        const radius = size * mix(0.44, 0.08, t ** 0.85) * between(0.94, 1.06);
        const shade = mix(0.82, 1.2, t);
        b.paint(color.map((v) => Math.min(255, v * shade)));
        b.at(chain(translate(0, size * mix(0.3, 1.36, t), 0), rotateX(between(-0.05, 0.05)), rotateZ(between(-0.05, 0.05))), () =>
          b.lathe([[0, 0], [radius, 0], [radius, 0], [radius, size * 0.05], [radius, size * 0.05], [0, size * 0.055]], sides));
      }
    });
  };

  // ---------- Houses
  const house = (x, z, turn, size = 1, roof = CLAY) => {
    const group = newGroup();
    occupied.push([x, z, 0.5 * size]);
    contact(x, z, 0.62 * size, 0.62);
    const y = groundAt(x, z);
    stand(x, z, turn, (b) => {
      b.at(scale(size), () => {
        b.paint(CREAM).box(0.52, 0.34, 0.4, 0.012);
        b.paint(CREAM);
        b.face([-0.26, 0.34, 0.2], [0.26, 0.34, 0.2], [0.26, 0.34, -0.2], [-0.26, 0.34, -0.2]);
        b.face([0.25, 0.33, 0.2], [0.25, 0.33, -0.2], [0.25, 0.57, 0]);
        b.face([-0.25, 0.33, -0.2], [-0.25, 0.33, 0.2], [-0.25, 0.57, 0]);
        b.paint(roof);
        for (const side of [1, -1]) b.at(chain(translate(0, 0.6, 0), rotateX(side * 0.88), translate(0, -0.012, side * 0.165)), () => b.box(0.62, 0.024, 0.35, 0.006));
        b.paint(CARD_DARK).at(translate(0.14, 0.46, -0.1), () => b.box(0.07, 0.24, 0.07, 0.008));
        b.paint(RUST).at(translate(-0.13, 0, 0.196), () => b.box(0.1, 0.2, 0.016, 0.004));
        const pane = (px, py, pz, spin, w, h, phase) => b.at(chain(translate(px, py, pz), rotateY(spin)), () => {
          b.light(0).paint(CARD_DARK).at(translate(0, -h / 2 - 0.022, 0.006), () => b.box(w + 0.03, 0.014, 0.03, 0.003));
          b.light(group, phase).paint(WARM, 0.62).face([-w / 2, -h / 2, 0.004], [w / 2, -h / 2, 0.004], [w / 2, h / 2, 0.004], [-w / 2, h / 2, 0.004]);
          b.light(0).paint(INK).face([-0.004, -h / 2, 0.007], [0.004, -h / 2, 0.007], [0.004, h / 2, 0.007], [-0.004, h / 2, 0.007]);
        });
        pane(0.09, 0.2, 0.2, 0, 0.13, 0.12, 0);
        pane(0.26, 0.2, 0, Math.PI / 2, 0.12, 0.12, 0.35);
        pane(-0.26, 0.2, 0, -Math.PI / 2, 0.12, 0.12, 0.5);
        b.light(group, 0.7).paint(GOLD, 0.7).at(chain(translate(0.254, 0.42, 0), rotateY(Math.PI / 2)), () => b.at(rotateX(Math.PI / 2), () => b.cylinder(0.035, 0.004, 10, 0.035, 0.001)));
        b.light(0);
      });
    });
    const front = [Math.sin(turn), Math.cos(turn)];
    pool(x + front[0] * 0.42 * size, y + 0.15, z + front[1] * 0.42 * size, 1.25 * size, WARM, 0.85, group);
    glint(x + front[0] * 0.2, y + 0.2 * size, z + front[1] * 0.2, WARM, group);
    return sleeper("house", x, z, 1.35, group, 1.1);
  };
  house(-2.6, -3.3, 0.5, 1.15);
  house(-3.6, -2.55, 0.95, 0.95, RUST);
  house(2.9, -1.7, -0.5, 1.05, RUST);
  const catHouse = house(3.4, 1.55, 0.35, 1.25);
  house(4.3, 0.95, -0.35, 0.9, RUST);
  house(-4.4, 4.35, 0.7, 1.05);
  house(-1.9, 7.15, -0.4, 1.1, RUST);
  house(-6.1, -4.9, 0.5, 1);
  house(3.5, 5.15, 0.25, 0.95, RUST);
  house(-1.75, 3.35, 0.9, 0.9);
  house(-9.6, 0.6, 0.6, 1.05, RUST);
  house(2.5, -5.9, -0.6, 1);
  await breathe();

  // ---------- Street lamps along every road
  const lamps = [];
  ROADS.forEach(({ name, points }) => {
    let travelled = 0;
    let next = 1.35;
    let side = 1;
    for (let i = 1; i < points.length; i += 1) {
      const [ax, az] = points[i - 1];
      const [bx, bz] = points[i];
      const step = Math.hypot(bx - ax, bz - az);
      travelled += step;
      if (travelled < next) continue;
      next += 1.25;
      side *= -1;
      const nx = (-(bz - az) / step) * side;
      const nz = ((bx - ax) / step) * side;
      const x = bx + nx * 0.42;
      const z = bz + nz * 0.42;
      const y = groundAt(x, z);
      const group = newGroup();
      contact(x, z, 0.16, 0.5);
      stand(x, z, Math.atan2(-nx, -nz), (b) => {
        b.paint(CARD_DEEP).cylinder(0.05, 0.03, 8);
        b.lathe([[0.016, 0], [0.012, 0.62]], 6);
        b.rod([0, 0.61, 0], [0, 0.66, 0.13], 0.011, 5);
        b.at(translate(0, 0.62, 0.15), () => b.cone(0.062, 0.055, 9));
        b.light(group).paint(GOLD, 0.95).at(translate(0, 0.612, 0.15), () => b.ball(0.03, 0.03, 8, 6));
        b.light(0);
      });
      const lx = x - nx * 0.15;
      const lz = z - nz * 0.15;
      pool(lx, y + 0.5, lz, 1.35, GOLD, 0.95, group);
      glint(lx, y + 0.61, lz, GOLD, group);
      const item = sleeper("lamp", lx, lz, 1.25, group, 0.5);
      Object.assign(item, { road: name, order: lamps.length, y: y + 0.61 });
      lamps.push(item);
      occupied.push([x, z, 0.12]);
    }
  });

  // ---------- The pond and its paper boat
  const pond = SITES.pond;
  const pondY = groundAt(pond.x, pond.z) + 0.012;
  const waterBuilder = new Builder(400);
  waterBuilder.paint([30, 30, 34]);
  {
    const rim = [];
    for (let i = 0; i < 56; i += 1) {
      const angle = (i / 56) * TAU;
      const r = 1.02 + Math.sin(angle * 2 + 0.6) * 0.13 + Math.sin(angle * 3) * 0.07;
      rim.push([pond.x + Math.cos(angle) * r * 1.12, pondY, pond.z + Math.sin(angle) * r * 0.86]);
    }
    const middle = waterBuilder.vertex(pond.x, pondY, pond.z, 0, 1, 0);
    const ids = rim.map((p) => waterBuilder.vertex(...p, 0, 1, 0));
    ids.forEach((id, i) => waterBuilder.triangle(middle, ids[(i + 1) % ids.length], id));
    // A ring of pebbles
    rim.forEach(([x, , z], i) => {
      if (i % 2 && random() < 0.8) return;
      const size = between(0.035, 0.075);
      blockAt(x, z).paint(pick([CARD_DARK, CARD, CARD_DEEP])).at(chain(translate(x, pondY, z), rotateY(random() * TAU)), (b) => b.ball(size * 1.3, size * 0.7, 7, 5));
    });
  }
  occupied.push([pond.x, pond.z, 1.35]);
  const boatGroup = newGroup();
  const boat = part((b) => {
    b.paint(MILK.map((v) => v * 0.86));
    const bow = [0.36, 0.2, 0];
    const stern = [-0.36, 0.2, 0];
    const keel = [[0.2, 0, 0], [-0.2, 0, 0]];
    for (const s of [1, -1]) {
      const rim = [0, 0.13, 0.15 * s];
      const sides = [[bow, rim, keel[0]], [rim, stern, keel[1]], [rim, keel[1], keel[0]]];
      sides.forEach((side) => {
        b.face(...side);
        b.face(...[...side].reverse());
      });
      const sail = [[0.17, 0.08, 0.035 * s], [0, 0.42, 0], [-0.17, 0.08, 0.035 * s]];
      b.face(...sail);
      b.face(...[...sail].reverse());
    }
    b.light(boatGroup).paint(GOLD, 0.9).at(translate(0.12, 0.17, 0), () => b.ball(0.022, 0.035, 8, 6));
  });
  const boatPool = pool(pond.x, pondY + 0.2, pond.z, 1.5, GOLD, 1.15, boatGroup);
  const boatSleeper = sleeper("boat", pond.x, pond.z, 1.35, boatGroup, 1);
  glint(pond.x, pondY + 0.25, pond.z, GOLD, boatGroup);

  // ---------- A windmill on the western hill
  const mill = { x: -9.6, z: 3.5 };
  mill.y = groundAt(mill.x, mill.z);
  const millGroup = newGroup();
  contact(mill.x, mill.z, 0.8, 0.6);
  occupied.push([mill.x, mill.z, 0.7]);
  stand(mill.x, mill.z, 0.45, (b) => {
    b.paint(CREAM).lathe([[0.34, 0], [0.36, 0.06], [0.3, 0.1], [0.2, 0.95]], 10);
    b.paint(CLAY).at(translate(0, 0.94, 0), () => b.cone(0.27, 0.26, 10));
    b.paint(CARD_DARK).at(chain(translate(0, 0.94, 0.1), rotateX(Math.PI / 2)), () => b.cylinder(0.03, 0.2, 8));
    b.light(millGroup).paint(WARM, 0.7).at(translate(0, 0.52, 0.262), () => b.box(0.1, 0.13, 0.01, 0.003));
    b.light(0).paint(RUST).at(translate(0, 0, 0.325), () => b.box(0.12, 0.24, 0.05, 0.006));
  });
  const sails = part((b) => {
    for (let i = 0; i < 4; i += 1) {
      b.at(rotateZ((i / 4) * TAU), () => {
        b.paint(BARK).at(translate(0, 0.02, 0), () => b.box(0.022, 0.78, 0.014, 0.003));
        b.paint(CREAM).at(translate(0.07, 0.2, 0.004), () => b.box(0.13, 0.56, 0.006, 0.002));
      });
    }
    b.paint(CARD_DEEP).ball(0.045, 0.045, 10, 6);
  });
  pool(mill.x + 0.2, mill.y + 0.3, mill.z + 0.6, 1.4, WARM, 0.8, millGroup);
  glint(mill.x, mill.y + 0.6, mill.z + 0.3, WARM, millGroup);
  const millSleeper = sleeper("mill", mill.x, mill.z, 1.9, millGroup, 1.4);
  let millSpeed = 0;
  let millTurn = 0.4;

  // ---------- A cat, asleep on a roof
  const catGroup = newGroup();
  const catSpot = chain(translate(catHouse.x, groundAt(catHouse.x, catHouse.z) + 0.775, catHouse.z), rotateY(0.35));
  const cat = part((b) => {
    b.paint(INK);
    b.at(translate(0, 0.055, 0), () => b.at(rotateZ(Math.PI / 2), () => b.at(translate(0, -0.075, 0), () => b.capsule(0.052, 0.12, 10, 0.045))));
    b.at(translate(0.13, 0.1, 0.012), () => {
      b.ball(0.048, 0.044, 12, 8);
      for (const s of [1, -1]) b.at(translate(0.004, 0.028, 0.026 * s), () => b.cone(0.017, 0.034, 5));
    });
    for (const s of [1, -1]) b.light(catGroup).paint([255, 214, 120], 1).at(translate(0.128 + 0.018 * s, 0.108, 0.056), () => b.ball(0.0085, 0.0085, 6, 5));
    b.light(0);
  });
  const catTail = part((b) => {
    const points = Array.from({ length: 9 }, (_, i) => [-0.03 * i, Math.sin(i * 0.42) * 0.045, Math.sin(i * 0.3) * 0.02]);
    b.paint(INK).tube(points, 0.013, 5);
  });
  const catSleeper = sleeper("cat", catHouse.x, catHouse.z, 1.2, catGroup, 0.35);
  await breathe();

  // =====================================================================================
  // The five places. Each has: a point to touch, a group, how long its awakening takes, and
  // an animation. "hush" is the faint sign of life it shows while asleep.
  // =====================================================================================
  const places = {};
  const definePlace = (name, { x, z, height, reach = 1.9, duration, focus = [0, 0], update }) => {
    const y = groundAt(x, z);
    places[name] = { name, x, y, z, anchor: [x, y + height, z], reach, duration, focus: [x + focus[0], z + focus[1]], group: newGroup(), hush: newGroup(), time: 0, awake: false, update };
    return places[name];
  };

  // ---------- 1. A workshop with a robot arm that draws a small graph in the air, in light
  {
    const { x, z } = SITES.arm;
    const place = definePlace("arm", { x, z, height: 1.15, duration: 6.4, focus: [0.15, -0.4] });
    const y = place.y;
    contact(x + 0.1, z - 1.15, 1.7, 0.6);
    stand(x + 0.1, z - 1.2, 0, (b) => {
      // Sawtooth roof
      b.paint(CARD).box(2.7, 0.72, 0.95, 0.015);
      for (let bay = 0; bay < 3; bay += 1) {
        const left = -1.35 + bay * 0.9;
        const d = 0.475;
        b.paint(CARD);
        b.face([left, 0.72, d], [left + 0.9, 0.72, d], [left, 1.12, d]);
        b.face([left + 0.9, 0.72, -d], [left, 0.72, -d], [left, 1.12, -d]);
        b.paint(CLAY).face([left, 1.12, d], [left + 0.9, 0.72, d], [left + 0.9, 0.72, -d], [left, 1.12, -d]);
        b.light(place.group, 0.12 + bay * 0.1).paint(WARM, 0.5).face([left, 0.76, -d + 0.05], [left, 0.76, d - 0.05], [left, 1.08, d - 0.05], [left, 1.08, -d + 0.05]);
        b.light(0);
      }
      // Shutter door and a row of windows
      b.paint(CARD_DARK).at(translate(-0.75, 0, 0.475), () => {
        for (let slat = 0; slat < 7; slat += 1) b.at(translate(0, slat * 0.078, 0), () => b.box(0.62, 0.074, 0.018, 0.006));
      });
      for (let i = 0; i < 4; i += 1) {
        b.light(place.group, 0.08 + i * 0.07).paint(WARM, 0.34).face([-0.12 + i * 0.35, 0.32, 0.479], [0.14 + i * 0.35, 0.32, 0.479], [0.14 + i * 0.35, 0.54, 0.479], [-0.12 + i * 0.35, 0.54, 0.479]);
        b.light(0).paint(CARD_DEEP).face([0.004 + i * 0.35, 0.32, 0.482], [0.016 + i * 0.35, 0.32, 0.482], [0.016 + i * 0.35, 0.54, 0.482], [0.004 + i * 0.35, 0.54, 0.482]);
      }
      b.paint(CARD_DARK).at(translate(1.12, 0.72, -0.2), () => b.cylinder(0.075, 0.85, 12, 0.06));
      b.paint(CLAY).at(translate(1.12, 1.36, -0.2), () => b.cylinder(0.074, 0.08, 12));
    });
    // Crates
    for (const [cx, cz, size, turn] of [[-1.35, 0.15, 0.24, 0.3], [-1.2, -0.25, 0.3, 0.1], [-1.26, -0.22, 0.2, 0.5], [1.45, 0.75, 0.22, -0.4]]) {
      const lift = cx === -1.26 ? 0.3 : 0;
      if (!lift) contact(x + cx, z + cz, size, 0.6);
      stand(x + cx, z + cz, turn, (b) => b.paint(BARK).at(translate(0, lift, 0), () => b.box(size, size, size, 0.012)), y);
    }
    pool(x + 0.4, y + 0.35, z - 0.45, 1.7, WARM, 0.75, place.group, 0.12);

    const base = [x - 0.72, y, z + 0.3];
    contact(base[0], base[2], 0.5, 0.65);
    const UPPER = 0.72;
    const FORE = 0.86;
    const SHOULDER = 0.44;
    stand(base[0], base[2], 0, (b) => {
      b.paint(CARD_DEEP).cylinder(0.27, 0.07, 20);
      b.light(place.hush).paint(EMBER, 0.8);
      b.at(translate(0, 0.045, 0), () => b.lathe([[0.274, 0], [0.274, 0.012]], 20));
      b.light(0);
    }, y);
    const turret = part((b) => {
      b.paint(CLAY).at(translate(0, 0.07, 0), () => b.cylinder(0.19, 0.2, 18, 0.15));
      b.paint(RUST).at(chain(translate(-0.13, SHOULDER, 0), rotateZ(-Math.PI / 2)), () => b.cylinder(0.115, 0.26, 16));
      b.paint(CLAY).at(translate(0, 0.24, 0), () => b.box(0.17, 0.2, 0.17, 0.02));
    });
    const upper = part((b) => {
      b.paint(CREAM).box(0.115, UPPER, 0.13, 0.025);
      b.paint(RUST).at(chain(translate(-0.09, UPPER, 0), rotateZ(-Math.PI / 2)), () => b.cylinder(0.088, 0.18, 14));
      b.paint(CARD_DEEP).at(translate(0.064, 0.12, 0), () => b.box(0.014, UPPER * 0.7, 0.05, 0.004));
    });
    const fore = part((b) => {
      b.paint(CREAM).lathe([[0.07, -0.08], [0.07, 0.05], [0.048, FORE * 0.72], [0.048, FORE * 0.72], [0.03, FORE * 0.76], [0.03, FORE * 0.84]], 12);
      b.paint(CARD_DEEP).at(translate(0, FORE * 0.83, 0), () => b.lathe([[0.034, 0], [0.012, FORE * 0.13]], 10));
      b.light(place.group, 0.02).paint(MILK, 1).at(translate(0, FORE * 0.98, 0), () => b.ball(0.022, 0.022, 10, 7));
    });
    // The drawing: one stroke through five points, two of its triangles meeting at a hub.
    const nodes = [[-0.4, 0.5], [-0.46, -0.24], [0.08, 0.06], [0.62, 0.46], [0.56, -0.3], [0.08, 0.06], [-0.4, 0.5]];
    const origin = [x + 0.3, y + 0.72, z + 0.82];
    const plane = (u, v) => [origin[0] + u * 0.86, origin[1] + v * 0.74, origin[2] - v * 0.42];
    const lengths = nodes.slice(1).map(([u, v], i) => Math.hypot(u - nodes[i][0], v - nodes[i][1]));
    const total = lengths.reduce((sum, value) => sum + value, 0);
    const strokeAt = (t) => {
      let left = clamp(t) * total;
      for (let i = 0; i < lengths.length; i += 1) {
        if (left <= lengths[i] || i === lengths.length - 1) {
          const s = clamp(left / lengths[i]);
          return plane(mix(nodes[i][0], nodes[i + 1][0], s), mix(nodes[i][1], nodes[i + 1][1], s));
        }
        left -= lengths[i];
      }
      return plane(...nodes[0]);
    };
    const inkGroup = newGroup();
    part((b) => {
      const steps = 110;
      b.light(inkGroup).paint(GOLD, 0.85).tube(Array.from({ length: steps + 1 }, (_, i) => strokeAt(i / steps)), 0.011, 5);
      let done = 0;
      nodes.slice(0, -1).forEach(([u, v], i) => {
        if (i === 5) return;
        b.light(inkGroup, done / total).paint(i === 2 ? EMBER : MILK, 1).at(translate(...plane(u, v)), () => b.ball(i === 2 ? 0.06 : 0.042, undefined, 12, 8));
        done += lengths[i];
      });
    }, { shadow: false, line: true, size: 1200 });
    const inkPool = pool(origin[0], y + 0.5, origin[2] + 0.1, 1.9, GOLD, 1.3, inkGroup, 0.05);
    nodes.slice(0, 5).forEach(([u, v]) => glint(...plane(u, v), GOLD, inkGroup, 0.9));
    const rest = [base[0] + 0.5, y + 0.2, base[2] + 0.42];
    const tip = [...rest];
    let elbowGlow = 0;
    const DRAW_FROM = 1.7;
    const DRAW_FOR = 4.3;
    place.update = (time, seconds, clock) => {
      let goal = rest;
      let nudge = Math.sin(clock * 0.9) * 0.006;
      wake[inkGroup] = 0;
      if (place.awake) {
        nudge = 0;
        const drawn = clamp((time - DRAW_FROM) / DRAW_FOR);
        const start = strokeAt(0);
        if (time < DRAW_FROM) {
          const lift = easeInOut(clamp(time / (DRAW_FROM - 0.1)));
          const high = [mix(rest[0], start[0], 0.5), y + 1.55, mix(rest[2], start[2], 0.5)];
          const a = rest.map((v, i) => mix(v, high[i], lift));
          const c = high.map((v, i) => mix(v, start[i], lift));
          goal = a.map((v, i) => mix(v, c[i], lift));
        } else if (drawn < 1) goal = strokeAt(drawn);
        else {
          // Afterwards it keeps tracing the finished drawing, unhurried.
          const again = ((time - DRAW_FROM - DRAW_FOR) * 0.1) % 1;
          goal = strokeAt(again);
          goal[2] += 0.05;
        }
        wake[inkGroup] = drawn;
        inkPool.extra = 0.35 + drawn * 0.65;
        elbowGlow += (1 - elbowGlow) * ease(3, seconds);
      }
      const follow = place.awake && time > DRAW_FROM ? 1 : ease(5, seconds);
      for (let i = 0; i < 3; i += 1) tip[i] += (goal[i] + (i === 1 ? nudge : 0) - tip[i]) * follow;
      const dx = tip[0] - base[0];
      const dz = tip[2] - base[2];
      const flat = Math.hypot(dx, dz);
      const rise = tip[1] - y - SHOULDER;
      const yaw = Math.atan2(dx, dz);
      const reachTo = clamp(Math.hypot(flat, rise), 0.2, UPPER + FORE - 0.002);
      const aim = Math.atan2(flat, rise);
      const bend = Math.acos(clamp((UPPER ** 2 + reachTo ** 2 - FORE ** 2) / (2 * UPPER * reachTo), -1, 1));
      const elbow = Math.PI - Math.acos(clamp((UPPER ** 2 + FORE ** 2 - reachTo ** 2) / (2 * UPPER * FORE), -1, 1));
      turret.matrix = chain(translate(...base), rotateY(yaw));
      upper.matrix = chain(turret.matrix, translate(0, SHOULDER, 0), rotateX(aim - bend));
      fore.matrix = chain(upper.matrix, translate(0, UPPER, 0), rotateX(elbow));
      place.tip = tip;
      place.isDrawing = place.awake && time > DRAW_FROM && time < DRAW_FROM + DRAW_FOR;
    };
  }

  // ---------- 2. A drone on a road site. It takes off and lights up the contour lines below it.
  {
    const { x, z } = SITES.drone;
    const place = definePlace("drone", { x, z, height: 1.7, duration: 7, focus: [0, -0.3] });
    const y = place.y;
    // Landing pad
    stand(x, z, 0.2, (b) => {
      b.paint(CARD_DEEP).cylinder(0.62, 0.035, 28);
      b.light(place.hush).paint(EMBER, 0.75);
      for (let i = 0; i < 6; i += 1) b.at(chain(rotateY((i / 6) * TAU), translate(0.53, 0.035, 0)), () => b.box(0.07, 0.008, 0.03, 0.002));
      b.light(0).paint(CREAM);
      for (const [px, pz, w, d] of [[-0.13, 0, 0.05, 0.36], [0.13, 0, 0.05, 0.36], [0, 0, 0.22, 0.05]]) b.at(translate(px, 0.034, pz), () => b.box(w, 0.006, d, 0.001));
    }, y);
    contact(x, z, 0.85, 0.55);
    // Gravel, cones and barriers
    for (const [px, pz, size, color] of [[-1.15, -0.75, 0.52, CARD_DARK], [-0.62, -1.18, 0.4, CARD], [1.2, 0.72, 0.36, BARK]]) {
      contact(x + px, z + pz, size * 1.15, 0.5);
      stand(x + px, z + pz, random() * 3, (b) => b.paint(color).lathe([[size, 0], [size * 0.72, size * 0.3], [size * 0.32, size * 0.62], [0.001, size * 0.72]], 13), y);
    }
    for (let i = 0; i < 6; i += 1) {
      const angle = 0.55 + i * 0.3;
      const cx = x + Math.cos(angle) * 1.42;
      const cz = z + Math.sin(angle) * 1.42;
      contact(cx, cz, 0.12, 0.5);
      stand(cx, cz, 0, (b) => {
        b.paint(CLAY).box(0.12, 0.016, 0.12, 0.004);
        b.lathe([[0.045, 0.016], [0.031, 0.075]], 9);
        b.paint(MILK).lathe([[0.031, 0.075], [0.024, 0.105]], 9);
        b.paint(CLAY).lathe([[0.024, 0.105], [0.01, 0.165], [0.001, 0.167]], 9);
      });
    }
    stand(x + 1.25, z - 0.75, -0.6, (b) => {
      b.paint(BARK);
      for (const s of [-0.3, 0.3]) b.at(translate(s, 0, 0), () => b.box(0.03, 0.3, 0.03, 0.004));
      for (let i = 0; i < 6; i += 1) b.paint(i % 2 ? MILK : CLAY).at(translate(-0.3 + i * 0.12, 0.2, 0.02), () => b.box(0.119, 0.09, 0.016, 0.002));
    });

    const body = part((b) => {
      b.paint(CREAM).at(scale(1, 0.62, 1.25), () => b.ball(0.15, 0.13, 18, 10));
      b.paint(CARD_DEEP).at(translate(0, 0.045, -0.02), () => b.box(0.12, 0.045, 0.2, 0.015));
      for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        b.paint(CARD_DARK).rod([sx * 0.08, 0.02, sz * 0.09], [sx * 0.34, 0.06, sz * 0.3], 0.018, 7);
        b.paint(CLAY).at(translate(sx * 0.34, 0.03, sz * 0.3), () => b.cylinder(0.035, 0.075, 10));
        b.paint(CARD_DEEP).rod([sx * 0.09, -0.02, sz * 0.12], [sx * 0.15, -0.15, sz * 0.14], 0.01, 5);
        b.light(place.group, 0.02).paint(sz > 0 ? MILK : EMBER, 1).at(translate(sx * 0.34, 0.022, sz * 0.3), () => b.ball(0.016, 0.016, 7, 5));
        b.light(0);
      }
      b.paint(INK).at(translate(0, -0.085, 0.1), () => b.ball(0.048, 0.048, 12, 8));
      b.light(place.group, 0.05).paint(MILK, 1).at(translate(0, -0.115, 0.13), () => b.ball(0.02, 0.02, 9, 6));
    }, { size: 1200 });
    const rotors = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => {
      const rotor = part((b) => {
        b.paint(CARD_DEEP).at(translate(0, 0, 0), () => b.box(0.34, 0.006, 0.026, 0.002));
        b.cylinder(0.016, 0.02, 8);
      });
      return Object.assign(rotor, { offset: [sx * 0.34, 0.108, sz * 0.3], spin: sx * sz });
    });
    const scanner = beam((b) => b.lathe([[0.03, 1], [1, 0]], 30), GOLD);
    const scanPool = pool(x, y + 0.1, z, 1.25, GOLD, 1.5, place.group, 0.1);
    glint(x, y + 1.8, z, GOLD, place.group, 0.5);
    let turn = 0;
    let speed = 0;
    let heading = 0.2;
    const spot = [x, y + 0.19, z];
    place.scan = { radius: 0, strength: 0 };
    place.update = (time, seconds, clock) => {
      let bank = 0;
      let nod = 0;
      if (place.awake) {
        speed += (58 - speed) * ease(1.1, seconds);
        const lift = smoothstep(1.1, 3.6, time);
        const wobble = lift * (1 - smoothstep(3, 5, time));
        const flight = Math.max(0, time - 3.4);
        const settle = smoothstep(0, 3, flight);
        // A slow figure of eight above the site.
        const goal = [x + Math.sin(flight * 0.42) * 1.05 * settle, y + 0.19 + lift * 1.75 + Math.sin(clock * 1.6) * 0.045 * lift, z + Math.sin(flight * 0.84) * 0.6 * settle];
        const follow = ease(3.2, seconds);
        const before = [...spot];
        for (let i = 0; i < 3; i += 1) spot[i] += (goal[i] - spot[i]) * follow;
        bank = clamp((spot[0] - before[0]) / Math.max(seconds, 0.001) * -0.22, -0.3, 0.3) + Math.sin(time * 9) * 0.06 * wobble;
        nod = clamp((spot[2] - before[2]) / Math.max(seconds, 0.001) * 0.22, -0.3, 0.3);
        heading += seconds * 0.12 * settle;
        const sweep = Math.max(0, time - 2.6);
        place.scan.radius = 0.5 + easeInOut(clamp(sweep / 5.5)) * 7.6;
        place.scan.strength = smoothstep(0, 0.6, sweep);
        scanner.strength = smoothstep(2.2, 3.4, time) * (0.5 + Math.sin(clock * 5) * 0.05);
      } else {
        scanner.strength = 0;
        place.scan.strength = 0;
        speed = 0;
        spot[0] = x; spot[1] = y + 0.19; spot[2] = z;
      }
      turn += speed * seconds;
      body.matrix = chain(translate(...spot), rotateY(heading), rotateZ(bank), rotateX(nod));
      rotors.forEach((rotor) => {
        rotor.matrix = chain(body.matrix, translate(...rotor.offset), rotateY(turn * rotor.spin + rotor.offset[0] * 3));
      });
      const floor = groundAt(spot[0], spot[2]);
      const drop = spot[1] - 0.1 - floor;
      scanner.matrix = chain(translate(spot[0], floor + 0.02, spot[2]), scale(0.62 + drop * 0.22, drop, 0.62 + drop * 0.22));
      Object.assign(scanPool, { x: spot[0], y: floor + 0.1, z: spot[2] });
      place.spot = spot;
      place.speed = speed / 58;
    };
  }

  // ---------- 3. A little receptionist. It opens its eyes, waves, and then keeps an eye on you.
  {
    const { x, z } = SITES.robot;
    const place = definePlace("robot", { x, z, height: 1.5, duration: 4.6, focus: [0.05, -0.35], reach: 1.75 });
    const y = place.y;
    // A small front desk under an awning
    contact(x - 0.1, z - 0.85, 1.35, 0.6);
    stand(x, z - 0.95, 0, (b) => {
      b.paint(CARD).box(2.1, 1.25, 0.5, 0.015);
      b.paint(CREAM).at(translate(0, 1.25, 0), () => b.box(2.22, 0.06, 0.62, 0.012));
      for (let i = 0; i < 9; i += 1) b.paint(i % 2 ? CREAM : CLAY).at(chain(translate(-0.92 + i * 0.23, 1.13, 0.25), rotateX(0.42)), () => b.box(0.226, 0.016, 0.5, 0.004));
      b.light(place.group, 0.3).paint(WARM, 0.5).face([0.22, 0.3, 0.254], [0.86, 0.3, 0.254], [0.86, 0.86, 0.254], [0.22, 0.86, 0.254]);
      b.light(0).paint(CARD_DEEP);
      b.at(translate(0.54, 0.3, 0.254), () => b.box(0.018, 0.56, 0.012, 0.002));
      b.at(translate(0.54, 0.57, 0.254), () => b.box(0.64, 0.018, 0.012, 0.002));
      b.paint(RUST).at(translate(-0.55, 0, 0.25), () => b.box(0.46, 0.86, 0.02, 0.006));
      b.paint(GOLD).at(translate(-0.4, 0.42, 0.268), () => b.ball(0.02, 0.02, 8, 6));
      b.paint(CARD_DARK).at(translate(-0.55, 0, 0.42), () => b.box(0.56, 0.02, 0.26, 0.006));
      // A lamp by the door
      b.light(place.group, 0.12).paint(GOLD, 0.95).at(translate(-0.02, 0.86, 0.29), () => b.ball(0.038, 0.05, 10, 7));
      b.light(0);
    }, y);
    // Desk with a bell, and a plant
    contact(x + 1.02, z + 0.05, 0.62, 0.6);
    stand(x + 1.02, z + 0.02, -0.5, (b) => {
      b.paint(BARK).box(0.74, 0.42, 0.3, 0.015);
      b.paint(CREAM).at(translate(0, 0.42, 0), () => b.box(0.82, 0.035, 0.38, 0.01));
      b.paint(GOLD).at(translate(0.16, 0.455, 0.04), () => b.lathe([[0.055, 0], [0.05, 0.03], [0.02, 0.055], [0.001, 0.058]], 12));
      b.at(translate(0.16, 0.512, 0.04), () => b.ball(0.01, 0.012, 6, 5));
      b.paint(MILK).at(chain(translate(-0.16, 0.455, 0.03), rotateY(0.3)), () => b.box(0.2, 0.012, 0.14, 0.002));
    }, y);
    contact(x - 1.12, z - 0.2, 0.3, 0.55);
    stand(x - 1.12, z - 0.2, 0.4, (b) => {
      b.paint(CLAY).lathe([[0.09, 0], [0.13, 0.2], [0.13, 0.2], [0.11, 0.2]], 12);
      b.paint(MOSS);
      for (let i = 0; i < 7; i += 1) {
        b.at(chain(translate(0, 0.18, 0), rotateY(i * 0.9), rotateX(0.35 + (i % 3) * 0.16)), () => {
          const leaf = [[-0.045, 0.02, 0], [0.045, 0.02, 0], [0.03, 0.3, 0], [0, 0.42, 0], [-0.03, 0.3, 0]];
          b.face(...leaf);
          b.face(...[...leaf].reverse());
        });
      }
    }, y);
    pool(x - 0.1, y + 0.7, z - 0.4, 1.8, WARM, 1.1, place.group, 0.12);
    const glow = pool(x, y + 0.8, z + 0.55, 1, MILK, 0.55, place.group, 0.02);
    contact(x, z + 0.12, 0.42, 0.62);

    const root = [x, y, z + 0.12];
    const body = part((b) => {
      b.paint(CARD_DEEP).lathe([[0.001, 0], [0.24, 0], [0.24, 0], [0.255, 0.05], [0.2, 0.09]], 22);
      b.paint(CREAM).lathe([[0.19, 0.08], [0.24, 0.17], [0.245, 0.34], [0.205, 0.52], [0.13, 0.62], [0.001, 0.64]], 22);
      b.paint(CLAY).at(translate(0, 0.55, 0), () => b.lathe([[0.176, 0], [0.19, 0.02], [0.15, 0.06]], 22));
      b.light(place.hush).paint(EMBER, 0.95).at(chain(translate(0, 0.37, 0.236), rotateX(Math.PI / 2 - 0.08)), () => b.cylinder(0.03, 0.012, 14, 0.028, 0.003));
      b.light(0);
    }, { size: 1000 });
    const head = part((b) => {
      b.paint(CREAM).at(translate(0, 0.02, 0), () => b.box(0.5, 0.4, 0.38, 0.09));
      b.paint(INK).at(translate(0, 0.075, 0.175), () => b.box(0.4, 0.27, 0.03, 0.014));
      b.paint(CLAY);
      for (const s of [1, -1]) b.at(chain(translate(s * 0.245, 0.2, 0), rotateZ(-s * Math.PI / 2)), () => b.cylinder(0.075, 0.035, 14));
      b.paint(CARD_DARK).at(translate(0, 0.42, 0), () => b.lathe([[0.012, 0], [0.008, 0.13]], 6));
      b.light(place.group, 0.03).paint(EMBER, 1).at(translate(0, 0.57, 0), () => b.ball(0.028, 0.028, 10, 7));
    }, { size: 800 });
    const eye = (side) => part((b) => {
      b.light(1).paint(MILK, 0.95).at(chain(translate(side * 0.093, 0.225, 0.208), rotateX(Math.PI / 2)), () => b.at(scale(0.8, 1, 1.18), () => b.cylinder(0.044, 0.004, 18, 0.044, 0.001)));
    }, { shadow: false });
    const eyes = [eye(-1), eye(1)];
    // While asleep: two closed lids. While happy: a smile.
    const lids = part((b) => {
      b.paint([120, 98, 86]);
      for (const s of [1, -1]) b.tube(Array.from({ length: 9 }, (_, i) => [s * 0.093 + (i / 8 - 0.5) * 0.085, 0.222 - Math.sin((i / 8) * Math.PI) * 0.016, 0.209]), 0.0055, 5);
    }, { shadow: false });
    const smile = part((b) => {
      b.light(1).paint(MILK, 0.85).tube(Array.from({ length: 13 }, (_, i) => [(i / 12 - 0.5) * 0.09, 0.138 - Math.sin((i / 12) * Math.PI) * 0.024, 0.209]), 0.006, 5);
    }, { shadow: false });
    const arm = (side) => part((b) => {
      b.paint(CLAY).ball(0.058, 0.058, 12, 8);
      b.paint(CREAM).capsule(0.044, 0.25, 12, 0.05);
      b.paint(CARD_DEEP).at(translate(0, 0.3, 0), () => b.ball(0.056, 0.05, 12, 8));
      if (side > 0) b.at(chain(translate(0.045, 0.3, 0), rotateZ(-0.7)), () => b.capsule(0.017, 0.05, 7));
    });
    const arms = [arm(-1), arm(1)];
    glint(x, y + 1, z + 0.3, MILK, place.group, 0.1);
    glint(x + 0.5, y + 0.6, z - 0.7, WARM, place.group, 0.3);
    let nextBlink = 3;
    let blink = 1;
    let look = 0;
    let tilt = 0;
    place.update = (time, seconds, clock, ember) => {
      const breath = Math.sin(clock * 1.5) * 0.006;
      let open = 0;
      let raise = 0;
      let swing = 0;
      let hop = 0;
      let nodDown = 0.3;
      let wantLook = 0;
      let wantTilt = 0;
      if (place.awake) {
        // Flutter, open, a small hop of surprise, then a wave.
        open = time < 0.5 ? 0 : time < 0.72 ? 0.25 : time < 0.9 ? 0.05 : smoothstep(0.9, 1.25, time);
        nodDown = mix(0.3, -0.42, backOut(clamp((time - 0.8) / 0.7)));
        hop = Math.max(0, Math.sin(clamp((time - 1.35) / 0.42) * Math.PI)) * 0.1;
        const waving = smoothstep(1.5, 2, time) * (1 - smoothstep(4.7, 5.4, time));
        const again = time > 9 ? smoothstep(0, 0.5, (time - 9) % 11) * (1 - smoothstep(2, 2.6, (time - 9) % 11)) : 0;
        raise = Math.max(waving, again);
        swing = Math.sin(clock * 9.5) * 0.42 * raise;
        const dx = ember[0] - root[0];
        const dz = ember[2] - root[2];
        wantLook = clamp(Math.atan2(dx, Math.max(dz, 0.12)), -1.05, 1.05) * smoothstep(1.2, 1.8, time);
        wantTilt = Math.sin(clock * 9.5 * 0.5) * 0.07 * raise + 0.05 * raise;
        nextBlink -= seconds;
        if (nextBlink < 0) nextBlink = 2.2 + Math.random() * 3.4;
        blink = time > 2 && nextBlink < 0.14 ? 0.08 : 1;
      }
      look += (wantLook - look) * ease(4.5, seconds);
      tilt += (wantTilt - tilt) * ease(8, seconds);
      body.matrix = chain(translate(root[0], root[1] + hop, root[2]), rotateY(look * 0.3), scale(1 - breath, 1 + breath, 1 - breath));
      head.matrix = chain(translate(root[0], root[1] + hop + 0.64 + breath * 2, root[2]), rotateY(look), rotateX(nodDown), rotateZ(tilt));
      const lift = open * blink;
      eyes.forEach((item) => {
        item.visible = lift > 0.02;
        item.matrix = chain(head.matrix, translate(0, 0.225, 0), scale(1, Math.max(lift, 0.02), 1), translate(0, -0.225, 0));
      });
      lids.visible = lift <= 0.02;
      lids.matrix = head.matrix;
      smile.visible = place.awake && time > 1.6;
      smile.matrix = head.matrix;
      glow.extra = open;
      const shoulder = (side) => chain(body.matrix, translate(side * 0.225, 0.47, 0));
      arms[0].matrix = chain(shoulder(-1), rotateZ(2.86));
      arms[1].matrix = chain(shoulder(1), rotateZ(mix(-2.86, -0.62, raise) + swing), rotateX(0.12 * raise));
    };
  }

  // ---------- 4. A dark city at the end of a power line. It lights up street by street.
  {
    const { x, z } = SITES.city;
    const place = definePlace("city", { x, z, height: 1.9, duration: 6, focus: [-0.1, 0.1], reach: 2.6 });
    const y = place.y;
    const TURN = -0.16;
    const COLUMNS = 6;
    const ROWS = 5;
    const PITCH = 0.84;
    const toWorld = (u, v) => [x + u * Math.cos(TURN) + v * Math.sin(TURN), z - u * Math.sin(TURN) + v * Math.cos(TURN)];
    // Light spreads from the south-west corner, where the power line arrives.
    const phaseAt = (u, v) => clamp(0.14 + ((u + 2.6) * 0.8 + (2.2 - v) * 0.62) / 7.6, 0.14, 0.95);
    contact(x, z, 3.4, 0.35);
    terrain.pen.save();
    terrain.pen.translate(x, z);
    terrain.pen.rotate(-TURN);
    terrain.pen.fillStyle = "rgb(120 106 95)";
    terrain.pen.fillRect(-2.66, -2.22, 5.32, 4.44);
    terrain.pen.strokeStyle = "rgb(226 212 196 / 50%)";
    terrain.pen.lineWidth = 0.018;
    terrain.pen.setLineDash([0.09, 0.09]);
    for (let c = 1; c < COLUMNS; c += 1) {
      const u = (c - COLUMNS / 2) * PITCH;
      terrain.pen.beginPath(); terrain.pen.moveTo(u, -2.1); terrain.pen.lineTo(u, 2.1); terrain.pen.stroke();
    }
    for (let r = 1; r < ROWS; r += 1) {
      const v = (r - ROWS / 2) * PITCH;
      terrain.pen.beginPath(); terrain.pen.moveTo(-2.5, v); terrain.pen.lineTo(2.5, v); terrain.pen.stroke();
    }
    terrain.pen.setLineDash([]);
    terrain.pen.restore();
    let lonely = true;
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLUMNS; c += 1) {
        const u = (c - (COLUMNS - 1) / 2) * PITCH;
        const v = (r - (ROWS - 1) / 2) * PITCH;
        const [bx, bz] = toWorld(u, v);
        if ((c === 2 && r === 2) || (c === 0 && r === 4)) {
          // A park and a corner square
          for (let i = 0; i < 3; i += 1) tree(bx + between(-0.17, 0.17), bz + between(-0.17, 0.17), between(0.3, 0.42), pick([SAGE, MOSS]));
          continue;
        }
        const central = 1 - Math.hypot((u - 0.4) / 2.6, (v + 0.5) / 2.3);
        const lots = random() < 0.42 ? [[-0.135, 0.25, 0.54], [0.15, 0.25, 0.54]] : [[0, 0.54, 0.54]];
        terrain.contact(bx, bz, 0.52, 0.5);
        lots.forEach(([shift, w, d]) => {
          const h = Math.max(0.24, 0.3 + central * 1.25 + between(-0.16, 0.34));
          const phase = phaseAt(u, v);
          stand(bx, bz, TURN, (b) => b.at(translate(shift, 0, 0), () => {
            b.light(0).paint(pick([CARD, CARD_DARK, [128, 106, 92], CREAM.map((value) => value * 0.86)])).box(w, h, d, 0.016);
            if (random() < 0.6) b.paint(CARD_DARK).at(translate(between(-0.05, 0.05), h, between(-0.1, 0.1)), () => b.box(w * 0.42, 0.07, d * 0.32, 0.01));
            if (h > 1.15) {
              b.paint(CARD_DEEP).at(translate(0, h, 0), () => b.lathe([[0.012, 0], [0.004, 0.3]], 5));
              b.light(place.group, phase + 0.04).paint(EMBER, 1).at(translate(0, h + 0.3, 0), () => b.ball(0.016, 0.016, 7, 5));
            }
            const floors = Math.floor((h - 0.08) / 0.115);
            const windows = (count, width, place3d) => {
              for (let f = 0; f < floors; f += 1) {
                for (let i = 0; i < count; i += 1) {
                  const lit = random() < 0.66;
                  const isLonely = lonely && r === 3 && c === 1 && f === 1 && place3d.front;
                  if (isLonely) lonely = false;
                  b.light(isLonely ? place.hush : lit ? place.group : 0, isLonely ? 0 : clamp(phase + random() * 0.1));
                  b.paint(isLonely || lit ? pick([WARM, WARM, MILK, GOLD, EMBER]) : INK, isLonely ? 0.9 : lit ? between(0.26, 0.62) : 0);
                  const a = ((i + 0.5) / count - 0.5) * width * 0.86;
                  const low = 0.075 + f * 0.115;
                  const half = Math.min(0.032, (width / count) * 0.3);
                  b.face(place3d(a - half, low), place3d(a + half, low), place3d(a + half, low + 0.062), place3d(a - half, low + 0.062));
                }
              }
            };
            const across = Math.max(2, Math.round(w / 0.1));
            windows(across, w, Object.assign((a, t) => [a, t, d / 2 + 0.002], { front: true }));
            windows(5, d, (a, t) => [w / 2 + 0.002, t, -a]);
            windows(5, d, (a, t) => [-w / 2 - 0.002, t, a]);
            b.light(0);
          }), y);
        });
        glint(bx, y + 0.45, bz, pick([WARM, GOLD, EMBER]), place.group, phaseAt(u, v));
      }
    }
    // The streets themselves
    for (let r = 0; r <= ROWS; r += 1) {
      for (let c = 0; c <= COLUMNS; c += 1) {
        const u = (c - COLUMNS / 2) * PITCH;
        const v = (r - ROWS / 2) * PITCH;
        const [sx, sz] = toWorld(u, v);
        const phase = phaseAt(u, v);
        pool(sx, y + 0.12, sz, 0.82, r % 2 ? GOLD : WARM, 0.8, place.group, phase);
        stand(sx, sz, 0, (b) => {
          b.light(0).paint(CARD_DEEP).lathe([[0.008, 0], [0.006, 0.17]], 4);
          b.light(place.group, phase).paint(GOLD, 1).at(translate(0, 0.18, 0), () => b.ball(0.016, 0.016, 6, 5));
          b.light(0);
        }, y);
        if ((r + c) % 2) glint(sx, y + 0.18, sz, GOLD, place.group, phase);
      }
    }
    // Pylons bring the power in from the south.
    const line = [[11.6, 6.9], [9.1, 4.9], [7.3, 2.4], toWorld(-2.75, 2.35)];
    const arms = line.map(([px, pz], i) => {
      const py = groundAt(px, pz);
      const h = i === line.length - 1 ? 0.62 : 1.25;
      const next = line[Math.min(i + 1, line.length - 1)];
      const last = line[Math.max(i - 1, 0)];
      const turn = Math.atan2(next[0] - last[0], next[1] - last[1]);
      contact(px, pz, 0.36, 0.5);
      occupied.push([px, pz, 0.35]);
      stand(px, pz, turn, (b) => {
        b.paint(CARD_DEEP);
        const foot = 0.13;
        for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.rod([sx * foot, 0, sz * foot], [sx * 0.02, h, sz * 0.02], 0.011, 4);
        for (let level = 0; level < 4; level += 1) {
          const t0 = level / 4;
          const t1 = (level + 1) / 4;
          const w0 = mix(foot, 0.02, t0);
          const w1 = mix(foot, 0.02, t1);
          for (const s of [1, -1]) {
            b.rod([-w0, h * t0, s * w0], [w1, h * t1, s * w1], 0.006, 3);
            b.rod([w0, h * t0, s * w0], [-w1, h * t1, s * w1], 0.006, 3);
          }
        }
        b.at(translate(0, h * 0.78, 0), () => b.box(0.62, 0.022, 0.03, 0.004));
        b.at(translate(0, h * 0.93, 0), () => b.box(0.4, 0.022, 0.03, 0.004));
      });
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      return [-0.29, 0.29].map((offset) => [px + offset * c, py + h * 0.77, pz - offset * s]);
    });
    part((b) => {
      for (let i = 1; i < arms.length; i += 1) {
        for (let wire = 0; wire < 2; wire += 1) {
          const from = arms[i - 1][wire];
          const to = arms[i][wire];
          const points = Array.from({ length: 15 }, (_, k) => {
            const t = k / 14;
            return [mix(from[0], to[0], t), mix(from[1], to[1], t) - Math.sin(t * Math.PI) * 0.22, mix(from[2], to[2], t)];
          });
          const span = 0.14 / (arms.length - 1);
          b.light(place.group).paint(GOLD, 0.5).tube(points, 0.0075, 4, (i - 1) * span, i * span);
        }
      }
    }, { shadow: false, size: 1200 });
    const [cx, cz] = toWorld(-2.3, 1.9);
    place.touch = [cx, cz];
    place.update = () => {};
  }

  // ---------- 5. A machine on a turntable. A ring of light traces its life cycle, its passport
  // unfolds on either side, and the people who use it have gathered round.
  {
    const { x, z } = SITES.passport;
    const place = definePlace("passport", { x, z, height: 1.75, duration: 5.2, focus: [0, 0.15], reach: 2.1 });
    const y = place.y;
    const deck = y + 0.15;
    contact(x, z, 1.5, 0.5);
    stand(x, z, 0, (b) => {
      b.paint(CARD_DARK).cylinder(1.06, 0.08, 44);
      b.paint(BARK).at(translate(0, 0.08, 0), () => b.cylinder(0.94, 0.07, 44));
      b.light(place.hush).paint(EMBER, 0.85);
      for (let i = 0; i < 24; i += 1) b.at(chain(rotateY((i / 24) * TAU), translate(0.8, 0.15, 0)), () => b.box(0.05, 0.008, 0.02, 0.002));
      b.light(0);
    }, y);
    // The machine: a plain electric motor, lying along the x axis
    const machine = part((b) => {
      b.paint(CARD_DEEP).cylinder(0.6, 0.04, 36);
      b.paint(CARD_DARK).at(translate(0, 0.04, 0), () => b.cylinder(0.54, 0.02, 36));
      const along = (from, draw) => b.at(chain(translate(from, 0.4, 0), rotateZ(-Math.PI / 2)), draw);
      b.paint(RUST);
      along(-0.3, () => b.cylinder(0.225, 0.56, 22));
      for (let i = 0; i < 9; i += 1) along(-0.27 + i * 0.058, () => b.cylinder(0.262, 0.022, 22, 0.262, 0.004));
      b.paint(CREAM);
      along(0.26, () => b.lathe([[0.25, 0], [0.25, 0.05], [0.25, 0.05], [0.13, 0.13], [0.08, 0.15], [0.08, 0.15], [0, 0.15]], 22));
      along(-0.44, () => b.lathe([[0, 0], [0.2, 0], [0.24, 0.03], [0.24, 0.14]], 22));
      b.paint(CARD_DEEP);
      along(0.4, () => b.cylinder(0.042, 0.2, 12));
      for (const side of [1, -1]) b.at(translate(0, 0.06, side * 0.17), () => b.box(0.46, 0.14, 0.07, 0.01));
      b.paint(CREAM).at(translate(-0.04, 0.62, 0), () => b.box(0.24, 0.11, 0.2, 0.014));
      b.light(place.group, 0.1).paint(WARM, 0.9).at(translate(-0.04, 0.731, 0), () => b.box(0.15, 0.004, 0.11, 0.001));
      b.light(0);
    }, { size: 2400 });
    // The life cycle: a tilted ring, so that it reads as a full circle from the camera
    const ringAt = (t) => {
      const angle = t * TAU;
      return [x + Math.sin(angle) * 1.02, deck + 0.72 + Math.cos(angle) * 0.62, z - Math.cos(angle) * 0.76];
    };
    const ringGroup = newGroup();
    part((b) => {
      b.light(ringGroup).paint(GOLD, 0.85).tube(Array.from({ length: 73 }, (_, i) => ringAt(i / 72)), 0.013, 5);
      for (let i = 0; i < 4; i += 1) b.light(ringGroup, i / 4).paint(i ? MILK : EMBER, 1).at(translate(...ringAt(i / 4)), () => b.ball(i ? 0.042 : 0.06, undefined, 12, 8));
    }, { shadow: false, line: true, size: 1200 });
    const bead = part((b) => b.light(1).paint(MILK, 1).ball(0.034, 0.034, 10, 7), { shadow: false, line: true, size: 120 });
    // The passport: two panels that unfold and fill in, line by line
    const panels = [-1, 1].map((side) => {
      const px = x + side * 1.42;
      const pz = z + 0.12;
      contact(px, pz, 0.3, 0.55);
      const panel = part((b) => {
        b.paint(CARD_DEEP).rod([0, 0, 0], [0, 0.24, 0], 0.016, 6);
        b.at(chain(translate(0, 0.2, 0), rotateX(-0.5)), () => {
          b.paint(CREAM).box(0.62, 0.74, 0.03, 0.01);
          b.paint(INK).face([-0.28, 0.03, 0.0165], [0.28, 0.03, 0.0165], [0.28, 0.71, 0.0165], [-0.28, 0.71, 0.0165]);
          const bar = (left, bottom, width, height, phase, color) => b.light(place.group, phase).paint(color, 0.85).face([left, bottom, 0.019], [left + width, bottom, 0.019], [left + width, bottom + height, 0.019], [left, bottom + height, 0.019]);
          bar(-0.22, 0.6, 0.26, 0.05, 0.36, MILK);
          if (side < 0) [0.42, 0.3, 0.36, 0.2].forEach((width, i) => bar(-0.22, 0.46 - i * 0.115, width, 0.06, 0.44 + i * 0.07, i === 2 ? EMBER : GOLD));
          else {
            const dial = (from, to) => Array.from({ length: 31 }, (_, i) => {
              const angle = mix(from, to, i / 30) * TAU;
              return [Math.sin(angle) * 0.16, 0.36 + Math.cos(angle) * 0.16, 0.024];
            });
            for (let i = 0; i < 10; i += 1) b.light(place.group, 0.46 + i * 0.03).paint(EMBER, 0.95).tube(dial(i * 0.078, (i + 1) * 0.078), 0.02, 5);
            bar(-0.16, 0.1, 0.32, 0.045, 0.8, GOLD);
          }
          b.light(0);
        });
      }, { size: 1400 });
      panel.at = chain(translate(px, groundAt(px, pz), pz), rotateY(-side * 0.3));
      return panel;
    });
    pool(x, deck + 1.1, z + 0.2, 1.9, MILK, 0.42, place.group, 0.02);
    pool(x, y + 0.4, z + 1.5, 2.6, WARM, 0.8, place.group, 0.1);
    const ringPool = pool(x, deck + 0.4, z, 1.7, GOLD, 0.5, ringGroup, 0.02);
    // The team, in twos and threes on the lowest steps, clear of the way in
    const people = [[0.2, 1.86], [0.26, 1.7], [0.33, 1.98], [0.38, 1.76], [0.62, 1.8], [0.68, 2], [0.74, 1.72], [0.8, 1.9]].map(([share, radius]) => {
      const px = x + Math.cos(Math.PI * share) * radius;
      const pz = z + Math.sin(Math.PI * share) * radius;
      contact(px, pz, 0.14, 0.55);
      return { x: px, z: pz, y: groundAt(px, pz), size: between(1, 1.2), color: pick([CARD, CREAM, CLAY, CARD_DARK, SAGE]) };
    });
    const groupsOfPeople = [0, 1].map((n) => part((b) => {
      people.forEach((person, i) => {
        if (i % 2 !== n) return;
        b.at(chain(translate(person.x, person.y, person.z), scale(person.size)), () => {
          b.paint(person.color).lathe([[0.072, 0], [0.066, 0.05], [0.036, 0.15], [0.001, 0.16]], 8);
          b.paint(CREAM).at(translate(0, 0.185, 0), () => b.ball(0.041, 0.043, 9, 6));
        });
      });
    }, { size: 900 }));
    for (let i = 0; i < 8; i += 1) glint(...ringAt(i / 8), GOLD, ringGroup, 0.9);
    const DRAW_FROM = 0.9;
    const DRAW_FOR = 3;
    let speed = 0;
    let turn = 0.5;
    place.update = (time, seconds, clock) => {
      const drawn = place.awake ? clamp((time - DRAW_FROM) / DRAW_FOR) : 0;
      wake[ringGroup] = drawn;
      ringPool.extra = 0.3 + drawn * 0.7;
      speed += ((place.awake ? 0.5 : 0) - speed) * ease(1.2, seconds);
      turn += speed * seconds;
      machine.matrix = chain(translate(x, deck, z), rotateY(turn));
      panels.forEach((panel, i) => {
        const open = place.awake ? backOut(clamp((time - 1.2 - i * 0.4) / 0.8)) : 0;
        panel.matrix = chain(panel.at, scale(1, mix(0.05, 1, open), 1));
      });
      // Once the circle is closed, one light keeps going round it.
      place.tip = ringAt(drawn < 1 ? drawn : ((time - DRAW_FROM - DRAW_FOR) * 0.11) % 1);
      place.isDrawing = drawn > 0 && drawn < 1;
      bead.visible = drawn > 0;
      bead.matrix = translate(...place.tip);
      // Heads up as it comes to life
      const stir = place.awake ? smoothstep(0.7, 1.2, time) * (1 - smoothstep(2.4, 3.6, time)) : 0;
      groupsOfPeople.forEach((group, n) => {
        group.matrix = translate(0, Math.abs(Math.sin(clock * (5.2 + n * 0.6) + n * 1.7)) * 0.06 * stir, 0);
      });
    };
  }
  await breathe();

  // ---------- Woods, planted last so they fill whatever is left
  for (let tries = 0, planted = 0; tries < 4200 && planted < (lite ? 120 : 210); tries += 1) {
    const angle = random() * TAU;
    const r = Math.sqrt(random()) * 12.4;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    // Trees gather in groves on the hills.
    const grove = Math.sin(x * 0.9 + 2) * Math.cos(z * 0.8 + 0.6) + terrain.smoothHeight(x, z) * 0.55;
    if (grove < 0.45 + random() * 0.6 || !free(x, z, 0.17)) continue;
    const size = between(0.55, 1) * (random() < 0.15 ? 1.25 : 1);
    tree(x, z, size, pick([SAGE, MOSS, MOSS, SAGE, [122, 100, 72], [140, 92, 66]]));
    occupied.push([x, z, 0.19 * size]);
    planted += 1;
  }
  await breathe();

  // ---------- Every place glows faintly in its sleep, so there is always somewhere to go
  const hushPools = Object.values(places).map((place) => {
    const [hx, hz] = place.touch ?? [place.x, place.z];
    const light = pool(hx, place.y + 0.3, hz, 1.7, EMBER, 0.3, place.hush);
    return { place, light };
  });

  const state = { calling: null, call: 0 };
  const update = (seconds, clock, ember, { onSleeper, onPlace } = {}) => {
    sleepers.forEach((item) => {
      if (!item.awake && ember && Math.hypot(ember[0] - item.x, ember[2] - item.z) < item.reach) {
        item.awake = true;
        onSleeper?.(item);
      }
      if (item.awake && item.time < item.duration) {
        item.time = Math.min(item.duration, item.time + seconds);
        wake[item.group] = item.time / item.duration;
      }
    });
    PLACES.forEach((name, index) => {
      const place = places[name];
      const [tx, tz] = place.touch ?? [place.x, place.z];
      if (!place.awake && ember && (Math.hypot(ember[0] - tx, ember[2] - tz) < place.reach || Math.hypot(ember[0] - place.x, ember[2] - place.z) < place.reach)) {
        place.awake = true;
        onPlace?.(place);
      }
      if (place.awake) place.time += seconds;
      wake[place.group] = place.awake ? clamp(place.time / place.duration) : 0;
      // Asleep: slow breathing. Being called: a stronger pulse.
      const calling = state.calling === name ? state.call : 0;
      const breath = 0.5 + 0.5 * Math.sin(clock * (1.1 + calling * 1.4) + index * 1.3);
      wake[place.hush] = 1;
      const hush = hushPools[index].light;
      hush.extra = place.awake ? Math.max(0, 1 - place.time) : 0.35 + breath * (0.65 + calling * 1.8);
      place.update(place.time, seconds, clock, ember ?? [0, 1, 0]);
    });

    // Boat
    const drift = clock * 0.12;
    const bx = pond.x + Math.cos(drift) * 0.42;
    const bz = pond.z + Math.sin(drift * 1.3) * 0.26;
    boat.matrix = chain(translate(bx, pondY - 0.012 + Math.sin(clock * 1.3) * 0.008, bz), rotateY(-drift * 1.1 + Math.sin(clock * 0.4) * 0.3), rotateZ(Math.sin(clock * 1.1) * 0.05), rotateX(Math.sin(clock * 0.9 + 1) * 0.05), scale(1.15));
    Object.assign(boatPool, { x: bx, z: bz });
    // Windmill
    millSpeed += ((millSleeper.awake ? 0.95 : 0.02) - millSpeed) * ease(0.7, seconds);
    millTurn += millSpeed * seconds;
    sails.matrix = chain(translate(mill.x, mill.y + 0.94, mill.z), rotateY(0.45), translate(0, 0, 0.32), rotateZ(millTurn));
    // Cat
    const purr = catSleeper.awake ? smoothstep(0, 0.6, catSleeper.time) : 0;
    cat.matrix = chain(catSpot, scale(1, 1 + Math.sin(clock * 2) * 0.02, 1));
    catTail.matrix = chain(catSpot, translate(-0.12, 0.05, 0), rotateY(Math.sin(clock * 1.7) * 0.5 * purr), rotateZ(-0.35 * purr));
  };

  return {
    terrain,
    wake,
    pools,
    glints,
    levelOf,
    places,
    lamps,
    sleepers,
    parts,
    beams,
    state,
    update,
    ground: terrain.blocks,
    props: statics.filter((builder) => builder.indexCount).map((builder) => builder.finish()),
    water: waterBuilder.finish(),
    boatSleeper,
    // Put everything back to sleep.
    reset() {
      wake.fill(0);
      wake[1] = 1;
      sleepers.forEach((item) => Object.assign(item, { awake: false, time: 0 }));
      Object.values(places).forEach((place) => Object.assign(place, { awake: false, time: 0 }));
    },
    // Used by the reveal: whatever is still dark lights up, spreading out from a point.
    wakeRest(x, z, radius) {
      sleepers.forEach((item) => {
        if (!item.awake && Math.hypot(item.x - x, item.z - z) < radius) item.awake = true;
      });
    },
  };
}
