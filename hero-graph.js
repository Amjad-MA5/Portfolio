// The hero's knowledge graph. Nothing in it is decorative: every sphere is a project card on
// this page and every dot is one of its tags, so adding a card (with a data-graph name) adds it
// here too. It turns slowly, can be dragged, and opens a case study when a project is clicked.
const GRAPH_COLORS = {
  dark: {
    coral: [240, 166, 140], gold: [240, 200, 140], ink: [242, 232, 222], muted: [184, 167, 153], bronze: [150, 116, 98], paper: [21, 17, 16],
    project: ["#ffe3d6", "#e8937a", "#5d2c20"], org: ["#fff4dc", "#e7b675", "#694619"],
  },
  light: {
    coral: [40, 108, 176], gold: [150, 96, 20], ink: [16, 32, 58], muted: [92, 112, 138], bronze: [124, 156, 192], paper: [243, 247, 252],
    project: ["#d3e8ff", "#4a8fd0", "#173f6e"], org: ["#ffeec9", "#dda24a", "#86550f"],
  },
};
function createHeroGraph(canvas, { animate, theme, translate, onOpen }) {
  let colors = GRAPH_COLORS[theme];
  const context = canvas.getContext("2d");
  const CAMERA = 3.3;
  const rgba = (color, alpha) => `rgb(${color[0]} ${color[1]} ${color[2]} / ${alpha})`;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const easeOut = (value) => 1 - (1 - value) ** 3;

  const { nodes, edges, byKey } = heroGraphModel(document.querySelectorAll(".project-card[data-graph]"));

  // ---------- Pre-rendered spheres, lit from the top left
  const makeSphere = (light, base, shade) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 128;
    const brush = sprite.getContext("2d");
    const fill = brush.createRadialGradient(46, 40, 2, 60, 58, 70);
    fill.addColorStop(0, light);
    fill.addColorStop(0.38, base);
    fill.addColorStop(1, shade);
    brush.fillStyle = fill;
    brush.beginPath();
    brush.arc(64, 64, 62, 0, Math.PI * 2);
    brush.fill();
    return sprite;
  };
  const makeSpheres = () => ({ project: makeSphere(...colors.project), org: makeSphere(...colors.org) });
  let spheres = makeSpheres();

  // ---------- State
  let width = 0;
  let height = 0;
  let radius = 0;
  let yaw = -0.6;
  let pitch = 0.18;
  let yawSpeed = 0;
  let pitchSpeed = 0;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let opened = animate ? 0 : 1;
  let clock = 0;
  let source = null;
  let featured = null;
  let hovered = null;
  let drag = null;
  let pointer = null;
  let leanX = 0;
  let leanY = 0;

  const spotlight = (node, { delay = 0 } = {}) => {
    if (!node || node === source) return;
    source = node;
    node.ping = animate ? -delay : 1;
    nodes.forEach((item) => { item.isLit = item === node; });
    edges.forEach((edge) => {
      const wasLit = edge.isLit;
      edge.isLit = edge.from === node || edge.to === node;
      if (!edge.isLit) return;
      edge.from.isLit = edge.to.isLit = true;
      edge.reversed = edge.to === node;
      if (animate && !wasLit) edge.draw = 0;
      edge.delay = animate ? delay : 0;
    });
  };

  // Turn the graph so a project faces the visitor, a little off-centre so its connections fan out.
  const face = (node) => {
    const wanted = Math.atan2(-node.x, node.z) + 0.5;
    targetYaw = wanted + Math.round((yaw - wanted) / (Math.PI * 2)) * Math.PI * 2;
    targetPitch = clamp(Math.atan2(node.y, Math.hypot(node.x, node.z)) * 0.6, -0.55, 0.55);
  };

  // ---------- Projection
  const project = (point, into) => {
    const turn = yaw + leanX;
    const tilt = pitch + leanY;
    const x = point.x * Math.cos(turn) + point.z * Math.sin(turn);
    const depth = point.z * Math.cos(turn) - point.x * Math.sin(turn);
    const y = point.y * Math.cos(tilt) - depth * Math.sin(tilt);
    const z = point.y * Math.sin(tilt) + depth * Math.cos(tilt);
    const scale = (CAMERA / (CAMERA - z)) * opened;
    into.sx = width / 2 + x * radius * scale;
    into.sy = height / 2 + y * radius * scale;
    into.sz = z;
    into.near = clamp((z + 1) / 2, 0, 1);
    into.scale = scale;
  };
  const along = ({ from, to, bend }, t) => {
    const u = 1 - t;
    return [u * u * from.sx + 2 * u * t * bend.sx + t * t * to.sx, u * u * from.sy + 2 * u * t * bend.sy + t * t * to.sy];
  };

  // ---------- Drawing
  const drawEdges = () => {
    context.lineCap = "round";
    context.lineWidth = 1;
    edges.forEach((edge) => {
      const near = (edge.from.near + edge.to.near) / 2;
      context.strokeStyle = rgba(colors.bronze, (0.14 + near * near * 0.62) * opened);
      context.beginPath();
      context.moveTo(edge.from.sx, edge.from.sy);
      context.quadraticCurveTo(edge.bend.sx, edge.bend.sy, edge.to.sx, edge.to.sy);
      context.stroke();
    });
    edges.forEach((edge) => {
      if (edge.glow < 0.01) return;
      const color = edge.from.kind === "org" ? colors.gold : colors.coral;
      const at = (t) => along(edge, edge.reversed ? 1 - t : t);
      const drawn = easeOut(edge.draw);
      context.strokeStyle = rgba(color, 0.85 * edge.glow);
      context.lineWidth = 1.8;
      context.beginPath();
      for (let step = 0; step <= 24; step += 1) context.lineTo(...at((step / 24) * drawn));
      context.stroke();
      if (!animate || edge.draw < 1) return;
      // A signal runs along the connection, with a tail that fades behind it.
      const head = ((clock * 0.42 + edge.phase) % 1) * 1.25;
      for (let step = 0; step < 14; step += 1) {
        const t = head - step * 0.016;
        if (t < 0 || t > 1) continue;
        const [x, y] = at(t);
        context.fillStyle = rgba(colors.ink, edge.glow * (1 - step / 14) ** 1.6);
        context.beginPath();
        context.arc(x, y, 2.9 * (1 - step / 20), 0, Math.PI * 2);
        context.fill();
      }
    });
  };

  const sizeOf = (node) => (node.kind === "tool" ? 2.6 + Math.min(node.degree, 6) * 0.35 + node.lit * 1.6 : 8.5 + node.lit * (node === source ? 5.5 : 2)) * node.scale * (radius / 210) ** 0.5;

  const drawNode = (node) => {
    const size = sizeOf(node);
    if (node === source && node.lit > 0.01 && node.kind !== "tool") {
      const color = node.kind === "org" ? colors.gold : colors.coral;
      const light = context.createRadialGradient(node.sx, node.sy, size, node.sx, node.sy, size * 7.5);
      light.addColorStop(0, rgba(color, 0.17 * node.lit));
      light.addColorStop(0.3, rgba(color, 0.075 * node.lit));
      light.addColorStop(0.65, rgba(color, 0.018 * node.lit));
      light.addColorStop(1, rgba(color, 0));
      context.fillStyle = light;
      context.fillRect(node.sx - size * 7.5, node.sy - size * 7.5, size * 15, size * 15);
    }
    if (node.ping > 0 && node.ping < 1) {
      context.strokeStyle = rgba(node.kind === "org" ? colors.gold : colors.coral, (1 - node.ping) * 0.7);
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(node.sx, node.sy, size + easeOut(node.ping) * 34, 0, Math.PI * 2);
      context.stroke();
    }
    if (node.kind === "tool") {
      context.fillStyle = rgba(node.lit > 0.5 ? colors.ink : colors.muted, clamp((0.26 + node.near * 0.64) * opened + node.lit * 0.5, 0, 1));
      context.beginPath();
      context.arc(node.sx, node.sy, size, 0, Math.PI * 2);
      context.fill();
      return;
    }
    // Paint the background behind the sphere first so lines never show through it.
    context.fillStyle = rgba(colors.paper, opened);
    context.beginPath();
    context.arc(node.sx, node.sy, size, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = clamp((0.42 + node.near * 0.58) * opened + node.lit * 0.5, 0, 1);
    context.drawImage(spheres[node.kind], node.sx - size, node.sy - size, size * 2, size * 2);
    context.globalAlpha = 1;
  };

  // Lit labels always win a spot. Other project names show when they are near and there is room.
  const drawLabels = (seconds) => {
    const small = width < 400;
    // Nothing may cover the highlighted spheres.
    const placed = nodes.filter((node) => node.isLit && node.kind !== "tool").map((node) => {
      const size = sizeOf(node);
      return { x: node.sx - size, y: node.sy - size, w: size * 2, h: size * 2 };
    });
    const collides = (box) => placed.some((other) => box.x < other.x + other.w && box.x + box.w > other.x && box.y < other.y + other.h && box.y + box.h > other.y);
    const rank = (node) => (node === source ? 0 : node.isLit ? 1 : 2 - node.near);
    nodes
      .filter((node) => node.isLit || node.labelAlpha > 0.01 || (node.kind !== "tool" && node.near > 0.52))
      .sort((one, two) => rank(one) - rank(two))
      .forEach((node) => {
        const isSource = node === source;
        const text = translate(node.name);
        const fontSize = isSource ? (small ? 16 : 18) : small ? 13 : 14;
        context.font = `${isSource ? 700 : node.kind === "tool" ? 500 : 600} ${fontSize}px "DM Sans", system-ui, sans-serif`;
        const w = context.measureText(text).width;
        const gap = sizeOf(node) + 7;
        let x;
        let y = node.sy;
        if (isSource) {
          x = clamp(node.sx - w / 2, 4, width - w - 4);
          y -= gap + fontSize * 0.55;
        } else {
          const anchor = source && node.isLit ? source.sx : width / 2;
          let side = Math.abs(node.sx - anchor) < 14 ? node.side : Math.sign(node.sx - anchor);
          if (side > 0 && node.sx + gap + w > width - 4) side = -1;
          if (side < 0 && node.sx - gap - w < 4) side = 1;
          if (side !== node.side) node.labelAlpha = 0;
          node.side = side;
          x = side > 0 ? node.sx + gap : node.sx - gap - w;
        }
        const boxAt = (shift) => ({ x: x - 4, y: y + shift - fontSize * 0.7, w: w + 8, h: fontSize * 1.4 });
        const shift = [0, 14, -14, 24, -24, 34, -34, 44, -44, 56, -56].find((offset) => !collides(boxAt(offset))) ?? 0;
        const fits = node.isLit || (shift === 0 && !collides(boxAt(0)) && node.kind !== "tool" && node.near > 0.52);
        if (fits) placed.push(boxAt(node.isLit ? shift : 0));
        const wanted = !fits ? 0 : node.isLit ? 1 : clamp((node.near - 0.52) * 7, 0, 0.74);
        const blend = animate ? 1 - Math.exp(-seconds * (wanted < node.labelAlpha ? 16 : 8)) : 1;
        node.labelAlpha += (wanted - node.labelAlpha) * blend;
        node.labelShift += ((node.isLit ? shift : 0) - node.labelShift) * blend;
        if (node.labelAlpha * opened < 0.02) return;
        y += node.labelShift;
        context.textBaseline = "middle";
        context.lineJoin = "round";
        context.lineWidth = 5;
        context.strokeStyle = rgba(colors.paper, 0.9 * node.labelAlpha * opened);
        context.strokeText(text, x, y);
        context.fillStyle = rgba(node.kind === "org" && node.isLit ? colors.gold : colors.ink, node.labelAlpha * opened);
        context.fillText(text, x, y);
      });
  };

  const render = (seconds = 0) => {
    nodes.forEach((node) => {
      project(node, node);
      if (!animate) node.lit = node.isLit ? 1 : 0;
    });
    edges.forEach((edge) => {
      project(edge.bend, edge.bend);
      if (!animate) edge.glow = edge.isLit ? 1 : 0;
    });
    context.clearRect(0, 0, width, height);
    drawEdges();
    [...nodes].sort((one, two) => one.sz - two.sz).forEach(drawNode);
    drawLabels(seconds);
  };

  // ---------- Motion
  const advance = (seconds) => {
    clock += seconds;
    opened += (1 - opened) * (1 - Math.exp(-seconds * 3.2));
    if (drag) {
      yawSpeed = pitchSpeed = 0;
    } else {
      if (!hovered) targetYaw -= seconds * 0.07;
      yawSpeed += ((targetYaw - yaw) * 9 - yawSpeed * 6) * seconds;
      pitchSpeed += ((targetPitch - pitch) * 9 - pitchSpeed * 6) * seconds;
      yaw += yawSpeed * seconds;
      pitch += pitchSpeed * seconds;
    }
    const lean = 1 - Math.exp(-seconds * 4);
    leanX += ((pointer && !drag && !hovered ? pointer.x * 0.16 : leanX * (hovered || drag ? 1 : 0)) - leanX) * lean;
    leanY += ((pointer && !drag && !hovered ? -pointer.y * 0.1 : leanY * (hovered || drag ? 1 : 0)) - leanY) * lean;
    nodes.forEach((node) => {
      node.lit += ((node.isLit ? 1 : 0) - node.lit) * (1 - Math.exp(-seconds * 8));
      if (node.ping < 1) node.ping = Math.min(1, node.ping + seconds / 0.9);
    });
    edges.forEach((edge) => {
      edge.delay -= seconds;
      if (edge.isLit && edge.delay <= 0) {
        edge.draw = Math.min(1, edge.draw + seconds / 0.75);
        edge.glow += (1 - edge.glow) * (1 - Math.exp(-seconds * 14));
      } else {
        edge.glow *= Math.exp(-seconds * 7);
      }
    });
  };
  let frame = 0;
  let previous = 0;
  const tick = (now) => {
    // The first frame can carry a timestamp from just before play() was called.
    const seconds = Math.min(Math.max(now - previous, 0) / 1000, 1 / 20);
    previous = now;
    advance(seconds);
    render(seconds);
    frame = window.requestAnimationFrame(tick);
  };

  // ---------- Pointer: hover to trace, drag to turn, click to open
  const positionOf = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const nodeAt = ({ x, y }, touch) => {
    let best = null;
    let bestScore = Infinity;
    nodes.forEach((node) => {
      if (!node.isLit && node.near < 0.35) return;
      const distance = Math.hypot(node.sx - x, node.sy - y);
      if (distance > Math.max(sizeOf(node) + 8, touch ? 26 : 16)) return;
      const score = distance - node.near * 6;
      if (score < bestScore) {
        best = node;
        bestScore = score;
      }
    });
    return best;
  };
  const setHovered = (node) => {
    if (node === hovered) return;
    if (node && !hovered) {
      // Hold still so the node does not slide out from under the cursor.
      targetYaw = yaw;
      targetPitch = pitch;
      yawSpeed = pitchSpeed = 0;
    }
    hovered = node;
    canvas.style.cursor = node?.kind === "project" ? "pointer" : "";
    spotlight(node ?? featured);
    if (!animate) render();
  };
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const start = positionOf(event);
    drag = { ...start, startX: start.x, startY: start.y, time: performance.now(), speed: 0, moved: false, node: nodeAt(start, event.pointerType === "touch") };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    const position = positionOf(event);
    if (!drag) {
      if (event.pointerType !== "touch") setHovered(nodeAt(position, false));
      return;
    }
    if (!drag.moved && Math.hypot(position.x - drag.startX, position.y - drag.startY) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      canvas.classList.add("is-dragging");
      setHovered(null);
    }
    const now = performance.now();
    const turn = (position.x - drag.x) / radius;
    yaw += turn;
    pitch = clamp(pitch - (position.y - drag.y) / radius, -1, 1);
    drag.speed = drag.speed * 0.7 + (turn / Math.max((now - drag.time) / 1000, 0.004)) * 0.3;
    Object.assign(drag, { x: position.x, y: position.y, time: now });
    if (!animate) render();
  });
  const release = (event) => {
    if (!drag) return;
    const { moved, node, speed, time } = drag;
    drag = null;
    canvas.classList.remove("is-dragging");
    // Let go with a little momentum.
    const carry = performance.now() - time < 80 ? clamp(speed, -6, 6) : 0;
    yawSpeed = carry;
    targetYaw = yaw + carry * 0.35;
    targetPitch = pitch;
    if (moved || event.type !== "pointerup" || !node) return;
    if (node.kind === "project") onOpen(node.key);
    else spotlight(node);
    if (!animate) render();
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("pointerleave", () => !drag && setHovered(null));

  // ---------- Size
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    radius = Math.min(width, height) * 0.405;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  };
  new ResizeObserver(resize).observe(canvas);
  document.fonts?.ready.then(() => render());

  return {
    get isBusy() {
      return Boolean(hovered || drag);
    },
    redraw: () => render(),
    setTheme(name) {
      colors = GRAPH_COLORS[name];
      spheres = makeSpheres();
      render();
    },
    feature(key) {
      featured = byKey.get(key);
      if (!featured || hovered || drag) return;
      face(featured);
      if (!animate) {
        yaw = targetYaw;
        pitch = targetPitch;
      }
      spotlight(featured, { delay: 0.25 });
      if (!animate) render();
    },
    lean(position) {
      pointer = position;
    },
    play() {
      window.cancelAnimationFrame(frame);
      previous = performance.now();
      frame = window.requestAnimationFrame(tick);
    },
    pause() {
      window.cancelAnimationFrame(frame);
    },
  };
}

// The graph itself, without the drawing: what is connected to what, and where it sits.
// First Light (first-light/) ends on this same graph, so it uses this too.
function heroGraphModel(cards) {
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  // ---------- Data, read from the project cards
  const nodes = [];
  const edges = [];
  const byKey = new Map();
  const addNode = (key, kind, name) => {
    if (!byKey.has(key)) {
      const node = { key, kind, name, degree: 0, lit: 0, isLit: false, labelAlpha: 0, labelShift: 0, side: 1, ping: 1 };
      byKey.set(key, node);
      nodes.push(node);
    }
    return byKey.get(key);
  };
  const connect = (from, to) => {
    from.degree += 1;
    to.degree += 1;
    edges.push({ from, to, draw: 1, glow: 0, delay: 0, isLit: false, reversed: false, phase: (edges.length * 0.37) % 1 });
  };
  cards.forEach((card) => {
    const project = addNode(card.querySelector(".read-more").getAttribute("href").slice(1), "project", card.dataset.graph);
    if (card.dataset.graphOrg) connect(addNode(`org:${card.dataset.graphOrg}`, "org", card.dataset.graphOrg), project);
    card.querySelectorAll(".tag-row span").forEach((tag) => {
      const name = tag.textContent.trim();
      connect(project, addNode(`tool:${name}`, "tool", name));
    });
  });

  // ---------- Layout: a small force simulation in 3D, the same on every visit
  nodes.forEach((node, index) => {
    const y = 1 - (2 * (index + 0.5)) / nodes.length;
    const ring = Math.sqrt(1 - y * y);
    Object.assign(node, { x: Math.cos(index * 2.4) * ring, y, z: Math.sin(index * 2.4) * ring });
  });
  for (let step = 0; step < 320; step += 1) {
    const heat = 0.09 * (1 - step / 320);
    nodes.forEach((node) => {
      node.fx = -node.x * 0.55;
      node.fy = -node.y * 0.55;
      node.fz = -node.z * 0.55;
    });
    for (let a = 0; a < nodes.length; a += 1) {
      for (let b = a + 1; b < nodes.length; b += 1) {
        const one = nodes[a];
        const two = nodes[b];
        const dx = one.x - two.x;
        const dy = one.y - two.y;
        const dz = one.z - two.z;
        const force = 0.05 / (dx * dx + dy * dy + dz * dz + 0.01) ** 1.5;
        one.fx += dx * force; one.fy += dy * force; one.fz += dz * force;
        two.fx -= dx * force; two.fy -= dy * force; two.fz -= dz * force;
      }
    }
    edges.forEach(({ from, to }) => {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dz = to.z - from.z;
      const pull = (Math.hypot(dx, dy, dz) - 0.5) * 0.9;
      from.fx += dx * pull; from.fy += dy * pull; from.fz += dz * pull;
      to.fx -= dx * pull; to.fy -= dy * pull; to.fz -= dz * pull;
    });
    nodes.forEach((node) => {
      node.x += clamp(node.fx, -1, 1) * heat;
      node.y += clamp(node.fy, -1, 1) * heat;
      node.z += clamp(node.fz, -1, 1) * heat;
    });
  }
  const reach = Math.max(...nodes.map((node) => Math.hypot(node.x, node.y, node.z)));
  nodes.forEach((node) => {
    // Projects sit on an outer shell; shared tools stay near the core.
    const length = Math.hypot(node.x, node.y, node.z) || 1;
    const radius = node.kind === "tool" ? (length / reach) ** 0.8 : clamp(length / reach, 0.72, 0.95);
    node.x *= radius / length;
    node.y *= radius / length;
    node.z *= radius / length;
  });
  edges.forEach((edge) => {
    // Bow each connection away from the core.
    const mid = ["x", "y", "z"].map((axis) => (edge.from[axis] + edge.to[axis]) / 2);
    const length = Math.hypot(...mid) || 1;
    const span = Math.hypot(edge.from.x - edge.to.x, edge.from.y - edge.to.y, edge.from.z - edge.to.z);
    edge.bend = { x: mid[0] + (mid[0] / length) * span * 0.32, y: mid[1] + (mid[1] / length) * span * 0.32, z: mid[2] + (mid[2] / length) * span * 0.32 };
  });

  return { nodes, edges, byKey };
}
