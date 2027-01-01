// The Francosphere: language, chapters, and what the world does while the visitor scrolls.
// Every part of the page with a `data-key` has an entry in KEYS. Between two of them the world blends from one to the other.
import { GERMAN, RULERS } from "./copy.js";
import { EMBLEMS, EYE } from "./emblems.js";
import { createGate } from "./gate.js";
import { clamp, colour, mix, smooth } from "./gl.js";
import { createPlanet, NATIONS } from "./planet.js";
import { createScore } from "./score.js";
import { R } from "./terrain.js";
import { HOLY, PLAIN } from "./shaders.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const { body } = document;
const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const score = createScore({ onChange: () => renderSound() });

// ---------- Language: from the link, else whatever was chosen on the main site
const stored = () => {
  try {
    return window.sessionStorage.getItem("language");
  } catch {
    return null;
  }
};
let language = (new URLSearchParams(window.location.search).get("lang") ?? stored()) === "de" ? "de" : "en";
const tidy = (text) => text.replace(/\s+/g, " ").trim();
const say = (english) => (language === "de" ? GERMAN[tidy(english)] ?? english : english);
const words = []; // [write, English]
const spoken = new Map(); // elements whose text changes as things happen, and what they say in English
/** Gives an element a new text that also follows the language switch. */
const put = (element, english) => {
  spoken.set(element, english);
  element.textContent = say(english);
};
const translate = () => {
  document.documentElement.lang = language;
  words.forEach(([write, english]) => write(say(english)));
  spoken.forEach((english, element) => { element.textContent = say(english); });
  const button = $("#language");
  button.textContent = language === "en" ? "DE" : "EN";
  button.lang = language === "en" ? "de" : "en";
  button.setAttribute("aria-label", language === "en" ? "Zu Deutsch wechseln" : "Switch to English");
};
const collectWords = () => {
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const english = node.nodeValue;
    if (!tidy(english) || node.parentElement.closest("script, style, #language, [lang='en']:not(html)")) continue;
    const [before] = english.match(/^\s*/);
    const [after] = english.match(/\s*$/);
    words.push([(text) => { node.nodeValue = text === english ? english : before + text + after; }, english]);
  }
  [["[aria-label]:not(#language)", "aria-label"], ["img[alt]:not([alt=''])", "alt"], ["meta[name='description']", "content"]].forEach(([selector, name]) => $$(selector).forEach((element) => {
    words.push([(text) => element.setAttribute(name, text), element.getAttribute(name)]);
  }));
  words.push([(text) => { document.title = text; }, document.title]);
};

// ---------- The page's own lists
const nationButtons = {};
$$(".dossiers article").forEach((article) => {
  const id = article.dataset.nation;
  const name = $("h3", article).lastChild.nodeValue.trim();
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.setAttribute("aria-pressed", "false");
  nationButtons[id] = button;
  const item = document.createElement("li");
  item.append(button);
  $(".nation-list").append(item);
});
const rulerButtons = RULERS.map((ruler) => {
  const button = document.createElement("button");
  button.type = "button";
  button.style.setProperty("--wash", ruler.wash);
  button.style.setProperty("--ink", ruler.ink);
  button.setAttribute("aria-pressed", "false");
  button.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill-rule="evenodd" d="${EMBLEMS[ruler.id]}" /></svg><span></span>`;
  const item = document.createElement("li");
  item.append(button);
  $(".ruler-list").append(item);
  return button;
});
collectWords();

// ---------- What the world is going through
const CALM = colour("#25568a");
const WAR = colour("#a4361c");
const HOLY_AIR = colour("#7d5a22");
const NEUTRAL = colour("#8a93a3");
const TINT = { gobsil: "#9cc4ff", barakir: "#ff6a3c", zirilom: "#ef3a2b", kuldrikal: "#9b5cf0", lyelesya: "#35d6e8", nulia: "#f0b53a", cregbia: "#e8c25a", gewalt: "#ff9340", bilbiza: "#ff8a3a", lilaurthalo: "#ffc04a" };
const GOLD = colour("#ffb43a");
const between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

const CLEAR = {
  sky: 1, cloud: 1, stars: 1, lights: 1, dark: 0, anthem: 0, doubt: 0, holy: 0, heirs: 0, halo: 0, battle: 0, army: 0, crowd: 0, volley: 0,
  sunP: 0, sun: -1.3, names: 0.85, fire: 0, mist: 0, voice: 0, republic: 0, realm: 0, war: 0, faith: 0, fade: 1, yaw: 0, drift: 1,
};
const EAST = [2.75, -0.55];
/**
 * `at` is the place on the map in the middle of the picture. With `globe` the whole globe is fitted into the free part of
 * the screen (1 fills it); with `span` a piece of the map, so many units wide and high, is.
 */
const KEYS = {
  genesis: { at: [HOLY[0], HOLY[1] + 0.2], tilt: 0.62, span: [6.4, 4.4], box: [0, 0.16, 1, 1], tall: [0, 0.2, 1, 0.9] },
  world: { at: [0, -0.35], tilt: 0.5, globe: 1.0, box: [0, 0.27, 1, 1.4], tall: [-0.3, 0.25, 1.3, 0.93], names: 0, mix: "hymn" },
  nations: { at: [0, -0.2], tilt: 0.34, globe: 1.02, mix: "calm" },
  hymn: { at: [0.3, -0.4], tilt: 0.42, globe: 0.94, names: 0, faith: 0.5, holy: 0.35, mix: "hymn" },
  hymn1: { at: [0.5, -0.5], tilt: 0.5, globe: 1.1, names: 0, faith: 0.6, holy: 0.5, mix: "hymn" },
  hymn2: { at: [0.2, -0.4], tilt: 0.44, globe: 1.0, names: 0, faith: 0.2, holy: 0.25, sunP: 1, sun: 1.25, mix: "hymn" },
  hymn3: { at: HOLY, tilt: 0.86, span: [3.4, 2.6], names: 0.25, faith: 0.7, holy: 1, sun: 4.3, mist: 0.55, mix: "hymn" },
  hymn4: { at: [HOLY[0] + 0.1, HOLY[1] + 0.5], tilt: 0.66, span: [6.0, 4.4], names: 0, holy: 1, fire: 1, war: 0.55, sun: 4.3, mix: "burning" },
  hymn5: { at: HOLY, tilt: 1.02, span: [2.5, 2.1], names: 0, faith: 0.7, holy: 0.8, heirs: 1, sun: 4.3, mist: 0.4, mix: "hymn" },
  hymn6: { at: [0.4, -0.5], tilt: 0.55, globe: 0.62, names: 0, faith: 0.8, holy: 0.8, halo: 1, sun: 4.3, mix: "hymn" },
  hymn7: { at: [0.4, -0.5], tilt: 0.5, globe: 0.76, names: 0, faith: 0.8, holy: 0.8, halo: 0.86, anthem: 1, sun: 4.3, mix: "hymn" },
  story: { at: [1.6, -0.5], tilt: 0.6, span: [6.6, 5], names: 0.7, mix: "hush" },
  hunt: { at: EAST, tilt: 0.7, span: [4.2, 3.2], names: 0, doubt: 1, war: 0.3, mix: "fear" },
  voice: { at: [3.25, -0.5], tilt: 0.86, span: [2.5, 2], names: 0, doubt: 1, voice: 1, mix: "fear" },
  plain: { at: [PLAIN[0] - 0.05, PLAIN[1] + 0.02], tilt: 0.86, span: [1.28, 1.0], names: 0, doubt: 1, army: 1, battle: 0.06, cloud: 0.4, war: 0.2, mix: "war" },
  charge: { at: [PLAIN[0] - 0.1, PLAIN[1] + 0.02], tilt: 0.98, span: [1.05, 0.85], yaw: -0.22, names: 0, doubt: 1, army: 1, battle: 0.44, volley: 0.15, cloud: 0.4, war: 0.7, mix: "battle" },
  fall: { at: [PLAIN[0] + 0.08, PLAIN[1] + 0.05], tilt: 0.92, span: [1.5, 1.15], yaw: 0.12, names: 0, doubt: 1, army: 1, battle: 1, volley: 1, cloud: 0.4, war: 0.85, mix: "battle" },
  crowd: { at: [3.15, -0.5], tilt: 0.78, span: [2.5, 2.2], names: 0, doubt: 1, army: 0, battle: 1, crowd: 1, war: 0.15, mix: "hush" },
  republic: { at: [3.0, -0.5], tilt: 0.66, span: [3.3, 2.8], names: 0.9, crowd: 1, battle: 1, republic: 1, mist: 0.35, mix: "dawn" },
  game: { at: [0, -0.2], tilt: 0.4, globe: 1.05, realm: 1, war: 0.35, mix: "calm" },
  gate: { at: [0, -0.2], tilt: 0.4, globe: 1.05, realm: 1, mist: 0.92, war: 0.1, mix: "hush" },
  rulers: { at: [0, -0.2], tilt: 0.36, globe: 1.05, realm: 1, war: 0.5, mix: "war" },
  weapon: { at: [2.7, 0.15], tilt: 0.72, span: [5.2, 4.2], realm: 1, war: 0.6, mix: "fear" },
  ending: { at: [0, -0.35], tilt: 0.5, globe: 0.78, box: [0, 0.05, 1, 0.6], tall: [0, 0.06, 1, 0.33], names: 0, sunP: 1, sun: -0.42, mix: "dawn" },
};
const NUMBERS = [...Object.keys(CLEAR), "x", "z", "tilt", "sink", "zoom", "sx", "sy"];

let planet = null;
let selected = null;
let shots = {};
const fit = (key) => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isTall = width < 820 || width / height < 0.95;
  const [x0, y0, x1, y1] = (isTall ? key.tall : key.box) ?? (isTall ? [0, 0.09, 1, 0.53] : [0.37, 0.07, 1, 0.97]);
  const w = x1 - x0;
  const h = y1 - y0;
  let dist;
  if (key.globe) {
    const reach = (key.globe * Math.min(w * width, h * height)) / height; // radius, in halves of the screen's height
    const slope = reach * planet.fov;
    dist = R * Math.sqrt(1 + 1 / (slope * slope));
  } else {
    dist = Math.max(key.span[0] / (2 * planet.fov * (width / height) * w), key.span[1] / (2 * planet.fov * h));
  }
  const { at: [x, z], tilt, globe } = key;
  return { ...CLEAR, ...Object.fromEntries(Object.keys(CLEAR).filter((name) => name in key).map((name) => [name, key[name]])), x, z, tilt, sink: globe ? 1 : 0, zoom: Math.log(dist), sx: x0 + x1 - 1, sy: 1 - y0 - y1 };
};
const nationKey = (id) => {
  const points = planet.byId[id].polys.flat();
  const reach = [0, 1].map((i) => points.map((p) => p[i])).map((v) => [Math.min(...v), Math.max(...v)]);
  const [w, h] = reach.map(([a, b]) => b - a);
  return { at: reach.map(([a, b]) => (a + b) / 2), tilt: 0.62, span: [Math.max(1.9, w * 1.45), Math.max(1.5, h * 1.35)], mist: 0.5, holy: id === "lilaurthalo" ? 1 : 0, mix: "calm" };
};

let stops = [];
const measure = () => {
  const half = window.innerHeight / 2;
  stops = $$("[data-key]").map((element) => {
    const { top, height } = element.getBoundingClientRect();
    const start = top + window.scrollY;
    const hold = Math.min(height / 2, half);
    return { name: element.dataset.key, from: start + hold, to: start + height - hold };
  });
};
/** What the world should be at this point of the page. */
const wanted = () => {
  const middle = window.scrollY + window.innerHeight / 2;
  let i = stops.findIndex((stop) => middle < stop.from) - 1;
  if (i === -2) i = stops.length - 1;
  if (i < 0) return { shot: shots[stops[0].name], name: stops[0].name };
  const next = stops[i + 1];
  if (middle <= stops[i].to || !next) return { shot: shots[stops[i].name], name: stops[i].name };
  const along = (middle - stops[i].to) / (next.from - stops[i].to);
  const name = along < 0.5 ? stops[i].name : next.name;
  if (isCalm) return { shot: shots[name], name };
  const k = smooth(0.06, 0.94, along);
  const a = shots[stops[i].name];
  const b = shots[next.name];
  return { shot: Object.fromEntries(NUMBERS.map((n) => [n, mix(a[n], b[n], k)])), name };
};

// ---------- The state of every nation
const nations = Object.fromEntries(NATIONS.map((id) => [id, { was: colour(TINT[id]), is: colour(TINT[id]), focus: 0, hot: 0, lift: 0, mist: 0, held: 0, fire: 0, scorch: 0, name: 1, ruin: 0 }]));
// At first every ruler has only a home; the rest of the map is nobody's.
const owners = Object.fromEntries(NATIONS.map((id) => [id, colour(RULERS.find((ruler) => ruler.home === id)?.wash ?? "#6d7787")]));
const previous = { ...owners };
let hovered = null;
const treasure = { at: [0, 0], z: 0, finds: 0 };
const world = { wipe: 99, from: [0, 0], shock: [0, 0, 0, 0], eye: { at: [0, 0], open: 0, turn: 0, tint: [1.5, 0.16, 0.07] }, dark: 0, fade: 1 };
const moving = new Set();
/** Runs `step` with 0 to 1 over so many seconds. Without motion, or without a world to move, it goes straight to the end. */
const play = (seconds, step) => new Promise((done) => {
  if (isCalm || !planet) {
    step(1);
    done();
    return;
  }
  moving.add({ t: 0, seconds, step, done });
});
const ease = (t) => 1 - (1 - t) ** 3;

// ---------- The first seconds: the hymn makes the world
const isDeepLink = window.location.hash.length > 1;
let genesis = isCalm || isDeepLink ? null : { t: 0, rate: 1 };
const VERSE = [0.1, 3.0, 4.9, 7.3];
const END = 9.9;
const createWorld = (view, dt) => {
  genesis.t += dt * genesis.rate;
  const { t } = genesis;
  $$(".verse span").forEach((line, i) => line.classList.toggle("is-sung", t > VERSE[i]));
  view.birth = smooth(-0.6, 5.2, t) * 0.98 + smooth(4, 6, t) * 0.02;
  view.sky *= smooth(2.6, 4.8, t);
  view.cloud *= smooth(3.2, 5.6, t);
  view.stars *= smooth(4.4, 6.6, t);
  view.lights *= smooth(7.0, 9.9, t);
  view.sun = mix(-0.9, 4.0, smooth(4.7, 8.1, t));
  view.sunP = smooth(4.7, 5.2, t) * (1 - smooth(7.7, 8.1, t));
  const near = 1 - smooth(1.4, 8.8, t);
  ["x", "z", "tilt", "sink", "zoom", "sx", "sy"].forEach((n) => { view[n] = mix(view[n], shots.genesis[n], near); });
  if (t > END) {
    genesis = null;
    body.dataset.scene = "open";
  }
};
let isWaiting = false; // at the entrance, before anything has begun
const hurry = () => {
  if (genesis && !isWaiting) genesis.rate = 6;
};
["wheel", "touchmove", "keydown", "pointerdown"].forEach((type) => window.addEventListener(type, hurry, { passive: true }));

// ---------- Every frame
const now = {};
let last = 0;
let time = 0;
let isDirty = true;
let chapter = "";
const spin = { x: 0, z: 0, vx: 0, vz: 0 };
let drag = null;
let slow = 0;
let frames = 0;

const paint = (dt) => {
  const { shot, name } = wanted();
  if (name !== chapter) {
    chapter = name;
    score.to(KEYS[name].mix ?? "calm");
    const section = $(`[data-key="${name}"]`).closest("section");
    $$(".chapters a").forEach((link) => {
      const isHere = link.hash === `#${section.id}`;
      if (isHere) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    if (section.id === "game") score.prepare();
    if (name !== "nations" && hovered) hovered = null;
    body.classList.toggle("can-turn", ["world", "nations", "game", "gate", "rulers", "ending"].includes(name));
  }
  const k = isCalm || now.x === undefined ? 1 : 1 - Math.exp(-dt * 4.2);
  NUMBERS.forEach((n) => { now[n] = now[n] === undefined ? shot[n] : mix(now[n], shot[n], k); });
  moving.forEach((move) => {
    move.t += dt;
    const at = clamp(move.t / move.seconds);
    move.step(at);
    if (at === 1) {
      moving.delete(move);
      move.done();
    }
  });
  if (!drag) {
    spin.vx *= Math.exp(-dt * 2.6);
    spin.vz *= Math.exp(-dt * 2.6);
    spin.x += spin.vx * dt;
    spin.z += spin.vz * dt;
    const home = body.classList.contains("can-turn") && !(name === "nations" && selected) ? 0.12 : 3;
    spin.x *= Math.exp(-dt * home);
    spin.z *= Math.exp(-dt * home);
  }

  const view = { ...now, birth: 1, nations, from: world.from, wipe: world.wipe, shock: world.shock, eye: world.eye };
  if (genesis) createWorld(view, isWaiting ? 0 : dt);
  view.dark = Math.max(now.dark, world.dark);
  view.fade = now.fade * world.fade;
  view.x += spin.x + Math.sin(time * 0.07) * 0.22 * now.sink;
  view.z += spin.z;
  view.dist = Math.exp(view.zoom);
  view.air = between(between(CALM, WAR, now.war), HOLY_AIR, now.faith * (1 - now.war));
  if (now.voice > 0.02) view.glint = [...planet.byId.bilbiza.home, now.voice];
  else {
    treasure.z = mix(treasure.z, selected === "cregbia" && name === "nations" ? 1 : 0, isCalm ? 1 : 1 - Math.exp(-dt * 2));
    view.glint = [...treasure.at, treasure.z];
  }

  NATIONS.forEach((id) => {
    const n = nations[id];
    const isChosen = name === "nations" && selected === id;
    const quick = isCalm ? 1 : 1 - Math.exp(-dt * 6);
    const isFree = id === "bilbiza" ? now.republic : 0;
    n.focus = mix(n.focus, isChosen ? 1 : 0, quick);
    n.hot = mix(n.hot, hovered === id && !isChosen ? 1 : 0, quick);
    const lit = Math.max(n.focus, isFree);
    n.lift = lit * 0.075 + n.hot * 0.02;
    const isSpared = lit > 0.3 || (id === "lilaurthalo" && now.holy > 0.6) || (name === "gate" && (gate.isClear(id) || hovered === id));
    n.mist = mix(n.mist, isSpared ? 0 : now.mist, quick);
    n.fire = id === "lilaurthalo" ? 0 : now.fire;
    n.scorch = Math.max(n.ruin, id === "barakir" ? 0.09 * (1 - now.realm) * now.sink : 0);
    n.held = Math.max(now.realm, lit * 0.5, n.hot * 0.4);
    n.name = Math.max(1 - now.republic * 0.6, lit);
    const isAtWar = now.realm > 0.02;
    n.is = isAtWar && id !== "lilaurthalo" ? between(colours[id], owners[id], now.realm) : colours[id];
    n.was = isAtWar && id !== "lilaurthalo" ? previous[id] : colours[id];
    if (!isAtWar && n.hot > n.focus && lit < 0.1) n.is = n.was = NEUTRAL;
  });
  nations.bilbiza.focus = Math.max(nations.bilbiza.focus, now.republic);
  if (now.realm > 0.5) nations.lilaurthalo.held = 0.75;
  planet.draw(view, isCalm ? 40 : time);
};
const colours = Object.fromEntries(NATIONS.map((id) => [id, id === "lilaurthalo" ? GOLD : colour(TINT[id])]));

const frame = (ms) => {
  window.requestAnimationFrame(frame);
  const gap = (ms - last) / 1000;
  last = ms;
  if (document.hidden || !planet) return;
  if (isCalm && !isDirty) return;
  isDirty = false;
  const dt = Math.min(0.05, gap);
  time += dt;
  paint(dt);
  // Too slow for this device? Draw fewer pixels.
  if (gap < 0.25) {
    slow += gap;
    frames += 1;
  }
  if (frames === 50) {
    if (slow / frames > 1 / 38) planet.relax();
    slow = 0;
    frames = 0;
  }
};

const layout = () => {
  if (!planet) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const most = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((width < 820 ? 1.5e6 : 3.2e6) / (width * height)));
  planet.resize(Math.round(width * most), Math.round(height * most));
  shots = Object.fromEntries(Object.entries(KEYS).map(([name, key]) => [name, fit(key)]));
  if (selected) shots.nations = fit(nationKey(selected));
  measure();
  isDirty = true;
};
let lastWidth = window.innerWidth;
let lastHeight = window.innerHeight;
new ResizeObserver(() => {
  // A phone's address bar sliding away is not a new layout.
  const isBar = window.innerWidth === lastWidth && window.innerWidth < 820 && Math.abs(window.innerHeight - lastHeight) < 120;
  if (isBar) {
    measure();
    return;
  }
  lastWidth = window.innerWidth;
  lastHeight = window.innerHeight;
  layout();
}).observe(body);
window.addEventListener("scroll", () => { isDirty = true; }, { passive: true });

// ---------- The ten nations
const hideTreasure = () => {
  const { polys, home } = planet.byId.cregbia;
  const xs = polys.flat().map((p) => p[0]);
  const zs = polys.flat().map((p) => p[1]);
  for (let i = 0; i < 60; i += 1) {
    const at = [mix(Math.min(...xs), Math.max(...xs), Math.random()), mix(Math.min(...zs), Math.max(...zs), Math.random())];
    const isFar = Math.hypot(at[0] - treasure.at[0], at[1] - treasure.at[1]) > 0.5;
    if (isFar && planet.nationAt(at) === "cregbia") {
      treasure.at = at;
      return;
    }
  }
  treasure.at = home;
};
const choose = (id) => {
  selected = selected === id ? null : id;
  Object.entries(nationButtons).forEach(([name, button]) => button.setAttribute("aria-pressed", String(name === selected)));
  $$(".dossiers article").forEach((article) => article.classList.toggle("is-open", article.dataset.nation === selected));
  $(".nations").classList.toggle("has-choice", Boolean(selected));
  if (!planet) return;
  if (selected === "cregbia") {
    treasure.finds = 0;
    treasure.z = 0;
    put($(".hunt"), "You can try too: it is glowing on the map.");
    hideTreasure();
  }
  shots.nations = fit(selected ? nationKey(selected) : KEYS.nations);
  isDirty = true;
};
Object.entries(nationButtons).forEach(([id, button]) => {
  button.addEventListener("click", () => choose(id));
  button.addEventListener("pointerenter", () => { hovered = id; isDirty = true; });
  button.addEventListener("pointerleave", () => { hovered = null; isDirty = true; });
});

// ---------- Touching the globe
const isOnGlobe = (event) => planet && !event.target.closest("a, button, figure, .bar, iframe");
const placeUnder = (event) => planet.placeAt((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
const grab = (at, reach = 0.17) => {
  if (treasure.z < 0.4 || !at || Math.hypot(at[0] - treasure.at[0], at[1] - treasure.at[1]) > reach) return false;
  treasure.z = 0; // and it is somewhere else again
  treasure.finds += 1;
  hideTreasure();
  put($(".hunt"), treasure.finds > 2 ? "No one has ever found it." : "It was there a moment ago.");
  return true;
};
window.addEventListener("pointerdown", (event) => {
  if (!isOnGlobe(event) || event.button) return;
  drag = { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, id: event.pointerId, at: performance.now() };
});
window.addEventListener("pointermove", (event) => {
  if (drag && drag.id === event.pointerId && body.classList.contains("can-turn") && !(chapter === "nations" && selected)) {
    const reach = (Math.exp(now.zoom) * planet.fov * 2) / window.innerHeight * 0.62;
    const dx = -(event.clientX - drag.x) * reach;
    const dz = event.pointerType === "mouse" ? -(event.clientY - drag.y) * reach : 0;
    const dt = Math.max(0.008, (performance.now() - drag.at) / 1000);
    spin.x = clamp(spin.x + dx, -9, 9);
    spin.z = clamp(spin.z + dz, -4, 4);
    spin.vx = mix(spin.vx, dx / dt, 0.4);
    spin.vz = mix(spin.vz, dz / dt, 0.4);
    Object.assign(drag, { x: event.clientX, y: event.clientY, at: performance.now() });
    body.classList.add("is-turning");
    isDirty = true;
  } else if (!drag && event.pointerType === "mouse" && chapter === "nations" && planet) {
    const at = isOnGlobe(event) ? placeUnder(event) : null;
    if (event.target.closest(".nation-list")) return;
    if (selected === "cregbia") grab(at);
    const id = planet.nationAt(at);
    if (id !== hovered) isDirty = true;
    hovered = id;
    body.classList.toggle("can-choose", Boolean(id));
  }
});
const letGo = (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  const isPress = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 7;
  drag = null;
  body.classList.remove("is-turning");
  if (event.type !== "pointerup" || !isPress || chapter !== "nations" || !isOnGlobe(event)) return;
  const at = placeUnder(event);
  if (selected === "cregbia" && grab(at, event.pointerType === "mouse" ? 0.17 : 0.32)) return;
  const id = planet.nationAt(at);
  if (id && id !== selected) choose(id);
  else if (!id && selected && !event.target.closest(".column")) choose(selected);
};
window.addEventListener("pointerup", letGo);
window.addEventListener("pointercancel", letGo);

// ---------- The documentary and the trailer. Only one of them plays at a time.
let stopFilm = () => {};
const startFilm = (figure) => {
  const frame = $(".film-frame", figure);
  const poster = $("button", frame);
  if (!poster) return;
  stopFilm();
  const film = document.createElement("iframe");
  film.src = `https://www.youtube-nocookie.com/embed/${figure.dataset.video}?autoplay=1&rel=0&hl=${language}`;
  film.title = figure.dataset.title;
  film.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  film.allowFullscreen = true;
  frame.replaceChildren(film);
  film.focus({ preventScroll: true });
  stopFilm = () => frame.replaceChildren(poster);
  score.turn(false);
};
$$(".film").forEach((figure) => $("button", figure).addEventListener("click", () => startFilm(figure)));
$("#watch").addEventListener("click", () => startFilm($("#trailer")));

// ---------- The gate to the game
const gate = createGate({
  root: $("#gate"),
  isCalm,
  put,
  onPoint(nation) {
    hovered = nation;
    isDirty = true;
  },
  onBreak(nation, isLast) {
    isDirty = true;
    if (!isLast || !planet) return;
    score.play("march", 0.8);
    play(3.4, (t) => { world.shock = [...planet.byId[nation].home, ease(t) * 9, t === 1 ? 0 : (1 - t) ** 1.5]; });
  },
  onOpen() {
    KEYS.gate.mix = "dawn";
    if (chapter === "gate") score.to("dawn");
    measure();
  },
});

// ---------- The rulers
let campaign = 0;
let ruling = null;
const card = $(".rulers .ruler-card");
const renderRulers = () => {
  RULERS.forEach((ruler, i) => { $("span", rulerButtons[i]).textContent = ruler[language][0]; });
  if (!ruling) return;
  const [name, about, war, crowned] = ruling.ruler[language];
  card.hidden = false;
  card.style.setProperty("--ink", ruling.ruler.ink);
  $("blockquote", card).textContent = ruling.isCrowned ? crowned : war;
  $("p", card).replaceChildren(Object.assign(document.createElement("b"), { textContent: name }), ` ${about}`);
};
const conquer = async (ruler) => {
  campaign += 1;
  const mine = campaign;
  ruling = { ruler, isCrowned: false };
  rulerButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(RULERS[i] === ruler)));
  renderRulers();
  const wash = colour(ruler.wash);
  NATIONS.forEach((id) => {
    previous[id] = owners[id];
    owners[id] = wash;
  });
  if (planet) world.from = planet.byId[ruler.home].home;
  score.play("march", 0.8);
  isDirty = true;
  await play(5.2, (t) => { if (mine === campaign) world.wipe = t === 1 ? 99 : 0.15 + 11 * t * t * (1.7 - 0.7 * t); });
  if (mine !== campaign) return;
  ruling.isCrowned = true;
  renderRulers();
};
rulerButtons.forEach((button, i) => button.addEventListener("click", () => conquer(RULERS[i])));

// ---------- The Forbidden Weapon
const roll = $(".roll button");
const pips = $$(".dice i");
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const show = (die, n) => {
  die.replaceChildren(...PIPS[n - 1].map((at) => {
    const pip = document.createElement("b");
    pip.style.gridArea = `${Math.floor(at / 3) + 1} / ${(at % 3) + 1}`;
    return pip;
  }));
};
const any = () => 1 + Math.floor(Math.random() * 6);
pips.forEach((die, i) => show(die, [4, 5][i]));
roll.addEventListener("click", async () => {
  if (roll.getAttribute("aria-disabled") === "true") return;
  roll.setAttribute("aria-disabled", "true");
  put($(".verdict"), "");
  const fell = [any(), any()];
  const isOk = fell[0] + fell[1] >= 9;
  score.play("dice");
  $(".dice").classList.add("is-rolling");
  let shown = -1;
  await play(1.1, (t) => {
    const tick = Math.floor(t * 12);
    if (tick !== shown) pips.forEach((die, i) => show(die, t === 1 ? fell[i] : any()));
    shown = tick;
  });
  $(".dice").classList.remove("is-rolling");
  const target = planet?.byId.barakir.home ?? [0, 0];
  const { eye } = world;
  eye.at = target;
  eye.tint = [1.5, 0.16, 0.07];
  score.play("eye");
  if (!isCalm) {
    await play(1.9, (t) => {
      eye.open = ease(t);
      eye.turn = (1 - ease(t)) * 2.4;
      world.dark = smooth(0, 0.35, t) * 0.92;
    });
  }
  const verdict = isOk ? "It obeys. The war is yours, and so is what is left of Barakir." : "It does not obey. You are out of the game, and your enemy inherits everything.";
  if (isOk) {
    score.play("blast");
    play(0.35, (t) => { nations.barakir.ruin = t; });
    play(0.5, (t) => { world.dark = 0.92 * (1 - t); });
    play(1.1, (t) => { eye.open = isCalm ? 0 : (1 - t) ** 2; });
    put($(".verdict"), verdict);
    await play(3.4, (t) => { world.shock = [...target, ease(t) * 9, t === 1 ? 0 : (1 - t) ** 1.5]; });
    await play(5, () => {});
    await play(3, (t) => { nations.barakir.ruin = isCalm ? 0 : 1 - t; });
  } else {
    score.play("lose");
    put($(".verdict"), verdict);
    await play(0.9, (t) => {
      world.dark = 0.92 + 0.08 * t;
      world.fade = 1 - 0.72 * t;
      eye.open = 1 + t * 0.6;
    });
    await play(2.4, () => {});
    await play(1.8, (t) => {
      eye.open = Math.max(0, 1.6 * (1 - t * 1.6));
      world.dark = 1 - t;
      world.fade = 0.28 + 0.72 * t;
    });
    if (isCalm) Object.assign(world, { dark: 0, fade: 1 });
  }
  eye.open = 0;
  put(roll, "Roll again");
  roll.removeAttribute("aria-disabled");
  isDirty = true;
});

// ---------- The bar
// The score is on unless the visitor turned it off, on this visit or an earlier one, or asked the browser to save data.
const SILENCE = "francosphere-sound";
const wantsSound = () => {
  try {
    if (window.localStorage.getItem(SILENCE) === "off") return false;
  } catch { /* private browsing: nothing is remembered */ }
  return !navigator.connection?.saveData;
};
/** The visitor's own choice, which the page remembers. */
const wishSound = (next) => {
  score.turn(next);
  try {
    if (next) window.localStorage.removeItem(SILENCE);
    else window.localStorage.setItem(SILENCE, "off");
  } catch { /* private browsing */ }
};
const soundButtons = [$(".sound"), $(".sound-start")];
function renderSound() {
  const { isHeard } = score;
  soundButtons[0].setAttribute("aria-pressed", String(isHeard));
  put(soundButtons[1], isHeard ? "Stop the choir" : "Hear the choir");
  soundButtons[1].classList.toggle("button-plain", isHeard);
  $(".explore").classList.toggle("button-plain", !isHeard);
}
soundButtons.forEach((button) => {
  button.hidden = false;
  button.addEventListener("click", () => wishSound(!score.isHeard));
});
// A press on the sound buttons or on the film decides about the sound itself.
["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((type) => window.addEventListener(type, (event) => {
  if (!event.target.closest?.(".sound, .sound-start, .film, #watch, .entry")) score.wake();
}, { passive: true }));
const setLanguage = (next) => {
  language = next;
  try {
    window.sessionStorage.setItem("language", language);
  } catch { /* private browsing: the choice simply is not kept */ }
  const url = new URL(window.location.href);
  if (language === "de") url.searchParams.set("lang", "de");
  else url.searchParams.delete("lang");
  window.history.replaceState(null, "", url);
  translate();
  renderRulers();
  gate.speak(language);
  measure();
};
$("#language").addEventListener("click", () => setLanguage(language === "en" ? "de" : "en"));

const menu = $(".menu");
const openMenu = (isOpen) => {
  menu.setAttribute("aria-expanded", String(isOpen));
  $(".chapters").classList.toggle("is-open", isOpen);
};
menu.addEventListener("click", () => openMenu(menu.getAttribute("aria-expanded") !== "true"));
$(".chapters").addEventListener("click", () => openMenu(false));
document.addEventListener("click", (event) => {
  if (!event.target.closest(".bar")) openMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (menu.getAttribute("aria-expanded") === "true") {
    openMenu(false);
    menu.focus();
  } else if (selected && chapter === "nations") choose(selected);
});

// Leaving. If the visitor came from the site, go back to exactly where they were.
$("#back").addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  try {
    const from = new URL(document.referrer);
    if (from.origin !== window.location.origin || from.pathname.startsWith("/francosphere") || window.location.hash || window.history.length < 2) return;
    event.preventDefault();
    window.history.back();
  } catch { /* opened directly: the link simply leads home */ }
});

// ---------- The entrance
// The choir sings from the first moment. A visitor who comes from the site has pressed a link, and the browser lets it play.
// Opened directly, browsers keep a page silent until it is pressed, so then the world waits at an entrance for that press.
const entry = $(".entry");
const outside = [$(".skip-link"), $(".bar"), $("main")];
const enter = (isSung) => {
  if (!isWaiting) return;
  isWaiting = false;
  wishSound(isSung);
  document.documentElement.classList.remove("is-waiting");
  outside.forEach((element) => { element.inert = false; });
  entry.classList.add("is-over");
  window.setTimeout(() => { entry.hidden = true; }, isCalm ? 0 : 900);
};
entry.addEventListener("click", (event) => enter(!event.target.closest(".entry-silent")));
entry.addEventListener("keydown", (event) => {
  if (event.target !== entry || (event.key !== "Enter" && event.key !== " ")) return;
  event.stopPropagation(); // any other key press hurries the creation along
  event.preventDefault();
  enter(true);
});
const arrive = async () => {
  if (!wantsSound()) return;
  isWaiting = true;
  score.turn(true);
  if (await score.isAllowed()) {
    isWaiting = false;
    return;
  }
  document.documentElement.classList.add("is-waiting");
  outside.forEach((element) => { element.inert = true; });
  entry.hidden = false;
  entry.focus({ preventScroll: true });
};

score.rest(document.hidden);
arrive().catch((error) => { // no sound on this device: the world does not wait for it
  console.warn(error);
  isWaiting = false;
});
document.addEventListener("visibilitychange", () => score.rest(document.hidden));
window.addEventListener("pagehide", () => score.rest(true));
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  score.rest(false);
  const chosen = stored();
  if (chosen && chosen !== language) setLanguage(chosen);
});

// Lines of text come up as they are reached.
const reader = new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle("is-read", entry.isIntersecting)), { rootMargin: "-22% 0px -22% 0px" });
$$(".stanzas p, .step, .hymn header, .story header").forEach((element) => reader.observe(element));

// ---------- Loading
translate();
renderRulers();
gate.speak(language);
const open = () => {
  if (!genesis) body.dataset.scene = "open";
  else body.dataset.scene = "genesis";
};
const still = (error) => {
  console.warn(error);
  planet = null;
  genesis = null;
  moving.forEach((move) => { // nothing may wait for a world that is gone
    move.step(1);
    move.done();
  });
  moving.clear();
  body.classList.add("is-still");
  body.dataset.scene = "open";
};
createPlanet($(".globe"), { lite: window.innerWidth < 820 || (navigator.deviceMemory ?? 8) <= 4, eyePath: EYE, onLost: () => still("The graphics card gave up") })
  .then((made) => {
    planet = made;
    if (window.scrollY > window.innerHeight * 0.4) genesis = null;
    layout();
    open();
    last = performance.now();
    window.requestAnimationFrame(frame);
  })
  .catch(still);
document.fonts?.ready.then(measure);
