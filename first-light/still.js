// The still version: the same world as two pictures, asleep and awake. Nothing moves except the
// ember under your hand; places light up with a fade. Used when the visitor prefers reduced
// motion, and when the browser has no WebGL.
import { SITES } from "./terrain.js";
import { PLACES } from "./world.js";
import { multiply, lookAt, perspective } from "./geometry.js";

// The camera both pictures were taken with
const FOV = 0.5;
const VIEW = { focus: [0, 0.4, 0.2], distance: 55.6, pitch: 1.16 };
const eye = [0, VIEW.focus[1] + Math.sin(VIEW.pitch) * VIEW.distance, VIEW.focus[2] + Math.cos(VIEW.pitch) * VIEW.distance];
const camera = multiply(perspective(FOV, 1, 1, 200), lookAt(eye, VIEW.focus));
const inPicture = (x, y, z) => {
  const w = camera[3] * x + camera[7] * y + camera[11] * z + camera[15];
  return [(camera[0] * x + camera[4] * y + camera[8] * z + camera[12]) / w * 0.5 + 0.5, 0.5 - (camera[1] * x + camera[5] * y + camera[9] * z + camera[13]) / w * 0.5];
};

export async function createStill(root, { constellation, sound, onWake, onReveal, onLand, onFrame, breathe }) {
  root.hidden = false;
  const world = document.createElement("div");
  world.className = "still-world";
  const picture = (file, className = "") => {
    const image = new Image();
    image.src = `/first-light/${file}`;
    image.alt = "";
    image.className = className;
    world.append(image);
    return image;
  };
  const images = [picture("asleep.webp")];
  const spots = Object.fromEntries(PLACES.map((name) => [name, inPicture(SITES[name].x, 1.1, SITES[name].z)]));
  const parts = Object.fromEntries(PLACES.map((name) => {
    const part = picture("awake.webp", "is-lit is-part");
    part.style.setProperty("--x", `${spots[name][0] * 100}%`);
    part.style.setProperty("--y", `${spots[name][1] * 100}%`);
    const glow = document.createElement("span");
    glow.className = "still-glow";
    glow.style.left = `${spots[name][0] * 100}%`;
    glow.style.top = `${spots[name][1] * 100}%`;
    world.append(glow);
    images.push(part);
    return [name, { part, glow, awake: false }];
  }));
  const all = picture("awake.webp", "is-lit");
  const ember = document.createElement("div");
  ember.className = "still-ember";
  root.append(world, ember);
  await Promise.all([...images, all].map((image) => image.decode().catch(() => {})));
  await breathe();

  let width = 1;
  let height = 1;
  let side = 1;
  let at = [0, 0];
  let mode = "title";
  let lastInput = 0;
  let lastWake = 0;
  let timers = [];
  const later = (task, delay) => timers.push(window.setTimeout(task, delay));
  const clear = () => {
    timers.forEach(window.clearTimeout);
    timers = [];
  };
  const onScreen = (name) => [width / 2 + (spots[name][0] - 0.5) * side, height / 2 + (spots[name][1] - 0.5) * side];
  const moveTo = (x, y) => {
    at = [x, y];
    ember.style.transform = `translate(${x}px, ${y}px)`;
  };

  const land = () => {
    mode = "settled";
    const anchors = Object.fromEntries(PLACES.map((name) => [name, onScreen(name)]));
    constellation.anchor({ ...anchors, spark: [width / 2, height / 2] }, []);
    Object.assign(constellation.progress, { lights: 1, lines: 1, morph: 1 });
    constellation.advance(1);
    constellation.draw();
    onLand();
    onFrame();
  };
  const reveal = () => {
    if (mode !== "drifting") return;
    mode = "reveal";
    clear();
    PLACES.forEach((name) => parts[name].glow.classList.add("is-off"));
    all.classList.add("is-on");
    sound.reveal(3);
    onReveal();
    later(land, 2900);
  };
  const wake = (name) => {
    const place = parts[name];
    if (place.awake || mode !== "drifting") return;
    place.awake = true;
    place.part.classList.add("is-on");
    place.glow.classList.add("is-off");
    lastWake = performance.now();
    sound.wake(name);
    onWake(name);
    if (PLACES.every((key) => parts[key].awake)) later(reveal, 4200);
  };
  const touch = () => PLACES.forEach((name) => {
    const [x, y] = onScreen(name);
    if (Math.hypot(x - at[0], y - at[1]) < Math.max(30, side * 0.055)) wake(name);
  });
  // Nobody gets stuck: after a while the nearest place glows, then wakes by itself.
  window.setInterval(() => {
    if (mode !== "drifting" || document.hidden) return;
    const asleep = PLACES.filter((name) => !parts[name].awake);
    if (!asleep.length) return;
    const quiet = Math.min(performance.now() - lastInput, performance.now() - lastWake) / 1000;
    const next = asleep.sort((a, b) => Math.hypot(onScreen(a)[0] - at[0], onScreen(a)[1] - at[1]) - Math.hypot(onScreen(b)[0] - at[0], onScreen(b)[1] - at[1]))[0];
    PLACES.forEach((name) => parts[name].glow.classList.toggle("is-calling", name === next && quiet > 4));
    if (quiet > 9 || (performance.now() - lastWake > 45000)) {
      moveTo(...onScreen(next));
      wake(next);
    }
  }, 500);

  return {
    play() {},
    pause() {},
    resize(w, h) {
      width = w;
      height = h;
      side = Math.max(Math.min(w, h), Math.min(w * 1.2, h * 0.8));
      world.style.width = world.style.height = `${side}px`;
      if (mode === "settled") {
        constellation.draw();
        onFrame();
      }
    },
    enter(px, py) {
      clear();
      mode = "drifting";
      constellation.reset();
      all.classList.remove("is-on");
      PLACES.forEach((name) => {
        parts[name].awake = false;
        parts[name].part.classList.remove("is-on");
        parts[name].glow.classList.remove("is-off", "is-calling");
      });
      lastInput = lastWake = performance.now();
      moveTo((px * 0.5 + 0.5) * width, (0.5 - py * 0.5) * height);
    },
    point(px, py) {
      if (mode !== "drifting") return;
      lastInput = performance.now();
      moveTo((px * 0.5 + 0.5) * width, (0.5 - py * 0.5) * height);
      touch();
    },
    release() {},
    steer(x, z) {
      if (mode !== "drifting" || (!x && !z)) return;
      lastInput = performance.now();
      moveTo(Math.min(width, Math.max(0, at[0] + x * side * 0.05)), Math.min(height, Math.max(0, at[1] + z * side * 0.05)));
      touch();
    },
    goTo(name) {
      lastInput = performance.now();
      moveTo(...onScreen(name));
      wake(name);
    },
    whereIs: onScreen,
    skip: reveal,
    settle: land,
    get mode() {
      return mode;
    },
  };
}
