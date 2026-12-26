// The journey in 3D: the ember and how it moves, the camera that follows it, the gentle
// guidance for anyone who is lost, and the pull-back into the reveal.
import { clamp, ease, lookAt, mix, multiply, perspective, smoothstep } from "./geometry.js";
import { createRenderer } from "./render.js";
import { SITES } from "./terrain.js";
import { PLACES, createWorld } from "./world.js";

const FOV = 0.5;
const HALF_FOV = Math.tan(FOV / 2);
const PITCH = 0.82;
const EDGE = 12.2;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const softInOut = (t) => t * t * (3 - 2 * t);

// The reveal, in seconds from the moment the camera lets go
export const REVEAL = { stars: 2.7, dark: 4.1, black: 6.3, morph: 5.9, land: 8.1, done: 9 };

export async function createJourney(canvas, { lite, sound, constellation, onWake, onReveal, onLand, onFrame, breathe }) {
  const renderer = createRenderer(canvas, { lite });
  if (!renderer) return null;
  const world = await createWorld({ lite, breathe });
  for (let waited = 0; !renderer.isCompiled && waited < 160; waited += 1) await breathe();
  renderer.load(world);
  await breathe();

  // Draw everything once, unseen: graphics drivers do their slowest work on the first frame.
  renderer.resize(window.innerWidth, window.innerHeight);
  world.beams.forEach((beam) => { beam.strength = 1; });
  renderer.draw({
    eye: [0, 34, 22], target: [0, 0, 0], fov: FOV, ember: [0, 2, 0], emberPower: 2, clock: 0, awake: 0.5,
    pulses: new Float32Array(8), scan: new Float32Array(4), sprites: [0, 1, 2].map((shape) => [0, 2, 0, 1, 1, 1, 1, shape]), fade: 0,
  });
  renderer.gl.readPixels(0, 0, 1, 1, renderer.gl.RGBA, renderer.gl.UNSIGNED_BYTE, new Uint8Array(4));
  world.reset();
  await breathe();

  // ---------- State
  let mode = "title"; // title, arriving, drifting, reveal, settled
  let time = 0; // seconds in this mode
  let clock = 0;
  let width = 1;
  let height = 1;
  const ember = [0, 1.6, 0];
  const speed = [0, 0];
  const target = [0, 0];
  let power = 0;
  let flare = 0;
  let pointer = null; // -1..1 on both axes, while a mouse is over the page or a finger is down
  let keys = [0, 0];
  let errand = null; // a place the visitor asked for by name
  let idle = 0;
  let sinceWake = 0;
  let isGuided = false;
  let nextLamp = 0;
  const focus = [0, 1, 0];
  let distance = 15;
  let pitch = PITCH;
  let awake = 0;
  let attention = null;
  let attentionTime = 9;
  let revealFrom = null;
  let revealTime = 0;
  let landed = false;
  let camera = null;
  let fade = 0;
  let isHidden = false;
  const pulses = new Float32Array(8);
  let pulse = 0;
  let sparks = [];
  let trail = [];
  let trailClock = 0;
  const motes = [];
  const dust = Array.from({ length: lite ? 26 : 60 }, () => ({ x: Math.random() * 16 - 8, y: Math.random() * 3.4, z: Math.random() * 16 - 8, drift: Math.random() * 6.28, size: 0.008 + Math.random() * 0.014 }));

  // ---------- Resolution follows the machine: it starts sharp and steps down if frames run long.
  const LEVELS = [1, 0.85, 0.72, 0.6, 0.5];
  let level = 0;
  let grace = 1.2;
  let slow = 0;
  let counted = 0;
  let total = 0;
  let good = 0;
  let before = 0;
  let useless = 0;
  let retries = 2;
  const fit = () => {
    const budget = lite ? 1.15e6 : 2.35e6;
    const ratio = Math.min(window.devicePixelRatio || 1, lite ? 1.6 : 2, Math.sqrt(budget / (width * height)));
    renderer.resize(width * ratio * LEVELS[level], height * ratio * LEVELS[level]);
  };
  const setLevel = (next) => {
    level = next;
    grace = 0.6;
    fit();
  };
  const watchSpeed = (seconds) => {
    grace -= seconds;
    // One long frame is a hiccup, not a slow machine.
    if (grace > 0 || seconds > 0.07) return;
    counted += 1;
    total += seconds;
    if (seconds > 0.0205) slow += 1;
    if (counted < 50) return;
    const average = total / counted;
    const share = slow / counted;
    counted = total = slow = 0;
    if (before) {
      // A smaller picture that is no faster means the screen itself is slow (battery saver).
      useless = average > before * 0.94 ? useless + 1 : 0;
      before = 0;
      if (useless > 1) {
        setLevel(Math.max(0, level - 2));
        useless = -Infinity;
        return;
      }
    }
    if (share > 0.4 && level < LEVELS.length - 1 && useless >= 0) {
      if (good < 8) retries -= 1;
      good = 0;
      before = average;
      setLevel(level + 1);
    } else if (share < 0.04 && level > 0) {
      good += 1;
      if (good > 8 && retries > 0) {
        good = 0;
        setLevel(level - 1);
      }
    } else good = 0;
  };

  // ---------- Camera
  const aspect = () => width / height;
  // On a narrow screen the camera stands further back, so there is always something in reach.
  const followDistance = () => Math.max(15, 3.15 / (HALF_FOV * aspect()));
  const overviewDistance = () => Math.max(12.6 / HALF_FOV, 14.2 / (HALF_FOV * aspect()));
  const eyeAt = () => [focus[0], focus[1] + Math.sin(pitch) * distance, focus[2] + Math.cos(pitch) * distance];
  // Where a point on the screen meets the height the ember floats at
  const toGround = (px, py) => {
    const eye = eyeAt();
    const forward = [0, -Math.sin(pitch), -Math.cos(pitch)];
    const up = [0, Math.cos(pitch), -Math.sin(pitch)];
    const x = px * HALF_FOV * aspect();
    const y = py * HALF_FOV;
    const ray = [x, forward[1] + up[1] * y, forward[2] + up[2] * y];
    const t = (ember[1] - eye[1]) / Math.min(ray[1], -0.08);
    return [eye[0] + ray[0] * t, eye[2] + ray[2] * t];
  };
  const toScreen = (matrix, x, y, z) => {
    const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
    return [((matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w * 0.5 + 0.5) * width, (0.5 - (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w * 0.5) * height];
  };

  // ---------- The ember
  const hoverAt = (x, z) => {
    const overCity = smoothstep(4.4, 2.7, Math.hypot(x - SITES.city.x, z - SITES.city.z));
    const overStage = smoothstep(1.5, 0.8, Math.hypot(x - SITES.stage.x, z - SITES.stage.z));
    return Math.max(world.terrain.smoothHeight(x, z), 0.4) + 0.92 + overCity * 1.25 - overStage * 0.15;
  };
  const spark = (x, y, z, vx, vy, vz, life, heat = 1) => {
    if (sparks.length < (lite ? 60 : 130)) sparks.push({ x, y, z, vx, vy, vz, life, age: 0, heat });
  };
  const burst = (count, force) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const push = force * (0.3 + Math.random() * 0.9);
      spark(ember[0], ember[1], ember[2], Math.cos(angle) * push, 0.6 + Math.random() * force, Math.sin(angle) * push, 0.7 + Math.random() * 1.3);
    }
  };
  const nearestAsleep = () => {
    let best = null;
    let least = Infinity;
    PLACES.forEach((name) => {
      const place = world.places[name];
      if (place.awake) return;
      const away = Math.hypot(place.x - ember[0], place.z - ember[2]);
      if (away < least) {
        least = away;
        best = place;
      }
    });
    return best;
  };
  // Stop just short of a place, on the side the camera sees.
  const doorstep = (place) => {
    const [x, z] = place.touch ?? [place.x + 0.55, place.z + 1.15];
    return [x, z];
  };

  const events = {
    onSleeper(item) {
      if (mode === "reveal") return;
      sound.touch(item.kind);
    },
    onPlace(place) {
      sinceWake = 0;
      errand = null;
      if (mode === "reveal") return;
      attention = place;
      attentionTime = 0;
      flare = 1;
      pulses.set([place.x, place.z, 0, 1.15], pulse * 4);
      pulse = 1 - pulse;
      burst(lite ? 14 : 30, 1.7);
      sound.wake(place.name);
      onWake(place.name);
    },
  };

  const moveEmber = (seconds) => {
    let pace = 7.6;
    let isSteered = false;
    if (mode === "drifting" || (mode === "arriving" && time > 1.5)) {
      if (keys[0] || keys[1]) {
        const length = Math.hypot(...keys);
        target[0] = ember[0] + (keys[0] / length) * 2.6;
        target[1] = ember[2] + (keys[1] / length) * 2.6;
        isSteered = true;
      } else if (errand) {
        [target[0], target[1]] = doorstep(errand);
        pace = 6;
        isSteered = true;
      } else if (isGuided) {
        const next = nearestAsleep();
        if (next && attentionTime > 5.4) [target[0], target[1]] = doorstep(next);
        pace = 2.9;
      } else if (pointer) {
        const [x, z] = toGround(pointer[0], pointer[1]);
        target[0] = x;
        target[1] = z;
      }
    }
    const reach = Math.hypot(target[0], target[1]);
    if (reach > EDGE) {
      target[0] *= EDGE / reach;
      target[1] *= EDGE / reach;
    }
    // A spring with some weight: it leans into a turn, overshoots a touch, then settles.
    for (let i = 0; i < 2; i += 1) {
      const gap = target[i] - ember[i * 2];
      speed[i] += (gap * 15 - speed[i] * 6.1) * seconds;
    }
    const going = Math.hypot(...speed);
    if (going > pace) {
      const slowTo = mix(going, pace, ease(isGuided ? 5 : 9, seconds)) / going;
      speed[0] *= slowTo;
      speed[1] *= slowTo;
    }
    ember[0] += speed[0] * seconds;
    ember[2] += speed[1] * seconds;
    const hover = hoverAt(ember[0], ember[2]) + Math.sin(clock * 1.7) * 0.05;
    ember[1] += (hover - ember[1]) * ease(4.2, seconds);
    sound.setSpeed(going / 7);
    return isSteered;
  };

  // ---------- Guidance: first a glow, then lamps along the road, then a hand.
  const guide = (seconds, isSteered) => {
    if (mode !== "drifting") return;
    const next = nearestAsleep();
    const moving = Math.hypot(...speed) > 0.7;
    if (isSteered || (moving && !isGuided)) idle = Math.max(0, idle - seconds * 2);
    else idle += seconds;
    sinceWake += seconds;
    if (!next || errand) {
      isGuided = Boolean(next) && isGuided;
      world.state.call = 0;
      return;
    }
    const call = Math.max(smoothstep(3.5, 6.5, idle), smoothstep(13, 19, sinceWake), isGuided ? 1 : 0);
    world.state.calling = next.name;
    world.state.call = call;
    if (!isGuided && (idle > 9 || sinceWake > 42)) isGuided = true;
    if (call < 0.5 || attentionTime < 4.5) return;
    nextLamp -= seconds;
    if (nextLamp > 0) return;
    nextLamp = 0.62;
    // Lamps come on one after another along the road that leads there.
    const lamp = world.lamps.find((item) => item.road === next.name && !item.awake);
    if (lamp) {
      lamp.awake = true;
      sound.touch("lamp");
    }
    if (motes.length < 7) motes.push({ x: ember[0], y: ember[1], z: ember[2], age: 0, turn: Math.random() * 6.28, to: next });
  };

  const follow = (seconds) => {
    attentionTime += seconds;
    const half = HALF_FOV * followDistance() * aspect();
    const lean = attention ? smoothstep(0, 1.1, attentionTime) * (1 - smoothstep(3.9, 5.9, attentionTime)) : 0;
    let goal = [ember[0] + speed[0] * 0.18, ember[2] + speed[1] * 0.18];
    if (lean > 0) goal = [mix(goal[0], attention.focus[0], lean * 0.72), mix(goal[1], attention.focus[1], lean * 0.72)];
    const dx = goal[0] - focus[0];
    const dz = goal[1] - focus[2];
    const away = Math.hypot(dx, dz);
    const slack = mix(Math.min(1.1, half * 0.17), 0, Math.max(lean, isGuided ? 1 : 0));
    if (away > slack) {
      const step = ((away - slack) / away) * ease(Math.min(1.9, 4.6 / (Math.min(half, 6.6) * 0.78)), seconds);
      focus[0] += dx * step;
      focus[2] += dz * step;
    }
    const ground = Math.max(world.terrain.smoothHeight(focus[0], focus[2]), 0.5) + 0.35;
    focus[1] += (ground - focus[1]) * ease(1.4, seconds);
    const arriving = mode === "arriving" ? 1 - softInOut(clamp((time - 0.5) / 4.4)) : 0;
    const wide = attention?.name === "city" || attention?.name === "stage" ? 0.92 : 0.76;
    const wanted = followDistance() * mix(1, wide, lean) * mix(1, 0.52, arriving);
    distance += (wanted - distance) * (mode === "arriving" ? 1 : ease(1.5, seconds));
    pitch = mix(PITCH, 0.66, arriving);
  };

  // ---------- The reveal
  const beginReveal = () => {
    if (mode === "reveal" || mode === "settled") return;
    mode = "reveal";
    revealTime = 0;
    landed = false;
    attention = null;
    errand = null;
    isGuided = false;
    world.state.call = 0;
    revealFrom = { focus: [...focus], distance, pitch, ember: [...ember] };
    sound.setApplause(0);
    sound.reveal(REVEAL.land);
    onReveal();
  };
  const lampSpots = () => world.glints.map((glint) => toScreen(camera, glint.x, glint.y, glint.z));
  const runReveal = (seconds) => {
    revealTime += seconds;
    const t = revealTime;
    const pull = easeInOut(clamp(t / 5.6));
    focus[0] = mix(revealFrom.focus[0], 0, pull);
    focus[1] = mix(revealFrom.focus[1], 0.4, pull);
    focus[2] = mix(revealFrom.focus[2], 0.2, pull);
    distance = mix(revealFrom.distance, overviewDistance(), pull);
    pitch = mix(revealFrom.pitch, 1.16, pull);
    const rise = softInOut(clamp(t / 4.4));
    ember[0] = mix(revealFrom.ember[0], 0, rise);
    ember[1] = mix(revealFrom.ember[1], 2.6, rise);
    ember[2] = mix(revealFrom.ember[2], 0, rise);
    // Whatever is still asleep wakes as the light runs outward.
    world.wakeRest(ember[0], ember[2], t * 15);
    PLACES.forEach((name) => {
      const place = world.places[name];
      if (!place.awake && Math.hypot(place.x - ember[0], place.z - ember[2]) < t * 15) place.awake = true;
    });
    fade = softInOut(clamp((t - REVEAL.dark) / (REVEAL.black - REVEAL.dark)));
    const { progress } = constellation;
    progress.lights = clamp((t - REVEAL.stars) / 1.7);
    progress.lines = clamp((t - REVEAL.stars - 0.7) / 3);
    progress.morph = clamp((t - REVEAL.morph) / 2.7);
    if (!landed && t > REVEAL.land - 0.35) {
      landed = true;
      onLand();
    }
    if (t > REVEAL.done) mode = "settled";
  };

  // ---------- Glowing points for this frame
  const sprites = [];
  const gather = (seconds) => {
    sprites.length = 0;
    const [x, y, z] = ember;
    const going = Math.hypot(...speed);
    if (power > 0.01) {
      const beat = 1 + Math.sin(clock * 7.3) * 0.03 + Math.sin(clock * 12.7) * 0.025;
      const lit = Math.min(power, 1.4) * beat;
      sprites.push([x, y, z, 0.155 * (1 + flare * 0.5), 3.4 * lit, 3.4 * lit, 3.4 * lit, 2]);
      sprites.push([x, y, z, 0.5, 0.95 * lit, 0.34 * lit, 0.11 * lit, 0]);
      sprites.push([x, y, z, 1.9 + flare, 0.12 * lit, 0.04 * lit, 0.013 * lit, 0]);
      trailClock += seconds;
      if (trailClock > 0.018) {
        trailClock = 0;
        trail.unshift([x, y, z]);
        trail.length = Math.min(trail.length, lite ? 14 : 22);
      }
      trail.forEach((point, i) => {
        const t = 1 - i / trail.length;
        const glow = t * t * Math.min(1, going / 4.5) * lit;
        if (glow > 0.02) sprites.push([...point, 0.05 + t * 0.12, 1.5 * glow, 0.42 * glow, 0.1 * glow, 0]);
      });
      if (mode !== "reveal" && Math.random() < seconds * (2.5 + going * 7)) spark(x, y, z, speed[0] * 0.25 + (Math.random() - 0.5) * 0.7, 0.35 + Math.random() * 0.8, speed[1] * 0.25 + (Math.random() - 0.5) * 0.7, 0.6 + Math.random() * 1.1);
    }
    // Sparks rise, cool from yellow to red, and go out.
    sparks = sparks.filter((item) => {
      item.age += seconds;
      item.vy -= seconds * 1.15;
      item.vx *= 1 - seconds * 1.3;
      item.vz *= 1 - seconds * 1.3;
      item.x += (item.vx + Math.sin(clock * 5 + item.life * 20) * 0.12) * seconds;
      item.y += item.vy * seconds;
      item.z += item.vz * seconds;
      const heat = 1 - item.age / item.life;
      if (heat <= 0 || item.y < 0.3) return false;
      sprites.push([item.x, item.y, item.z, 0.016 + heat * 0.012, 4.2 * heat, 2 * heat * heat, 0.7 * heat ** 3, 1]);
      return true;
    });
    // Dust hanging in the light
    dust.forEach((speck) => {
      speck.x += Math.sin(clock * 0.2 + speck.drift) * seconds * 0.06;
      speck.y += Math.cos(clock * 0.26 + speck.drift * 2) * seconds * 0.05;
      const px = focus[0] + ((((speck.x - focus[0]) % 16) + 24) % 16) - 8;
      const pz = focus[2] + ((((speck.z - focus[2]) % 16) + 24) % 16) - 8;
      const near = Math.hypot(px - x, speck.y + 0.6 - y, pz - z);
      const seen = Math.exp(-near * near * 0.34) * Math.min(power, 1) * 0.5;
      if (seen > 0.015) sprites.push([px, speck.y + 0.6, pz, speck.size, seen, seen * 0.62, seen * 0.34, 1]);
    });
    // Fireflies that know the way
    for (let i = motes.length - 1; i >= 0; i -= 1) {
      const mote = motes[i];
      mote.age += seconds;
      const dx = mote.to.x - mote.x;
      const dz = mote.to.z - mote.z;
      const away = Math.hypot(dx, dz);
      if (away < 0.7 || mote.age > 6 || mote.to.awake) {
        motes.splice(i, 1);
        continue;
      }
      const wander = Math.sin(mote.age * 3.1 + mote.turn) * 1.1;
      mote.x += ((dx / away) * 2.1 - (dz / away) * wander) * seconds;
      mote.z += ((dz / away) * 2.1 + (dx / away) * wander) * seconds;
      mote.y += (hoverAt(mote.x, mote.z) - 0.25 + Math.sin(mote.age * 4 + mote.turn) * 0.22 - mote.y) * ease(3, seconds);
      const glow = Math.min(1, mote.age * 2) * (0.6 + 0.4 * Math.sin(mote.age * 9 + mote.turn)) * smoothstep(0.6, 1.6, away);
      sprites.push([mote.x, mote.y, mote.z, 0.03, 3.4 * glow, 2.1 * glow, 0.9 * glow, 1], [mote.x, mote.y, mote.z, 0.24, 0.5 * glow, 0.26 * glow, 0.08 * glow, 0]);
    }
    const { arm, stage } = world.places;
    if (arm.isDrawing) {
      sprites.push([...arm.tip, 0.3, 1.5, 0.8, 0.3, 0]);
      if (Math.random() < seconds * 26) spark(...arm.tip, (Math.random() - 0.5) * 0.9, 0.3 + Math.random() * 0.6, (Math.random() - 0.5) * 0.9, 0.35 + Math.random() * 0.4);
    }
    if (stage.power > 0) sprites.push([...stage.lens, 0.55, 1.1 * stage.power, 0.85 * stage.power, 0.58 * stage.power, 0]);
    // Halos on the lamps
    world.lamps.forEach((lamp) => {
      const on = world.wake[lamp.group];
      if (on > 0.01) sprites.push([lamp.x, lamp.y, lamp.z, 0.27, 0.42 * on, 0.21 * on, 0.065 * on, 0]);
    });
    if (sprites.length > 500) sprites.length = 500;
  };

  // ---------- One frame
  const step = (seconds) => {
    clock += seconds;
    time += seconds;
    if (mode === "title") {
      // Barely visible: the model from far above, turning slowly in the dark.
      focus[0] = Math.sin(clock * 0.07) * 1.6;
      focus[1] = 0.6;
      focus[2] = 0.6 + Math.cos(clock * 0.09) * 0.8;
      distance = followDistance() * 1.7;
      pitch = 0.62;
      power = 0;
      fade = 0.35;
      world.update(seconds, clock, null);
    } else if (mode === "arriving" || mode === "drifting") {
      const catching = mode === "arriving" ? clamp((time - 0.35) / 1.5) : 1;
      // It catches, dips, then takes.
      const flame = catching < 1 ? softInOut(catching) * (0.75 + 0.25 * Math.sin(time * 31) * (1 - catching)) + Math.exp(-((time - 0.45) ** 2) * 90) * 0.8 : 1;
      power += (flame - power) * ease(18, seconds);
      fade = Math.max(0, fade - seconds * 2.4);
      if (mode === "arriving" && time > 5) {
        mode = "drifting";
        time = 0;
      }
      const isSteered = moveEmber(seconds);
      guide(seconds, isSteered);
      follow(seconds);
      world.update(seconds, clock, time > 1.2 || mode === "drifting" ? ember : null, events);
      sound.setApplause(world.places.stage.applause ?? 0);
      const last = PLACES.every((name) => world.places[name].awake) && Math.min(...PLACES.map((name) => world.places[name].time - Math.min(world.places[name].duration + 0.7, 6.4)));
      if (last !== false && last >= 0) beginReveal();
    } else if (mode === "reveal") {
      runReveal(seconds);
      power += (1.5 - power) * ease(1.2, seconds);
      world.update(seconds, clock, ember, events);
    }
    flare *= Math.exp(-seconds * 1.6);
    awake += (PLACES.filter((name) => world.places[name].awake).length / PLACES.length - awake) * ease(0.8, seconds);
    for (let i = 0; i < 2; i += 1) {
      if (pulses[i * 4 + 3] <= 0) continue;
      pulses[i * 4 + 2] += seconds * 5.2;
      pulses[i * 4 + 3] = Math.max(0, pulses[i * 4 + 3] - seconds * 0.42);
    }
  };

  const render = (seconds) => {
    // Once the world has faded there is nothing left to draw here.
    if (fade >= 1) {
      if (!isHidden) canvas.style.visibility = "hidden";
      isHidden = true;
    } else {
      if (isHidden) canvas.style.visibility = "";
      isHidden = false;
      gather(seconds);
      const { drone } = world.places;
      renderer.draw({
        eye: eyeAt(),
        target: focus,
        fov: FOV,
        ember,
        emberPower: power * 2.7 * (1 + flare * 0.6),
        clock,
        awake,
        pulses,
        scan: new Float32Array([drone.x, drone.z, drone.scan.radius, drone.scan.strength]),
        sprites,
        fade,
        tilt: mode === "reveal" ? 1 - 0.75 * softInOut(clamp(revealTime / 4)) : 1,
        exposure: mode === "title" ? 1.5 : 1,
      });
    }
    if (mode === "reveal" || mode === "settled") {
      if (constellation.progress.morph < 1 && constellation.progress.lights > 0) {
        camera = multiply(perspective(FOV, aspect(), 1, 200), lookAt(eyeAt(), focus));
        const at = Object.fromEntries(PLACES.map((name) => [name, toScreen(camera, ...world.places[name].anchor)]));
        at.spark = toScreen(camera, ...ember);
        constellation.anchor(at, lampSpots());
      }
      constellation.advance(seconds);
      constellation.draw();
      if (landed) onFrame();
    }
  };

  // ---------- The loop
  let frame = 0;
  let previous = 0;
  const tick = (now) => {
    const passed = Math.max(now - previous, 0) / 1000;
    previous = now;
    if (mode !== "settled") watchSpeed(passed);
    const seconds = Math.min(passed, 1 / 20);
    step(seconds);
    render(seconds);
    frame = window.requestAnimationFrame(tick);
  };
  const play = () => {
    window.cancelAnimationFrame(frame);
    previous = performance.now();
    frame = window.requestAnimationFrame(tick);
  };

  const stir = () => {
    idle = 0;
    isGuided = false;
  };

  return {
    play,
    pause: () => window.cancelAnimationFrame(frame),
    resize(w, h) {
      width = w;
      height = h;
      fit();
    },
    // The visitor's spark catches where they pressed "Enter".
    enter(px, py) {
      world.reset();
      sparks = [];
      trail = [];
      motes.length = 0;
      pulses.fill(0);
      constellation.reset();
      mode = "arriving";
      time = 0;
      idle = sinceWake = 0;
      isGuided = false;
      errand = null;
      attention = null;
      attentionTime = 9;
      power = 0;
      flare = 0;
      awake = 0;
      fade = 1;
      Object.assign(focus, [0, 1.1, 0.4]);
      distance = followDistance() * 0.52;
      pitch = 0.66;
      ember[1] = 1.5;
      const [x, z] = toGround(clamp(px, -0.6, 0.6), clamp(py, -0.5, 0.5));
      Object.assign(ember, [x, hoverAt(x, z), z]);
      Object.assign(speed, [0, 0]);
      Object.assign(target, [x, z]);
      pointer = null;
      play();
    },
    point(px, py) {
      if (pointer && Math.hypot(px - pointer[0], py - pointer[1]) < 0.004) return;
      pointer = [px, py];
      errand = null;
      stir();
    },
    // A lifted finger: the ember stays where it was sent.
    release() {
      pointer = null;
    },
    steer(x, z) {
      keys = [x, z];
      if (!x && !z) {
        Object.assign(target, [ember[0] + speed[0] * 0.3, ember[2] + speed[1] * 0.3]);
        pointer = null;
      } else {
        errand = null;
        stir();
      }
    },
    goTo(name) {
      const place = world.places[name];
      if (place.awake || mode === "reveal" || mode === "settled") return;
      errand = place;
      pointer = null;
      stir();
    },
    // Where a place is on screen, for keyboard focus
    whereIs(name) {
      const place = world.places[name];
      const view = multiply(perspective(FOV, aspect(), 1, 200), lookAt(eyeAt(), focus));
      return toScreen(view, ...place.anchor);
    },
    skip: beginReveal,
    // Straight to the last frame, for a shared or returning link
    settle() {
      constellation.anchor(
        Object.fromEntries([...PLACES, "spark"].map((name) => [name, [width / 2, height / 2]])),
        world.glints.map(() => [width / 2, height / 2]),
      );
      Object.assign(constellation.progress, { lights: 1, lines: 1, morph: 1 });
      mode = "settled";
      fade = 1;
      landed = true;
      play();
      onLand();
    },
    get mode() {
      return mode;
    },
  };
}
