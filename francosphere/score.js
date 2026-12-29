// The score of the game: one piece for men's voices in five layers of the same length, always in step.
// The page only decides which layers are heard. Nothing is downloaded before the visitor asks for sound.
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

export function createScore() {
  let context = null;
  let out;
  let music;
  let sounds = null;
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
      source.buffer = await load(name);
      source.loop = true;
      source.loopStart = LEAD;
      source.loopEnd = LEAD + LOOP;
      source.connect(gain);
      const at = Math.max(began, context.currentTime + 0.06);
      source.start(at, LEAD + ((at - began) % LOOP));
      levels(2);
    } catch {
      delete playing[name]; // it is tried again when this layer is next needed
    }
  };
  const apply = (seconds) => {
    if (!context) return;
    Object.keys(MIXES[mix]).forEach(layer);
    levels(seconds);
  };
  const volume = () => out?.gain.setTargetAtTime(isOn && !isResting ? 0.75 : 0, context.currentTime, 0.18);

  return {
    get isOn() { return isOn; },
    /** Has to be called from a press the first time: browsers insist on it. */
    toggle(next = !isOn) {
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
      }
      if (isOn) {
        context.resume();
        apply(2);
      }
      volume();
    },
    play(name, level = 1) {
      if (!isOn || !sounds) return;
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
      apply(2.5);
    },
    /** Fetches the single sounds, when the visitor gets near the part that uses them. */
    async prepare() {
      if (!isOn || sounds) return;
      sounds = await load("sfx").catch(() => null);
    },
    rest(value) {
      isResting = value;
      if (context) volume();
    },
  };
}
