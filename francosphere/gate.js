// The gate: the game is sealed until 8 January 2027. Each midnight one of its seven rulers breaks a seal, and the last one
// opens the way in. Midnight is the visitor's own. Nothing has to be published on the day.
// The address is only written on the page once the gate is open. That keeps the surprise, not a secret: the code can be read.
import { RULERS, SEALS } from "./copy.js";
import { EMBLEMS } from "./emblems.js";

const OPENS = new Date(2027, 0, 8);
const ADDRESS = atob("cnV0aGxlc3Njb25xdWVzdC5jb20=");
const WAX = "M95.1 49.6C95.5 59.4 90.2 69.0 85.1 77.0C80.1 85.1 76.2 87.9 68.8 91.2C61.3 94.6 56.1 95.8 46.4 94.6C36.7 93.3 25.4 90.3 18.3 84.7C11.3 79.1 12.6 73.9 9.8 65.4C7.1 56.9 1.1 49.6 3.9 40.5C6.7 31.4 16.0 25.5 24.4 18.0C32.8 10.6 39.0 3.4 47.8 1.7C56.6 0.0 63.5 4.6 70.2 9.2C76.9 13.8 77.9 17.9 82.7 25.7C87.5 33.5 94.6 39.7 95.1 49.6Z";
const WORDS = {
  en: { locale: "en-GB", days: (n) => `${n} ${n === 1 ? "day" : "days"}`, will: (date) => `This seal breaks on ${date}.`, did: (date) => `This seal broke on ${date}.`, whole: "sealed", broken: "broken" },
  de: { locale: "de-DE", days: (n) => `${n} ${n === 1 ? "Tag" : "Tage"}`, will: (date) => `Dieses Siegel bricht am ${date}.`, did: (date) => `Dieses Siegel brach am ${date}.`, whole: "versiegelt", broken: "gebrochen" },
};
/** The midnight on which this seal breaks. The last one is the opening itself. */
const midnightOf = (i) => new Date(2027, 0, OPENS.getDate() - SEALS.length + 1 + i);
const due = () => SEALS.filter((_, i) => Date.now() >= midnightOf(i)).length;

/**
 * `put` writes a text that follows the language switch. `onPoint` gets the home of the ruler whose seal is pointed at, or
 * null. `onBreak` runs for every seal the visitor sees breaking, `onOpen` once when there is a way in.
 */
export function createGate({ root, isCalm, put, onPoint, onBreak, onOpen }) {
  const $ = (selector) => root.querySelector(selector);
  const rulers = SEALS.map((seal) => RULERS.find((ruler) => ruler.id === seal.ruler));
  let language = "en";
  let seen = 0; // how many seals have broken in front of the visitor
  let isOpen = false;
  let isNear = false;
  let isBusy = false;
  let chosen = Math.min(due(), SEALS.length - 1); // at first, the one that breaks next

  const buttons = rulers.map((ruler, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.style.setProperty("--wash", ruler.wash);
    button.style.setProperty("--turn", `${i * 51}deg`);
    const wax = `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="wax" d="${WAX}" /><circle cx="50" cy="50" r="33" /><g transform="translate(26 26) scale(.48)"><path class="light" d="${EMBLEMS[ruler.id]}" transform="translate(3 4)" /><path class="mark" d="${EMBLEMS[ruler.id]}" /></g></svg>`;
    button.innerHTML = wax + wax; // the two halves it breaks into
    button.addEventListener("click", () => {
      chosen = i;
      render();
      onPoint(ruler.home); // a finger does not hover
      if (i < seen || isCalm) return;
      button.animate([{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "8deg" }, { rotate: "-5deg" }, { rotate: "3deg" }, { rotate: "0deg" }], { duration: 420, easing: "ease-out" });
    });
    button.addEventListener("pointerenter", () => onPoint(ruler.home));
    button.addEventListener("pointerleave", () => onPoint(null));
    button.addEventListener("focus", () => onPoint(ruler.home));
    button.addEventListener("blur", () => onPoint(null));
    const item = document.createElement("li");
    item.append(button);
    $(".seals").append(item);
    return button;
  });

  const render = () => {
    const words = WORDS[language];
    const date = new Intl.DateTimeFormat(words.locale, { day: "numeric", month: "long" });
    buttons.forEach((button, i) => {
      button.parentElement.classList.toggle("is-broken", i < seen);
      button.setAttribute("aria-pressed", String(i === chosen));
      button.setAttribute("aria-label", `${rulers[i][language][0]}: ${i < seen ? words.broken : words.whole}`);
    });
    const ruler = rulers[chosen];
    const isBroken = chosen < seen;
    const name = document.createElement("b");
    name.textContent = ruler[language][0];
    $(".ruler-card").style.setProperty("--ink", ruler.ink);
    $("blockquote").textContent = SEALS[chosen][language][isBroken ? 1 : 0];
    $(".ruler-card p").replaceChildren(name, ` ${(isBroken ? words.did : words.will)(date.format(midnightOf(chosen)).replace(" ", "\u00a0"))}`);
  };
  const count = () => {
    const left = Math.max(0, Math.ceil((OPENS - Date.now()) / 1000));
    const days = Math.floor(left / 86400);
    const time = [Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].map((n) => String(n).padStart(2, "0")).join(":");
    $(".clock").textContent = days ? `${WORDS[language].days(days)} ${time}` : time;
  };
  const open = () => {
    isOpen = true;
    put($("h3"), "The seals are broken");
    put($(".lead"), "The way in is open. The game is free and runs in your browser, alone or with friends.");
    $(".clock").hidden = true;
    document.querySelectorAll("[data-way-in]").forEach((place) => {
      const link = document.createElement("a");
      link.className = "button button-danger";
      link.href = `https://${ADDRESS}`;
      link.target = "_blank";
      link.rel = "noopener";
      put(link, "Play the game");
      const address = document.createElement("span");
      address.className = "address";
      address.textContent = ADDRESS;
      place.replaceChildren(link, address);
      place.hidden = false;
    });
    document.querySelector("#watch").classList.add("button-plain");
    document.querySelectorAll("[data-until-open]").forEach((element) => { element.hidden = true; });
    onOpen();
  };
  /** Breaks the seals that are due, one after the other, once the visitor can see them. */
  const breakSeals = async () => {
    if (isBusy || !isNear) return;
    isBusy = true;
    while (seen < due()) {
      if (!isCalm) await new Promise((done) => { window.setTimeout(done, 340); });
      seen += 1;
      if (seen === SEALS.length) chosen = seen - 1;
      render();
      onBreak(rulers[seen - 1].home, seen === SEALS.length);
    }
    isBusy = false;
  };
  const tick = () => {
    if (!isOpen && due() === SEALS.length) open();
    if (!isOpen) count();
    breakSeals();
  };

  new IntersectionObserver(([entry]) => {
    isNear = entry.isIntersecting;
    breakSeals();
  }, { threshold: 0.6 }).observe($(".seals"));
  render();
  tick();
  window.setInterval(tick, 1000);

  return {
    /** Is this nation out of the fog? It is once its ruler's seal is broken, and all are once the gate is open. */
    isClear: (nation) => seen === SEALS.length || rulers.some((ruler, i) => i < seen && ruler.home === nation),
    speak(next) {
      language = next;
      render();
      if (!isOpen) count();
    },
  };
}
