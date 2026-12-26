// First Light: loading, language, the buttons, and handing over between the scenes.
// The experience itself is journey.js (3D) or still.js (reduced motion, or no WebGL).
import { createConstellation } from "./constellation.js";
import { COPY, LINKS } from "./copy.js";
import { createSound } from "./sound.js";

const $ = (selector) => document.querySelector(selector);
const { body } = document;
const names = Object.keys(LINKS);
const prefersMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINALE = "#awake";

// ---------- Language: from the link, else whatever was chosen on the main site
const stored = () => {
  try {
    return window.sessionStorage.getItem("language");
  } catch {
    return null;
  }
};
let language = (new URLSearchParams(window.location.search).get("lang") ?? stored()) === "de" ? "de" : "en";
const copy = () => COPY[language];

const placeButtons = {};
const lights = {};
names.forEach((name, i) => {
  const button = document.createElement("button");
  button.type = "button";
  placeButtons[name] = button;
  $(".places").append(button);
  const light = document.createElement("a");
  light.href = `/#${LINKS[name]}`;
  light.style.setProperty("--i", i);
  light.append(document.createElement("b"), document.createElement("span"));
  lights[name] = light;
  $(".lights").append(light);
});

const sound = createSound();
const renderSoundButton = () => {
  $("#sound").textContent = sound.isMuted ? copy().unmute : copy().mute;
};
const applyLanguage = () => {
  document.documentElement.lang = language;
  document.title = copy().documentTitle;
  document.querySelectorAll("[data-copy]").forEach((element) => { element.textContent = copy()[element.dataset.copy]; });
  $("#language").setAttribute("aria-label", copy().languageLabel);
  $(".horizon").setAttribute("aria-label", copy().loading);
  $(".places").setAttribute("aria-label", copy().placesLabel);
  $(".lights").setAttribute("aria-label", copy().starsLabel);
  $("meta[name='description']").content = copy().description;
  document.querySelectorAll("#headline span").forEach((line, i) => { line.textContent = copy().headline[i]; });
  names.forEach((name) => {
    const words = copy().places[name];
    placeButtons[name].textContent = words.wake;
    lights[name].children[0].textContent = words.name;
    lights[name].children[1].textContent = words.more;
  });
  renderSoundButton();
};
applyLanguage();

const setLanguage = (next) => {
  language = next;
  try {
    window.sessionStorage.setItem("language", language);
  } catch { /* private browsing: the choice simply is not kept */ }
  const url = new URL(window.location.href);
  if (language === "de") url.searchParams.set("lang", "de");
  else url.searchParams.delete("lang");
  window.history.replaceState(null, "", url);
  applyLanguage();
  layout();
};
$("#language").addEventListener("click", () => setLanguage(language === "en" ? "de" : "en"));

// ---------- Leaving. If the visitor came from the site, go back to exactly where they were.
const cameFromSite = () => {
  try {
    const from = new URL(document.referrer);
    return from.origin === window.location.origin && !from.pathname.startsWith("/first-light") && window.history.length > 1;
  } catch {
    return false;
  }
};
const leave = (event) => {
  if (event?.metaKey || event?.ctrlKey || event?.shiftKey) return;
  if (cameFromSite()) {
    event?.preventDefault();
    window.history.back();
  } else if (!event) window.location.assign("/");
};
$("#back").addEventListener("click", leave);
$("#home").addEventListener("click", leave);

// ---------- Scenes
let constellation;
let experience;
let captionTimer = 0;
const setScene = (scene) => {
  body.dataset.scene = scene;
  $("#skip").hidden = scene !== "journey";
  $("#language").hidden = scene === "journey" || scene === "reveal";
  $(".places").inert = scene !== "journey";
  $(".reveal").inert = scene !== "revealed";
};
const setFinale = (isOver) => {
  const url = new URL(window.location.href);
  url.hash = isOver ? FINALE : "";
  window.history.replaceState(null, "", isOver ? url : url.href.replace(/#$/, ""));
};
const caption = (name) => {
  window.clearTimeout(captionTimer);
  $(".caption").querySelectorAll("p").forEach((line) => {
    line.classList.remove("is-shown");
    window.setTimeout(() => line.remove(), 900);
  });
  if (!name) return;
  const words = copy().places[name];
  const line = document.createElement("p");
  const title = document.createElement("b");
  const more = document.createElement("span");
  title.textContent = words.name;
  more.textContent = words.line;
  line.append(title, more);
  $(".caption").append(line);
  line.getBoundingClientRect();
  line.classList.add("is-shown");
  captionTimer = window.setTimeout(() => caption(null), 5600);
};

const events = {
  onWake(name) {
    placeButtons[name].setAttribute("aria-disabled", "true");
    placeButtons[name].textContent = `${copy().places[name].name} ${copy().awake}`;
    caption(name);
  },
  onReveal() {
    caption(null);
    setScene("reveal");
  },
  onLand() {
    const wasInside = body.dataset.scene === "reveal";
    setScene("revealed");
    setFinale(true);
    // Anyone using a keyboard or a screen reader continues from the headline.
    if (wasInside && (document.activeElement === body || !document.activeElement)) $("#headline").focus({ preventScroll: true });
  },
  // Keep the labels beside their lights.
  onFrame() {
    names.forEach((name) => {
      const light = lights[name];
      const spot = constellation.labelAt(name);
      const x = Math.min(window.innerWidth - (spot.r - spot.l) - 2, Math.max(2, spot.l));
      light.dataset.side = spot.side;
      light.style.transform = `translate(${x.toFixed(1)}px, ${spot.t.toFixed(1)}px)`;
    });
  },
};

function layout() {
  if (!constellation) return;
  const { innerWidth: width, innerHeight: height } = window;
  constellation.resize(width, height, Math.min(window.devicePixelRatio || 1, 2));
  const stage = $(".reveal-stage").getBoundingClientRect();
  const isUpright = getComputedStyle($(".reveal")).gridTemplateColumns.split(" ").length === 1;
  constellation.frame({
    x: stage.left + stage.width / 2,
    y: stage.top + stage.height / 2,
    radius: Math.min(stage.width * (isUpright ? 0.4 : 0.42), stage.height * 0.43),
    left: isUpright ? 6 : stage.left - 60,
    right: width - 10,
    top: stage.top - 6,
    bottom: stage.bottom + 6,
    labels: Object.fromEntries(names.map((name) => [name, { w: lights[name].offsetWidth, h: lights[name].offsetHeight }])),
  });
  experience?.resize(width, height);
}

const enter = (event) => {
  const isPointer = event.detail > 0;
  setFinale(false);
  names.forEach((name) => {
    placeButtons[name].removeAttribute("aria-disabled");
    placeButtons[name].textContent = copy().places[name].wake;
  });
  sound.start();
  $("#sound").hidden = false;
  setScene("journey");
  experience.enter(isPointer ? (event.clientX / window.innerWidth) * 2 - 1 : 0, isPointer ? 1 - (event.clientY / window.innerHeight) * 2 : 0);
  if (!isPointer) placeButtons[names[0]].focus();
  else document.activeElement?.blur();
};
$("#enter").addEventListener("click", enter);
$("#replay").addEventListener("click", enter);
$("#skip").addEventListener("click", () => {
  $("#skip").blur();
  experience.skip();
});
$("#sound").addEventListener("click", () => {
  sound.mute(!sound.isMuted);
  renderSoundButton();
});

// ---------- Input
// Under a finger the ember would be hidden, so there it rides just above the fingertip.
const toScene = (event) => [(event.clientX / window.innerWidth) * 2 - 1, 1 - ((event.clientY - (event.pointerType === "mouse" ? 0 : 58)) / window.innerHeight) * 2];
const isJourney = () => body.dataset.scene === "journey";
window.addEventListener("pointermove", (event) => {
  if (isJourney()) {
    if (event.pointerType === "mouse" || event.buttons) experience.point(...toScene(event));
  } else if (body.dataset.scene === "revealed" && event.pointerType === "mouse") {
    constellation.lean({ x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 });
  }
});
window.addEventListener("pointerdown", (event) => {
  if (isJourney() && !event.target.closest("a, button")) experience.point(...toScene(event));
});
["pointerup", "pointercancel"].forEach((type) => window.addEventListener(type, (event) => {
  if (event.pointerType !== "mouse") experience?.release();
}));
document.documentElement.addEventListener("pointerleave", () => experience?.release());

const held = new Set();
const DIRECTIONS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
const steer = () => {
  const sum = [0, 0];
  held.forEach((code) => {
    sum[0] += DIRECTIONS[code][0];
    sum[1] += DIRECTIONS[code][1];
  });
  experience.steer(...sum);
};
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    leave();
    return;
  }
  if (!isJourney() || !DIRECTIONS[event.code] || event.metaKey || event.ctrlKey || event.altKey) return;
  event.preventDefault();
  held.add(event.code);
  steer();
});
window.addEventListener("keyup", (event) => {
  if (held.delete(event.code)) steer();
});
window.addEventListener("blur", () => {
  if (held.size) {
    held.clear();
    steer();
  }
});
names.forEach((name) => {
  const button = placeButtons[name];
  button.addEventListener("click", () => experience.goTo(name));
  // The label appears over the place itself, or at the edge of the screen nearest to it.
  const position = () => {
    if (document.activeElement !== button || !isJourney()) return;
    const [x, y] = experience.whereIs(name);
    button.style.left = `${Math.min(window.innerWidth - 110, Math.max(110, x))}px`;
    button.style.top = `${Math.min(window.innerHeight - 60, Math.max(96, y))}px`;
    window.requestAnimationFrame(position);
  };
  button.addEventListener("focus", position);
  const light = lights[name];
  const look = (target) => () => constellation.look(target);
  light.addEventListener("pointerenter", look(name));
  light.addEventListener("pointerleave", look(null));
  light.addEventListener("focus", look(name));
  light.addEventListener("blur", look(null));
});

document.addEventListener("visibilitychange", () => {
  if (!experience || body.dataset.scene === "loading") return;
  sound.rest(document.hidden);
  if (document.hidden) experience.pause();
  else experience.play();
});
// Coming back with the browser's back button can restore this page exactly as it was left.
window.addEventListener("pagehide", () => sound.rest(true));
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  sound.rest(false);
  const chosen = stored();
  if (chosen && chosen !== language) setLanguage(chosen);
});
let resizing = 0;
window.addEventListener("resize", () => {
  window.cancelAnimationFrame(resizing);
  resizing = window.requestAnimationFrame(layout);
});

// ---------- Loading
let steps = 0;
let lastRest = performance.now();
const setProgress = (value) => $(".horizon").style.setProperty("--progress", value);
// Hand the thread back to the browser now and then, so the line on the horizon keeps moving.
const breathe = async () => {
  steps += 1;
  setProgress(0.3 + 0.62 * (1 - Math.exp(-steps / 22)));
  if (performance.now() - lastRest < 14) return;
  await new Promise((resolve) => { window.setTimeout(resolve); });
  lastRest = performance.now();
};

// The graph at the end is the homepage's own, so read it from there.
const readCards = async () => {
  try {
    const response = await fetch("/");
    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    return [...page.querySelectorAll(".project-card[data-graph]")];
  } catch {
    return [];
  }
};

const load = async () => {
  setProgress(0.3);
  const [cards] = await Promise.all([readCards(), document.fonts?.ready]);
  const isSmall = Math.min(window.innerWidth, window.innerHeight) < 560;
  const lite = isSmall || window.matchMedia("(pointer: coarse)").matches || (navigator.deviceMemory ?? 8) <= 2;
  constellation = createConstellation($(".stars"), { cards, animate: prefersMotion });
  layout();
  sound.prepare();
  await breathe();
  const options = { lite, sound, breathe, ...events };
  if (prefersMotion) {
    try {
      const { createJourney } = await import("./journey.js");
      experience = await createJourney($(".world"), { ...options, constellation });
    } catch (error) {
      console.warn(error);
    }
  }
  if (!experience) {
    body.classList.add("is-still");
    constellation = createConstellation($(".stars"), { cards, animate: false });
    layout();
    const { createStill } = await import("./still.js");
    experience = await createStill($(".still"), { ...options, constellation });
  }
  // If the graphics card gives up halfway, the reveal still works: it does not need WebGL.
  $(".world").addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    if (experience.mode !== "settled") experience.settle();
  });
  layout();
  setProgress(1);
  if (window.location.hash === FINALE) {
    experience.settle();
    return;
  }
  experience.play();
  $("#enter").disabled = false;
  $(".horizon").removeAttribute("role");
  setScene("title");
};
load();
