// The reveal, in 2D on top of the world. Points of light are joined into one constellation, then
// drift into the exact layout of the homepage graph (heroGraphModel, from hero-graph.js), so the
// last frame here is the first thing on the main site.
import { LINKS } from "./copy.js";
import { TAU, clamp, ease, mix, smoothstep, seeded } from "./geometry.js";

const CORAL = [240, 166, 140];
const GOLD = [240, 200, 140];
const CREAM = [242, 232, 222];
const MUTED = [184, 167, 153];
const BRONZE = [150, 116, 98];
const PAPER = [21, 17, 16];
const CAMERA = 3.3;
const rgba = (color, alpha) => `rgb(${color[0]} ${color[1]} ${color[2]} / ${alpha})`;
const glide = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createConstellation(canvas, { cards, animate }) {
  const context = canvas.getContext("2d");
  const { nodes, edges, byKey } = window.heroGraphModel(cards);

  // ---------- One light the homepage graph does not have: the visitor's own spark in the middle,
  // joined to everything it woke. (The places are all projects; if the homepage could not be
  // read, they are added here.)
  const place = {};
  Object.entries(LINKS).forEach(([name, key]) => {
    let node = byKey.get(key);
    if (!node) {
      node = { key, kind: "project", name, degree: 0 };
      // Hang it in the widest gap between the others.
      const projects = nodes.filter((item) => item.kind !== "tool");
      let best = -1;
      for (let i = 0; i < 240; i += 1) {
        const y = 1 - (2 * (i + 0.5)) / 240;
        const ring = Math.sqrt(1 - y * y);
        const spot = { x: Math.cos(i * 2.4) * ring * 0.86, y: y * 0.86, z: Math.sin(i * 2.4) * ring * 0.86 };
        const room = projects.length ? Math.min(...projects.map((item) => Math.hypot(item.x - spot.x, item.y - spot.y, item.z - spot.z))) : 1 + Math.random();
        if (room > best) {
          best = room;
          Object.assign(node, spot);
        }
      }
      nodes.push(node);
    }
    node.place = name;
    place[name] = node;
  });
  const spark = { key: "spark", kind: "spark", name: "spark", degree: 5, x: 0, y: 0, z: 0 };
  nodes.push(spark);
  Object.values(place).forEach((node) => {
    const length = Math.hypot(node.x, node.y, node.z) || 1;
    const side = [node.z / length, 0.35, -node.x / length].map((v) => v * 0.16);
    edges.push({ from: spark, to: node, isSpark: true, phase: (edges.length * 0.37) % 1, bend: { x: node.x / 2 + side[0], y: node.y / 2 + side[1], z: node.z / 2 + side[2] } });
  });
  // How many steps each light is from the spark, so the lines spread outward.
  const queue = [spark];
  spark.hops = 0;
  while (queue.length) {
    const node = queue.shift();
    edges.forEach((edge) => {
      const other = edge.from === node ? edge.to : edge.to === node ? edge.from : null;
      if (!other || other.hops !== undefined) return;
      other.hops = node.hops + 1;
      queue.push(other);
    });
  }
  nodes.forEach((node, i) => {
    node.hops ??= 4;
    Object.assign(node, { lit: 0, wx: 0, wy: 0, lag: (i * 0.618) % 1 });
  });
  edges.forEach((edge) => {
    edge.start = Math.min(edge.from.hops, edge.to.hops);
    edge.glow = 0;
    edge.lag = (edge.phase * 7.3) % 1;
  });

  // ---------- Spheres, the same as the homepage's
  const sphere = (light, base, shade) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 128;
    const brush = sprite.getContext("2d");
    const fill = brush.createRadialGradient(46, 40, 2, 60, 58, 70);
    fill.addColorStop(0, light);
    fill.addColorStop(0.38, base);
    fill.addColorStop(1, shade);
    brush.fillStyle = fill;
    brush.beginPath();
    brush.arc(64, 64, 62, 0, TAU);
    brush.fill();
    return sprite;
  };
  const spheres = { project: sphere("#ffe3d6", "#e8937a", "#5d2c20"), org: sphere("#fff4dc", "#e7b675", "#694619"), spark: sphere("#ffffff", "#ffd9a8", "#d9733f") };
  const halo = (color) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 128;
    const brush = sprite.getContext("2d");
    const fill = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
    fill.addColorStop(0, rgba(color, 1));
    fill.addColorStop(0.12, rgba(color, 0.55));
    fill.addColorStop(0.35, rgba(color, 0.14));
    fill.addColorStop(1, rgba(color, 0));
    brush.fillStyle = fill;
    brush.fillRect(0, 0, 128, 128);
    return sprite;
  };
  // Soft-edged patch that clears the drawing behind a label
  const clearing = document.createElement("canvas");
  clearing.width = clearing.height = 96;
  {
    const brush = clearing.getContext("2d");
    const image = brush.createImageData(96, 96);
    const soft = (v) => smoothstep(0, 0.2, v) * smoothstep(1, 0.8, v);
    for (let i = 0; i < 96 * 96; i += 1) image.data[i * 4 + 3] = 255 * soft((i % 96) / 95) * soft(Math.floor(i / 96) / 95);
    brush.putImageData(image, 0, 0);
  }
  const halos = { warm: halo([255, 190, 120]), coral: halo(CORAL), milk: halo([255, 226, 190]) };

  // ---------- State
  let width = 0;
  let height = 0;
  let stage = { x: 0, y: 0, radius: 100 };
  let yaw = -0.6;
  let pitch = 0.18;
  let leanX = 0;
  let leanY = 0;
  let pointer = null;
  let clock = 0;
  let dust = [];
  let hovered = null;
  let labelSizes = {};
  // Progress of the reveal: lights on, lines drawn, moved into place
  const progress = { lights: 0, lines: 0, morph: 0, alpha: 1 };

  const project = (point, into) => {
    const turn = yaw + leanX;
    const tilt = pitch + leanY;
    const x = point.x * Math.cos(turn) + point.z * Math.sin(turn);
    const depth = point.z * Math.cos(turn) - point.x * Math.sin(turn);
    const y = point.y * Math.cos(tilt) - depth * Math.sin(tilt);
    const z = point.y * Math.sin(tilt) + depth * Math.cos(tilt);
    const scale = CAMERA / (CAMERA - z);
    into.gx = stage.x + x * stage.radius * scale;
    into.gy = stage.y + y * stage.radius * scale;
    into.near = clamp((z + 1) / 2);
    into.scale = scale;
    into.depth = z;
  };

  // Each light leaves a moment after the last and swings a little on its way.
  const settle = (node) => {
    project(node, node);
    const t = glide(clamp(progress.morph * 1.45 - node.lag * 0.45));
    const swing = Math.sin(t * Math.PI) * 0.1;
    const dx = node.gx - node.wx;
    const dy = node.gy - node.wy;
    node.sx = node.wx + dx * t - dy * swing;
    node.sy = node.wy + dy * t + dx * swing;
    node.t = t;
  };

  const sizeOf = (node) => {
    const unit = (stage.radius / 210) ** 0.5;
    if (node.kind === "tool") return (2.6 + Math.min(node.degree, 6) * 0.35 + node.lit * 1.6) * node.scale * unit;
    if (node.kind === "spark") return 7 * node.scale * unit;
    return (8.5 + (node.place ? 2.6 : 0) + node.lit * 3) * node.scale * unit;
  };

  // The rectangle a label takes up beside, under or over its light
  const boxFor = (side, x, y, size, { w, h }) => {
    const l = side === "right" ? x + size + 2 : side === "left" ? x - size - 2 - w : x - w / 2;
    const t = side === "under" ? y + size - 5 : side === "over" ? y - size + 5 - h : y - h / 2;
    return { side, l, t, r: l + w, b: t + h };
  };
  const labelAt = (name) => {
    const node = place[name];
    return boxFor(node.side, node.sx, node.sy, mix(4, sizeOf(node), node.t), labelSizes[name]);
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    if (progress.alpha <= 0) return;
    context.globalAlpha = 1;
    nodes.forEach(settle);
    const arrived = glide(clamp(progress.morph));

    // Loose lights: every other lamp and window. They stream into the lines and become them.
    context.globalCompositeOperation = "lighter";
    dust.forEach((light) => {
      const t = glide(clamp(progress.morph * 1.6 - light.lag * 0.6));
      const show = smoothstep(light.lag * 0.5, light.lag * 0.5 + 0.5, progress.lights) * (1 - smoothstep(0.55, 1, t)) * progress.alpha;
      if (show < 0.01) return;
      const { from, to } = light.edge;
      const x = mix(light.x, mix(from.sx, to.sx, light.at), t);
      const y = mix(light.y, mix(from.sy, to.sy, light.at), t);
      const size = light.size * (0.85 + 0.15 * Math.sin(clock * 2 + light.lag * 30));
      context.globalAlpha = show * 0.85;
      context.drawImage(halos.warm, x - size, y - size, size * 2, size * 2);
    });
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;

    // Lines
    context.lineCap = "round";
    edges.forEach((edge) => {
      const drawn = glide(clamp((progress.lines * 5.2 - edge.start - edge.lag * 0.5) / 1.1));
      if (drawn <= 0) return;
      const { from, to } = edge;
      project(edge.bend, edge.bend);
      const t = Math.min(from.t, to.t);
      // Straight between lights in the world, bowed in the graph
      const mx = mix((from.sx + to.sx) / 2, edge.bend.gx, t * t);
      const my = mix((from.sy + to.sy) / 2, edge.bend.gy, t * t);
      const [a, b] = from.hops <= to.hops ? [from, to] : [to, from];
      const at = (s) => {
        const u = 1 - s;
        return [u * u * a.sx + 2 * u * s * mx + s * s * b.sx, u * u * a.sy + 2 * u * s * my + s * s * b.sy];
      };
      const near = (from.near + to.near) / 2;
      const calm = 0.14 + near * near * 0.62;
      const strength = edge.isSpark ? 0.5 : mix(0.5, calm, arrived);
      const dim = hovered && edge.glow < 0.5 ? 0.45 : 1;
      context.strokeStyle = rgba(edge.isSpark ? CORAL : arrived < 1 ? BRONZE.map((v, i) => mix(CORAL[i], v, arrived)) : BRONZE, strength * dim * progress.alpha);
      context.lineWidth = edge.isSpark ? 1.4 : 1;
      context.beginPath();
      if (drawn >= 1) {
        context.moveTo(a.sx, a.sy);
        context.quadraticCurveTo(mx, my, b.sx, b.sy);
      } else for (let i = 0; i <= 16; i += 1) context.lineTo(...at((i / 16) * drawn));
      context.stroke();
      if (edge.glow > 0.02) {
        context.strokeStyle = rgba(from.kind === "org" ? GOLD : CORAL, 0.85 * edge.glow);
        context.lineWidth = 1.8;
        context.beginPath();
        context.moveTo(a.sx, a.sy);
        context.quadraticCurveTo(mx, my, b.sx, b.sy);
        context.stroke();
      }
      // Signals keep running out from the spark, and along whatever is being looked at.
      const flow = edge.isSpark ? Math.max(0.75 * smoothstep(0.7, 1, progress.morph), edge.glow) : edge.glow;
      if (!animate || flow < 0.02) return;
      const head = ((clock * 0.34 + edge.phase) % 1) * 1.25;
      for (let i = 0; i < 12; i += 1) {
        const s = head - i * 0.017;
        if (s < 0 || s > 1) continue;
        const [x, y] = at(s);
        context.fillStyle = rgba(CREAM, flow * (1 - i / 12) ** 1.6 * progress.alpha);
        context.beginPath();
        context.arc(x, y, 2.6 * (1 - i / 17), 0, TAU);
        context.fill();
      }
    });

    // Lights
    const drawLight = (node) => {
      const isKey = Boolean(node.place) || node.kind === "spark";
      const on = isKey ? smoothstep(0, 0.4, progress.lights) : smoothstep(0.1 + node.lag * 0.5, 0.5 + node.lag * 0.5, progress.lights);
      if (on <= 0) return;
      const alpha = on * progress.alpha;
      const { sx, sy, t } = node;
      const flicker = 1 + Math.sin(clock * 3 + node.lag * 40) * 0.06 * (1 - t);
      // In the world: a point of light. In the graph: a sphere or a dot.
      const glow = (isKey ? 30 : 13) * flicker;
      const glowing = isKey ? mix(1, node.kind === "spark" ? 0.8 : 0.28 + node.lit * 0.4, t) : 1 - t;
      if (glowing > 0.01) {
        const reach = isKey ? mix(glow, sizeOf(node) * 4.6, t) : glow;
        context.globalCompositeOperation = "lighter";
        context.globalAlpha = alpha * glowing;
        context.drawImage(node.kind === "spark" ? halos.milk : isKey ? halos.coral : halos.warm, sx - reach, sy - reach, reach * 2, reach * 2);
        context.globalCompositeOperation = "source-over";
        context.globalAlpha = 1;
      }
      const size = mix(isKey ? 4 : 2, sizeOf(node), t);
      if (node.kind === "tool") {
        context.fillStyle = rgba(node.lit > 0.5 || t < 0.5 ? CREAM : MUTED, alpha * clamp(mix(0.9, 0.26 + node.near * 0.64, t) + node.lit * 0.5));
        context.beginPath();
        context.arc(sx, sy, size, 0, TAU);
        context.fill();
        return;
      }
      if (t > 0.6) {
        context.fillStyle = rgba(PAPER, alpha);
        context.beginPath();
        context.arc(sx, sy, size, 0, TAU);
        context.fill();
      }
      const shaded = smoothstep(0.35, 0.9, t);
      if (shaded < 1) {
        context.fillStyle = rgba([255, 236, 210], alpha * (1 - shaded));
        context.beginPath();
        context.arc(sx, sy, size, 0, TAU);
        context.fill();
      }
      context.globalAlpha = alpha * shaded * (isKey ? 1 : clamp(0.42 + node.near * 0.58 + node.lit * 0.5));
      context.drawImage(spheres[node.kind], sx - size, sy - size, size * 2, size * 2);
      context.globalAlpha = 1;
    };
    const sorted = [...nodes].sort((one, two) => one.depth - two.depth);
    sorted.filter((node) => !node.place && node.kind !== "spark").forEach(drawLight);
    const quiet = smoothstep(0.93, 1, progress.morph) * 0.8;
    if (quiet > 0) {
      context.globalCompositeOperation = "destination-out";
      context.globalAlpha = quiet;
      Object.keys(labelSizes).forEach((name) => {
        const box = labelAt(name);
        context.drawImage(clearing, box.l - 6, box.t - 4, box.r - box.l + 12, box.b - box.t + 8);
      });
      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 1;
    }
    sorted.filter((node) => node.place || node.kind === "spark").forEach(drawLight);
  };

  return {
    progress,
    place,
    resize(w, h, ratio) {
      width = w;
      height = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    // Where the finished graph goes, and which way round it should face so that the five labels
    // are readable: inside the screen and clear of one another. Labels may sit beside, under or
    // over their light, whichever is freest.
    frame({ x, y, radius, left, right, top, bottom, labels }) {
      stage = { x, y, radius };
      labelSizes = labels;
      const names = Object.keys(place);
      const others = nodes.filter((node) => !node.place);
      const lean = [leanX, leanY];
      leanX = leanY = 0;
      const hits = (box, px, py, reach) => px + reach > box.l && px - reach < box.r && py + reach > box.t && py - reach < box.b;
      const probe = {};
      let best = -Infinity;
      let chosen = null;
      for (let i = 0; i < 72; i += 1) {
        for (const tilt of [-0.85, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.85]) {
          yaw = (i / 72) * TAU;
          pitch = tilt;
          const spot = (node, scaled) => {
            project(node, probe);
            return { name: node.place, x: probe.gx, y: probe.gy, near: probe.near, size: scaled ? sizeOf({ ...node, scale: probe.scale }) : 4 };
          };
          const dots = names.map((name) => spot(place[name], true));
          const small = others.map((node) => spot(node, node.kind !== "tool"));
          let gap = Infinity;
          dots.forEach((dot, k) => dots.slice(k + 1).forEach((other) => { gap = Math.min(gap, Math.hypot(dot.x - other.x, dot.y - other.y)); }));
          let score = Math.min(gap / radius, 0.7) * 130 + dots.reduce((sum, dot) => sum + dot.near * 14, 0);
          const boxes = [];
          const sides = {};
          for (const dot of dots) {
            let least = Infinity;
            let pick = null;
            for (const side of ["right", "left", "under", "over"]) {
              const box = boxFor(side, dot.x, dot.y, dot.size, labels[dot.name]);
              let cost = side === "under" || side === "over" ? 16 : (side === "right") === (dot.x >= x) ? 0 : 10;
              cost += (Math.max(0, left - box.l) + Math.max(0, box.r - right) + Math.max(0, top - box.t) + Math.max(0, box.b - bottom)) * 4;
              boxes.forEach((other) => {
                const ox = Math.min(box.r, other.r) - Math.max(box.l, other.l) + 6;
                const oy = Math.min(box.b, other.b) - Math.max(box.t, other.t) + 2;
                if (ox > 0 && oy > 0) cost += 90 + Math.min(ox, oy) * 3;
              });
              dots.forEach((other) => { if (other !== dot && hits(box, other.x, other.y, other.size + 3)) cost += 80; });
              small.forEach((other) => { if (hits(box, other.x, other.y, other.size)) cost += other.size > 4 ? 20 : 4; });
              if (cost < least) {
                least = cost;
                pick = { side, box };
              }
            }
            score -= least;
            boxes.push(pick.box);
            sides[dot.name] = pick.side;
          }
          if (score > best) {
            best = score;
            chosen = { yaw, pitch, sides };
          }
        }
      }
      ({ yaw, pitch } = chosen);
      [leanX, leanY] = lean;
      names.forEach((name) => { place[name].side = chosen.sides[name]; });
      return best;
    },
    // Tell every light where it is on screen right now. Called while the camera still moves.
    // "at" gives the five places and the spark; "lamps" are all other lights.
    anchor(at, lamps) {
      Object.entries(place).forEach(([name, node]) => {
        [node.wx, node.wy] = at[name];
      });
      [spark.wx, spark.wy] = at.spark;
      if (dust.length !== lamps.length && !nodes.some((node) => node.lamp !== undefined)) {
        // Once: give every remaining node of the graph the lamp nearest to where it will end up.
        const taken = new Set();
        nodes.forEach((node) => {
          if (node.place || node.kind === "spark") return;
          project(node, node);
          const wantX = width / 2 + ((node.gx - stage.x) / stage.radius) * Math.min(width, height) * 0.42;
          const wantY = height / 2 + ((node.gy - stage.y) / stage.radius) * Math.min(width, height) * 0.42;
          let best = Infinity;
          lamps.forEach(([lx, ly], i) => {
            const distance = Math.hypot(lx - wantX, ly - wantY);
            if (distance >= best || taken.has(i)) return;
            best = distance;
            node.lamp = i;
          });
          taken.add(node.lamp);
        });
        const random = seeded(5);
        dust = lamps.map((_, i) => i).filter((i) => !taken.has(i)).map((i) => ({ lamp: i, lag: random(), at: random(), size: 5 + random() * 5, edge: edges[Math.floor(random() * edges.length)], x: 0, y: 0 }));
      }
      nodes.forEach((node) => {
        const lamp = lamps[node.lamp];
        if (lamp) [node.wx, node.wy] = lamp;
        else if (!node.place && node.kind !== "spark") [node.wx, node.wy] = [node.gx ?? width / 2, node.gy ?? height / 2];
      });
      dust.forEach((light) => {
        [light.x, light.y] = lamps[light.lamp];
      });
    },
    lean(position) {
      pointer = position;
    },
    // Look at one of the five: its connections light up, as they do on the homepage.
    look(name) {
      hovered = place[name] ?? null;
      if (!animate) {
        this.advance(1);
        draw();
      }
    },
    labelAt,
    advance(seconds) {
      if (animate) {
        clock += seconds;
        const sway = progress.morph >= 1 ? 1 : 0;
        const wantX = (Math.sin(clock * 0.23) * 0.07 + (pointer?.x ?? 0) * 0.13) * sway;
        const wantY = (Math.sin(clock * 0.31) * 0.03 - (pointer?.y ?? 0) * 0.08) * sway;
        leanX += (wantX - leanX) * ease(1.8, seconds);
        leanY += (wantY - leanY) * ease(1.8, seconds);
      }
      const blend = animate ? ease(9, seconds) : 1;
      const linked = new Set();
      edges.forEach((edge) => {
        const isLit = Boolean(hovered) && (edge.from === hovered || edge.to === hovered);
        if (isLit) linked.add(edge.from).add(edge.to);
        edge.glow += ((isLit ? 1 : 0) - edge.glow) * blend;
      });
      nodes.forEach((node) => {
        node.lit += ((linked.has(node) ? 1 : 0) - node.lit) * blend;
      });
    },
    draw,
    reset() {
      Object.assign(progress, { lights: 0, lines: 0, morph: 0, alpha: 1 });
      hovered = null;
      context.clearRect(0, 0, width, height);
    },
  };
}
