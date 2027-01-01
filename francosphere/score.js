// The score of the game: one piece for men's voices in five layers of the same length, always in step.
// The page only decides which layers are heard. It plays unless the visitor turns it off. Browsers may hold it back until
// the first press on the page. The layers are fetched before that, so that it starts with the press, and never if it is off.
const LOOP = 76.8;
const LEAD = 0.15;
const LAYERS = ["bed", "theme", "pulse", "war", "climax"];
const MIXES = {
  hymn: { bed: 0.9, theme: 1 },
  calm: { bed: 1, theme: 0.25, pulse: 0.22 },
  burning: { bed: 0.6, theme: 0.8, climax: 0.45 },
  fear: { bed: 0.5, pulse: 0.35 },
  hush: { bed: 0.28 },
  war: { bed: 0.55, pulse: 0.55, war: 0.8 },
  battle: { bed: 0.35, pulse: 0.35, war: 0.9, climax: 0.85 },
  dawn: { bed: 0.8, theme: 0.9, climax: 0.3 },
};
// Where each sound sits in sfx.mp3, in seconds: start and length.
const SOUNDS = { dice: [1.9284, 1.5629], eye: [24.0148, 5.6], blast: [29.6748, 8.0683], lose: [80.2862, 8.4415], march: [47.5179, 3.8], fall: [10.5303, 4.8448] };
const DIR = new URL("./audio/", import.meta.url).href;

/** `onChange` runs whenever the score starts or stops being heard. */
export function createScore({ onChange }) {
  let context = null;
  let out;
  let music;
  let sounds = null;
  let isNear = false; // the part of the page that uses the single sounds
  let isFetching = false;
  let began = 0;
  let mix = "hymn";
  let isOn = false;
  let isResting = false;
  const playing = {};

  const load = async (name) => {
    const response = await fetch(`${DIR}${name}.mp3`);
    if (!response.ok) throw new Error(`${name}.mp3: ${response.status}`);
    return context.decodeAudioData(await response.arrayBuffer());
  };
  const layers = {}; // what has been fetched, or is on its way
  const fetchLayer = (name) => {
    layers[name] ??= load(name).catch((error) => {
      delete layers[name]; // it is tried again when this layer is next needed
      throw error;
    });
    return layers[name];
  };
  const fetchMix = () => Object.keys(MIXES[mix]).forEach((name) => fetchLayer(name).catch(() => {}));
  const levels = (seconds) => LAYERS.forEach((name) => {
    playing[name]?.gain.setTargetAtTime(MIXES[mix][name] ?? 0, context.currentTime, seconds / 3);
  });
  const layer = async (name) => {
    if (playing[name]) return;
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(music);
    playing[name] = gain;
    try {
      const source = context.createBufferSource();
      source.buffer = await fetchLayer(name);
      source.loop = true;
      source.loopStart = LEAD;
      source.loopEnd = LEAD + LOOP;
      source.connect(gain);
      const at = Math.max(began, context.currentTime + 0.06);
      source.start(at, LEAD + ((at - began) % LOOP));
      levels(2);
    } catch {
      delete playing[name];
    }
  };
  const isHeard = () => isOn && context?.state === "running";
  const apply = (seconds) => {
    if (!isHeard()) return;
    Object.keys(MIXES[mix]).forEach(layer);
    levels(seconds);
  };
  const volume = () => out?.gain.setTargetAtTime(isOn && !isResting ? 0.75 : 0, context.currentTime, 0.18);

  const fetchSounds = async () => {
    if (!isNear || !isHeard() || sounds || isFetching) return;
    isFetching = true;
    sounds = await load("sfx").catch(() => null);
    isFetching = false;
  };
  const start = () => {
    apply(2);
    fetchSounds();
    volume();
  };

  return {
    /** Switched on, and the browser lets it play. */
    get isHeard() { return isHeard(); },
    turn(next) {
      isOn = next;
      if (isOn && !context) {
        context = new AudioContext();
        const guard = context.createDynamicsCompressor();
        guard.threshold.value = -8;
        guard.ratio.value = 12;
        guard.connect(context.destination);
        out = context.createGain();
        out.gain.value = 0;
        out.connect(guard);
        music = context.createGain();
        music.connect(out);
        began = context.currentTime + 0.05;
        context.addEventListener("statechange", () => {
          if (isHeard()) start();
          onChange();
        });
      }
      if (isOn) {
        context.resume().catch(() => {});
        fetchMix();
        start();
      } else if (context) volume();
      onChange();
    },
    /** Will the browser let it play without a press? It gets a moment to answer. */
    async isAllowed() {
      if (context.state === "running") return true;
      await Promise.race([context.resume().catch(() => {}), new Promise((done) => { window.setTimeout(done, 250); })]);
      return context.state === "running";
    },
    /** Called on every press: the first one lets a score play that the browser held back. */
    wake() {
      if (isOn && context && context.state !== "running") context.resume().catch(() => {});
    },
    play(name, level = 1) {
      if (!isHeard() || !sounds) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = level;
      source.buffer = sounds;
      source.connect(gain).connect(out);
      source.start(0, ...SOUNDS[name]);
      if (name === "blast" || name === "lose") { // everything else steps back for these
        music.gain.setTargetAtTime(0.08, context.currentTime, 0.03);
        music.gain.setTargetAtTime(1, context.currentTime + 4, 0.9);
      }
    },
    to(next) {
      if (next === mix) return;
      mix = next;
      if (isOn) fetchMix();
      apply(2.5);
    },
    /** Fetches the single sounds, when the visitor gets near the part that uses them. */
    prepare() {
      isNear = true;
      fetchSounds();
    },
    rest(value) {
      isResting = value;
      if (context) volume();
    },
  };
}
