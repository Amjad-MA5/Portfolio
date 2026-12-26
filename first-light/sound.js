// The score, synthesised as it plays: there are no audio files. A four-chord loop starts almost
// empty and gains one part for each thing that wakes up, always in time and in key.

const BEAT = 60 / 76;
const STEP = BEAT / 4;
const CHORD_STEPS = 32; // two bars
const hertz = (note) => 440 * 2 ** ((note - 69) / 12);

// D, Bm, G, A, each with a colour note on top
const CHORDS = [
  { root: 38, notes: [50, 57, 62, 66, 69, 76] },
  { root: 35, notes: [47, 54, 59, 62, 66, 73] },
  { root: 31, notes: [43, 50, 59, 62, 66, 69] },
  { root: 33, notes: [45, 52, 57, 62, 64, 71] },
];
// The receptionist's tune, in eighth notes
const TUNE = [
  [78, 0, 81, 0, 0, 76, 0, 74, 0, 0, 0, 0, 69, 0, 74, 0],
  [78, 0, 76, 0, 0, 74, 0, 73, 0, 0, 0, 0, 74, 0, 0, 0],
  [74, 0, 78, 0, 0, 79, 0, 78, 0, 0, 74, 0, 71, 0, 0, 0],
  [76, 0, 0, 73, 0, 0, 69, 0, 0, 0, 71, 0, 73, 0, 76, 0],
];
const PULSE = [0, 2, 1, 3, 0, 2, 4, 3, 1, 2, 0, 3, 1, 4, 2, 3];
const LADDER = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90];
const LAYERS = ["base", "arm", "drone", "robot", "city", "stage"];

export function createSound() {
  let audio = null;
  let muted = false;
  let master;
  let dry;
  let wet;
  let noise;
  let layers = {};
  let startAt = 0;
  let nextStep = 0;
  let timer = 0;
  let ladder = 0;
  let awake = 0;
  let crackle = 0;
  let nextCrackle = 0;
  let clapping = 0;
  let nextClap = 0;
  let finale = Infinity;

  // Everything slow is worked out while the page loads, so nothing stutters on "Enter".
  const HALL = 148000;
  let hallData = null;
  let noiseData = null;
  const prepare = () => {
    // A soft hall: decaying noise, darker toward the end
    hallData = [0, 1].map(() => {
      const data = new Float32Array(HALL);
      let smooth = 0;
      for (let i = 0; i < HALL; i += 1) {
        const t = i / HALL;
        smooth += (Math.random() * 2 - 1 - smooth) * (0.62 - 0.5 * t);
        data[i] = smooth * (1 - t) ** 2.6 * Math.min(1, i / 500);
      }
      return data;
    });
    noiseData = Float32Array.from({ length: 96000 }, () => Math.random() * 2 - 1);
  };
  const setup = () => {
    if (!hallData) prepare();
    master = audio.createGain();
    master.gain.value = 0;
    const glue = audio.createDynamicsCompressor();
    glue.threshold.value = -17;
    glue.ratio.value = 3.2;
    glue.attack.value = 0.012;
    glue.release.value = 0.3;
    master.connect(glue).connect(audio.destination);
    dry = audio.createGain();
    dry.connect(master);

    const hall = audio.createBuffer(2, HALL, audio.sampleRate);
    hallData.forEach((data, channel) => hall.getChannelData(channel).set(data));
    const room = audio.createConvolver();
    room.buffer = hall;
    wet = audio.createGain();
    const roomLevel = audio.createGain();
    roomLevel.gain.value = 0.85;
    wet.connect(room).connect(roomLevel).connect(master);

    noise = audio.createBuffer(1, noiseData.length, audio.sampleRate);
    noise.getChannelData(0).set(noiseData);

    layers = Object.fromEntries(LAYERS.map((name) => {
      const level = audio.createGain();
      level.gain.value = 0;
      level.connect(dry);
      const send = audio.createGain();
      send.gain.value = { base: 0.3, arm: 0.35, drone: 0.7, robot: 0.65, city: 0.55, stage: 0.45 }[name];
      level.connect(send).connect(wet);
      return [name, level];
    }));
  };

  // ---------- Voices
  const envelope = (gain, at, attack, peak, decay) => {
    gain.setValueAtTime(0.0001, at);
    gain.linearRampToValueAtTime(peak, at + attack);
    gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  };
  const place = (node, out, pan) => {
    if (!pan) return node.connect(out);
    const panner = audio.createStereoPanner();
    panner.pan.value = pan;
    return node.connect(panner).connect(out);
  };
  const pluck = (note, at, { gain = 0.12, decay = 0.5, type = "triangle", cutoff = 2400, pan = 0, out = dry } = {}) => {
    const source = audio.createOscillator();
    source.type = type;
    source.frequency.value = hertz(note);
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.25), at + decay);
    const level = audio.createGain();
    envelope(level.gain, at, 0.004, gain, decay);
    place(source.connect(filter).connect(level), out, pan);
    source.start(at);
    source.stop(at + decay + 0.1);
  };
  // A music-box bell: one sine bending another
  const bell = (note, at, { gain = 0.1, decay = 1.6, ratio = 3.51, bite = 1.4, pan = 0, out = dry } = {}) => {
    const f = hertz(note);
    const carrier = audio.createOscillator();
    const modulator = audio.createOscillator();
    carrier.frequency.value = f;
    modulator.frequency.value = f * ratio;
    const depth = audio.createGain();
    depth.gain.setValueAtTime(f * bite, at);
    depth.gain.exponentialRampToValueAtTime(f * 0.01, at + decay * 0.35);
    const level = audio.createGain();
    envelope(level.gain, at, 0.003, gain, decay);
    modulator.connect(depth).connect(carrier.frequency);
    place(carrier.connect(level), out, pan);
    [carrier, modulator].forEach((source) => {
      source.start(at);
      source.stop(at + decay + 0.1);
    });
  };
  const pad = (notes, at, length, { gain = 0.03, cutoff = 900, open = 1500, type = "sawtooth", detune = 9, attack = 1.4, out }) => {
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.4;
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.linearRampToValueAtTime(open, at + length * 0.55);
    filter.frequency.linearRampToValueAtTime(cutoff, at + length + 1.2);
    const level = audio.createGain();
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(gain, at + attack);
    level.gain.setValueAtTime(gain, at + Math.max(attack, length - 0.2));
    level.gain.linearRampToValueAtTime(0, at + length + 1.5);
    filter.connect(level).connect(out);
    notes.forEach((note, i) => {
      [-detune, detune].forEach((cents, side) => {
        const source = audio.createOscillator();
        source.type = type;
        source.frequency.value = hertz(note);
        source.detune.value = cents + i * 1.7;
        const panner = audio.createStereoPanner();
        panner.pan.value = side ? 0.45 : -0.45;
        source.connect(panner).connect(filter);
        source.start(at);
        source.stop(at + length + 1.6);
      });
    });
  };
  const hiss = (at, { gain = 0.05, attack = 0.002, decay = 0.1, type = "bandpass", from = 3000, to = from, q = 1, pan = 0, out = dry }) => {
    const source = audio.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + attack + decay);
    const level = audio.createGain();
    envelope(level.gain, at, attack, gain, decay);
    place(source.connect(filter).connect(level), out, pan);
    source.start(at, Math.random() * 1.5);
    source.stop(at + attack + decay + 0.05);
  };
  const glide = (from, to, at, length, { gain = 0.05, type = "sine", cutoff = 4000, out = dry, attack = 0.02, pan = 0 } = {}) => {
    const source = audio.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + length);
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    const level = audio.createGain();
    level.gain.setValueAtTime(0.0001, at);
    level.gain.linearRampToValueAtTime(gain, at + attack);
    level.gain.setValueAtTime(gain, at + length * 0.7);
    level.gain.linearRampToValueAtTime(0.0001, at + length);
    place(source.connect(filter).connect(level), out, pan);
    source.start(at);
    source.stop(at + length + 0.05);
  };
  const thump = (at, gain, from = 92, to = 42, decay = 0.4, out = dry) => {
    const source = audio.createOscillator();
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + decay * 0.4);
    const level = audio.createGain();
    envelope(level.gain, at, 0.006, gain, decay);
    source.connect(level).connect(out);
    source.start(at);
    source.stop(at + decay + 0.1);
  };
  const send = (value) => {
    const bus = audio.createGain();
    bus.connect(dry);
    const level = audio.createGain();
    level.gain.value = value;
    bus.connect(level).connect(wet);
    return bus;
  };

  // ---------- The score, one sixteenth note at a time
  const playStep = (step, at) => {
    const inChord = step % CHORD_STEPS;
    const chordIndex = Math.floor(step / CHORD_STEPS) % CHORDS.length;
    const chord = CHORDS[chordIndex];
    const length = CHORD_STEPS * STEP;
    if (inChord === 0) {
      // Always there: a low breath on the root and its fifth
      pad([chord.root, chord.root + 7, chord.root + 12], at, length, { gain: 0.04, cutoff: 200, open: 360, type: "triangle", detune: 4, attack: 1.8, out: layers.base });
      // ... and a warmer one above it, which small speakers can carry
      pad([chord.notes[1], chord.notes[2], chord.notes[4]], at, length, { gain: 0.034, cutoff: 480, open: 980, type: "triangle", detune: 7, attack: 2.4, out: layers.base });
      hiss(at, { gain: 0.007, attack: 2.4, decay: 3.6, from: 520, to: 340, q: 0.6, out: layers.base });
      // Raven: wide air
      pad([chord.notes[2] + 12, chord.notes[4], chord.notes[5]], at, length, { gain: 0.036, cutoff: 800, open: 2700, detune: 11, attack: 2, out: layers.drone });
      // The stage: strings
      pad([chord.root + 12, chord.notes[1], chord.notes[2], chord.notes[3]], at, length, { gain: 0.036, cutoff: 760, open: 1900, detune: 7, attack: 0.9, out: layers.stage });
    }
    // The workshop: a small machine keeping time
    const pulse = PULSE[step % 16];
    const accent = step % 4 === 0;
    pluck(chord.notes[pulse] + 12, at, { gain: accent ? 0.125 : 0.07, decay: accent ? 0.34 : 0.2, cutoff: accent ? 2100 : 1300, pan: (step % 2 ? 0.4 : -0.4) * 0.7, out: layers.arm });
    if (step % 4 === 2) hiss(at, { gain: 0.012, decay: 0.035, from: 7200, q: 1.6, out: layers.arm });
    if (step % 16 === 0) pluck(chord.root + 12, at, { gain: 0.13, decay: 0.9, cutoff: 700, type: "sawtooth", out: layers.arm });
    // The receptionist: a music box
    if (step % 2 === 0) {
      const note = TUNE[chordIndex][inChord / 2];
      if (note) bell(note, at, { gain: 0.115, decay: 1.9, pan: ((note % 5) - 2) * 0.16, out: layers.robot });
    }
    // The city: chords, then windows here and there
    if (inChord === 0 || inChord === 14 || inChord === 22) {
      const quiet = inChord ? 0.55 : 1;
      chord.notes.slice(1).forEach((note, i) => bell(note, at + i * 0.028, { gain: 0.056 * quiet, decay: 2.6, ratio: 2, bite: 0.55, pan: (i - 2) * 0.2, out: layers.city }));
    }
    if ((step * 7 + chordIndex * 3) % 11 === 0) bell(chord.notes[(step * 5) % 6] + 24, at, { gain: 0.026, decay: 0.8, pan: Math.sin(step) * 0.7, out: layers.city });
    // The stage: a heartbeat underneath
    if (step % 16 === 0 || step % 16 === 10) thump(at, step % 16 ? 0.12 : 0.2, 84, 44, 0.42, layers.stage);
    if (step % 8 === 4) hiss(at, { gain: 0.022, attack: 0.01, decay: 0.16, from: 2300, to: 1500, q: 0.7, out: layers.stage });
  };

  const now = () => audio.currentTime;
  const toLayer = (name, value, seconds, at = now()) => {
    const { gain } = layers[name];
    gain.cancelScheduledValues(at);
    gain.setTargetAtTime(value, at, seconds / 3);
  };
  // The next moment that sits on the grid
  const onGrid = (every = 1, at = now()) => {
    const size = STEP * every;
    return startAt + Math.ceil((at + 0.01 - startAt) / size) * size;
  };
  const chordAt = (at) => CHORDS[Math.floor(Math.max(0, at - startAt) / (STEP * CHORD_STEPS)) % CHORDS.length];

  const pump = (until) => {
    while (startAt + nextStep * STEP < until) {
      playStep(nextStep, startAt + nextStep * STEP);
      nextStep += 1;
    }
    // The ember crackles more when it moves.
    while (nextCrackle < until) {
      if (nextCrackle >= now()) hiss(nextCrackle, { gain: 0.004 + Math.random() * 0.012 * (0.35 + crackle), decay: 0.006 + Math.random() * 0.018, from: 1800 + Math.random() * 4200, q: 2.5, pan: Math.random() - 0.5 });
      nextCrackle = Math.max(nextCrackle, now()) + (0.05 + Math.random() * 0.34) / (0.45 + crackle * 1.6);
    }
    while (nextClap < until) {
      if (clapping > 0.05 && nextClap >= now()) hiss(nextClap, { gain: 0.016 * clapping * (0.4 + Math.random() * 0.6), decay: 0.03 + Math.random() * 0.03, from: 1000 + Math.random() * 900, q: 1.5, pan: Math.random() * 1.6 - 0.8, out: wet });
      nextClap = Math.max(nextClap, now()) + 0.012 + Math.random() * 0.03;
    }
  };

  const fade = (seconds = 0.4) => {
    if (!master) return;
    master.gain.cancelScheduledValues(now());
    master.gain.setTargetAtTime(muted ? 0 : 1.1, now(), seconds / 3);
  };
  const tick = () => isReady() && audio.state === "running" && pump(now() + 0.28);
  const isReady = () => Boolean(master) && startAt > 0;

  const begin = () => {
    if (!master) setup();
    startAt = now() + 1.1;
    nextStep = 0;
    nextCrackle = nextClap = now() + 0.5;
    ladder = 0;
    awake = 0;
    finale = Infinity;
    LAYERS.forEach((name) => toLayer(name, name === "base" ? 0.55 : 0, name === "base" ? 5 : 1.2));
    fade(0.2);
    // Strike the match.
    const at = now() + 0.05;
    const out = send(0.5);
    hiss(at, { gain: 0.16, attack: 0.02, decay: 0.42, from: 5200, to: 1400, q: 0.8, out });
    hiss(at + 0.14, { gain: 0.07, attack: 0.2, decay: 1.5, from: 900, to: 260, q: 0.5, out });
    thump(at + 0.1, 0.22, 70, 38, 1.1, out);
    bell(86, at + 0.34, { gain: 0.04, decay: 2.8, out });
  };

  const api = {
    prepare,
    // Browsers only allow sound after a click or a key press, which is what "Enter" is for.
    start(context) {
      if (!audio) {
        const Context = window.AudioContext ?? window.webkitAudioContext;
        if (!context && !Context) return;
        audio = context ?? new Context({ latencyHint: "interactive" });
      }
      audio.resume?.()?.catch?.(() => {});
      // The browser only needs the context itself inside the click. The rest waits for a frame.
      if (context) begin();
      else {
        window.clearInterval(timer);
        window.setTimeout(begin, 50);
        timer = window.setInterval(tick, 60);
      }
    },
    pump,
    get isMuted() {
      return muted;
    },
    mute(value) {
      muted = value;
      fade();
    },
    // Save battery and stay quiet while the tab is in the background.
    rest(value) {
      if (!audio) return;
      if (value) audio.suspend?.();
      else audio.resume?.()?.catch?.(() => {});
    },
    setSpeed(value) {
      crackle = Math.min(1, value);
    },
    setApplause(value) {
      clapping = value;
    },
    // A lamp or a house: the next note up a scale, on the beat
    touch(kind) {
      if (!isReady()) return;
      const at = onGrid(1);
      const out = send(0.8);
      const note = LADDER[ladder % LADDER.length];
      ladder += 1;
      if (kind === "lamp") bell(note, at, { gain: 0.05, decay: 1.3, bite: 0.8, out });
      else if (kind === "house") pluck(note - 12, at, { gain: 0.13, decay: 0.6, cutoff: 1500, out });
      else if (kind === "boat") {
        glide(420, 880, at, 0.12, { gain: 0.07, out });
        glide(620, 1240, at + 0.14, 0.1, { gain: 0.045, out });
        bell(note, at + 0.2, { gain: 0.04, decay: 2, out });
      } else if (kind === "mill") {
        for (let i = 0; i < 4; i += 1) pluck(50 + i * 3, at + i * STEP * 2, { gain: 0.07, decay: 0.16, cutoff: 700, out });
      } else if (kind === "cat") {
        glide(520, 760, at, 0.16, { gain: 0.03, type: "triangle", cutoff: 1500, out });
        glide(760, 480, at + 0.15, 0.26, { gain: 0.034, type: "triangle", cutoff: 1300, out });
      }
    },
    wake(name) {
      if (!isReady()) return;
      const at = onGrid(2);
      const chord = chordAt(at);
      const out = send(0.9);
      thump(at, 0.34, 88, 36, 1.2, out);
      hiss(at, { gain: 0.035, attack: 0.5, decay: 1.6, from: 500, to: 3800, q: 0.6, out });
      chord.notes.forEach((note, i) => bell(note + 12, at + i * STEP * 0.5, { gain: 0.05, decay: 2.4, pan: (i - 2.5) * 0.22, out }));
      toLayer(name, 1, 2.6, onGrid(8, at));
      // The ground under it all grows a little with every light.
      awake += 1;
      toLayer("base", 0.55 + awake * 0.1, 3);
      const t = now();
      if (name === "arm") {
        glide(70, 164, t + 0.1, 0.9, { gain: 0.03, type: "sawtooth", cutoff: 620, out });
        glide(150, 96, t + 1.05, 0.55, { gain: 0.024, type: "sawtooth", cutoff: 560, out });
        for (let i = 0; i < 6; i += 1) bell([74, 78, 81, 86, 83, 86][i], onGrid(1, t + 1.75 + i * 0.74), { gain: 0.045, decay: 1.6, out });
      } else if (name === "drone") {
        glide(48, 172, t + 0.1, 3, { gain: 0.034, type: "sawtooth", cutoff: 760, attack: 0.8, out });
        glide(49, 175, t + 0.1, 3.4, { gain: 0.03, type: "square", cutoff: 500, attack: 0.8, out });
        hiss(t + 2.7, { gain: 0.03, attack: 1.4, decay: 3.6, from: 700, to: 5200, q: 1.4, out });
      } else if (name === "robot") {
        glide(880, 1320, t + 0.95, 0.1, { gain: 0.05, out });
        glide(1180, 1760, t + 1.1, 0.13, { gain: 0.05, out });
        [[1.65, 740, 990], [1.83, 990, 830], [2, 830, 1240]].forEach(([when, a, b]) => glide(a, b, t + when, 0.14, { gain: 0.045, type: "triangle", out }));
      } else if (name === "city") {
        for (let i = 0; i < 20; i += 1) {
          const when = t + 0.85 + i * 0.25;
          hiss(when, { gain: 0.05, decay: 0.018, from: 2600, q: 4, pan: i / 12 - 0.8, out });
          bell(LADDER[i % 10] + (i > 9 ? 12 : 0), onGrid(1, when), { gain: 0.02, decay: 0.7, pan: i / 12 - 0.8, out });
        }
      } else if (name === "stage") {
        [0.7, 1.02, 1.3].forEach((when, i) => {
          hiss(t + when, { gain: 0.1, decay: 0.03, from: 1500, q: 2, out });
          thump(t + when, i === 2 ? 0.4 : 0.16, 120, 48, i === 2 ? 0.8 : 0.2, out);
        });
      }
    },
    // The camera pulls back: everything swells, then resolves as the headline lands.
    reveal(landing) {
      if (!isReady()) return;
      const t = now();
      LAYERS.forEach((name) => toLayer(name, 1, 3));
      const out = send(1);
      hiss(t, { gain: 0.05, attack: landing * 0.9, decay: 0.7, from: 240, to: 5200, q: 0.5, out });
      finale = t + landing;
      const chord = [38, 50, 57, 62, 66, 69, 74, 78, 81];
      thump(finale, 0.55, 96, 34, 1.9, out);
      chord.forEach((note, i) => bell(note + (i > 2 ? 12 : 0), finale + i * 0.045, { gain: 0.055, decay: 5, pan: (i - 4) * 0.16, out }));
      pad([50, 57, 62, 66, 76], finale, 6, { gain: 0.05, cutoff: 900, open: 2600, attack: 0.25, out });
      // Then it settles: music box, air and a quiet pulse.
      [["arm", 0.28], ["stage", 0.3], ["city", 0.65], ["drone", 0.8], ["robot", 0.7]].forEach(([name, value]) => {
        layers[name].gain.setTargetAtTime(value, finale + 4, 2.2);
      });
    },
    stop() {
      window.clearInterval(timer);
      if (audio) audio.suspend?.();
    },
  };
  return api;
}
