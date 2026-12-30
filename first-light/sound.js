// The score: a choir of men, without instruments or drums. It is one piece in six layers that play in step on the same four
// chords. It starts with a hum and gains one layer for each thing that wakes up. The single notes and chords that answer the
// visitor are sung too, always in time and in key. build_choir.py composes and sings all of it.
// Everything else is a sound of the world, made here as it happens: the match, the ember, a motor, a robot, a cat.

const BEAT = 60 / 76;
const STEP = BEAT / 4;
const CHORD_STEPS = 32; // two bars
const LAYERS = ["base", "arm", "drone", "robot", "city", "passport"];
const LOOP = 64 * BEAT; // sixteen bars
const LEAD = 0.3; // the files begin a little before the first beat, and end a little after the last
const DIR = new URL("./audio/", import.meta.url).href;
// Where each note and chord sits in calls.mp3: start and length in seconds. The voice lands on its note a breath later.
const BREATH = 0.06;
const CALLS = {
  u50: [0, 1.9], u52: [1.95, 1.9], u54: [3.9, 1.9], u57: [5.85, 1.9], u59: [7.8, 1.9], u62: [9.75, 1.9], u64: [11.7, 1.9], u66: [13.65, 1.9], u69: [15.6, 1.9], u71: [17.55, 1.9],
  a57: [19.5, 2.3], a62: [21.85, 2.3], a66: [24.2, 2.3], a69: [26.55, 2.3],
  chord0: [28.9, 4.6], chord1: [33.55, 4.6], chord2: [38.2, 4.6], chord3: [42.85, 4.6], finale: [47.5, 10],
};
const LADDER = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71]; // up, and then down again
const rung = (i) => LADDER[LADDER.length - 1 - Math.abs((i % (2 * LADDER.length - 2)) - LADDER.length + 1)];

export function createSound() {
  let audio = null;
  let muted = false;
  let master;
  let dry;
  let wet;
  let noise;
  let layers = {};
  let startAt = 0;
  let timer = 0;
  let ladder = 0;
  let awake = []; // the layers that have woken up, in order
  let crackle = 0;
  let nextCrackle = 0;

  // ---------- The choir
  // The files are fetched one after another while the page loads, the ones that are heard first in front.
  const files = {};
  const buffers = {};
  const playing = {};
  const fetchVoices = () => {
    let before = Promise.resolve();
    ["base", "calls", ...LAYERS.slice(1)].forEach((name) => {
      files[name] ??= before.then(async () => {
        const response = await fetch(`${DIR}${name}.mp3`);
        if (!response.ok) throw new Error(`${name}.mp3: ${response.status}`);
        return response.arrayBuffer();
      });
      before = files[name].catch(() => { delete files[name]; }); // it is tried again with the next "Enter"
    });
  };
  const decodeVoices = () => {
    fetchVoices();
    const context = audio;
    return Promise.all(Object.entries(files).map(async ([name, file]) => {
      if (buffers[name]) return;
      try {
        buffers[name] = await context.decodeAudioData((await file).slice(0));
        if (LAYERS.includes(name)) launch(name, now());
      } catch { /* without this voice the others still sing */ }
    }));
  };
  // A layer joins in the middle of the piece wherever the others are.
  const launch = (name, at) => {
    if (!buffers[name] || !startAt) return;
    const from = Math.max(at, now() + 0.03, startAt);
    const old = playing[name];
    if (old) {
      old.gain.gain.setTargetAtTime(0, from - 0.02, 0.12);
      old.source.stop(from + 1);
    }
    const source = audio.createBufferSource();
    source.buffer = buffers[name];
    source.loop = true;
    source.loopStart = LEAD;
    source.loopEnd = LEAD + LOOP;
    const gain = audio.createGain();
    source.connect(gain).connect(layers[name]);
    source.start(from, LEAD + ((from - startAt) % LOOP));
    playing[name] = { source, gain };
  };
  const call = (name, at, { gain = 0.5, length = CALLS[name][1], pan = 0 } = {}) => {
    if (!buffers.calls) return;
    const source = audio.createBufferSource();
    source.buffer = buffers.calls;
    const level = audio.createGain();
    level.gain.setValueAtTime(gain, at);
    if (length < CALLS[name][1]) level.gain.setTargetAtTime(0, at + length * 0.6, length * 0.16);
    place(source.connect(level), master, pan);
    source.start(Math.max(now(), at - BREATH), CALLS[name][0], length + BREATH);
  };

  // Everything slow is worked out while the page loads, so nothing stutters on "Enter".
  const HALL = 148000;
  let hallData = null;
  let noiseData = null;
  const prepare = () => {
    fetchVoices();
    prepareNoise();
  };
  const prepareNoise = () => {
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
    if (!hallData) prepareNoise();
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
      level.connect(master); // it was sung in a hall of its own
      return [name, level];
    }));
  };

  // ---------- The sounds of the world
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
  const send = (value) => {
    const bus = audio.createGain();
    bus.connect(dry);
    const level = audio.createGain();
    level.gain.value = value;
    bus.connect(level).connect(wet);
    return bus;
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
  // Which of the four chords a moment falls on. The last beat of a chord already belongs to the next one.
  const chordAt = (at) => Math.floor(Math.max(0, at + BEAT - startAt) / (STEP * CHORD_STEPS)) % 4;

  const pump = (until) => {
    // The ember crackles more when it moves.
    while (nextCrackle < until) {
      if (nextCrackle >= now()) hiss(nextCrackle, { gain: 0.004 + Math.random() * 0.012 * (0.35 + crackle), decay: 0.006 + Math.random() * 0.018, from: 1800 + Math.random() * 4200, q: 2.5, pan: Math.random() - 0.5 });
      nextCrackle = Math.max(nextCrackle, now()) + (0.05 + Math.random() * 0.34) / (0.45 + crackle * 1.6);
    }
  };

  const fade = (seconds = 0.4) => {
    if (!master) return;
    master.gain.cancelScheduledValues(now());
    master.gain.setTargetAtTime(muted ? 0 : 1, now(), seconds / 3);
  };
  const tick = () => isReady() && audio.state === "running" && pump(now() + 0.28);
  const isReady = () => Boolean(master) && startAt > 0;

  const begin = () => {
    if (!master) setup();
    startAt = now() + 1.1;
    nextCrackle = now() + 0.5;
    ladder = 0;
    awake = [];
    LAYERS.forEach((name) => toLayer(name, name === "base" ? 0.55 : 0, name === "base" ? 5 : 1.2));
    LAYERS.forEach((name) => launch(name, startAt));
    const voices = decodeVoices();
    fade(0.2);
    // Strike the match.
    const at = now() + 0.05;
    const out = send(0.5);
    hiss(at, { gain: 0.16, attack: 0.02, decay: 0.42, from: 5200, to: 1400, q: 0.8, out });
    hiss(at + 0.14, { gain: 0.07, attack: 0.2, decay: 1.5, from: 900, to: 260, q: 0.5, out });
    hiss(at + 0.08, { gain: 0.2, attack: 0.05, decay: 0.9, type: "lowpass", from: 190, to: 60, q: 0.4, out });
    return voices;
  };

  const api = {
    prepare,
    // Browsers only allow sound after a click or a key press, which is what "Enter" is for.
    // With a context of its own, for example an offline one, it answers when all voices are ready.
    start(context) {
      if (!audio) {
        const Context = window.AudioContext ?? window.webkitAudioContext;
        if (!context && !Context) return;
        audio = context ?? new Context({ latencyHint: "interactive" });
      }
      audio.resume?.()?.catch?.(() => {});
      // The browser only needs the context itself inside the click. The rest waits for a frame.
      if (context) return begin();
      window.clearInterval(timer);
      window.setTimeout(begin, 50);
      timer = window.setInterval(tick, 60);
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
    // A lamp or a house: the next note up a scale, on the beat
    touch(kind) {
      if (!isReady()) return;
      const at = onGrid(1, now() + BREATH);
      const out = send(0.8);
      const note = `u${rung(ladder)}`;
      ladder += 1;
      if (kind === "lamp") call(note, at, { gain: 0.42, pan: (ladder % 3 - 1) * 0.35 });
      else if (kind === "house") call(note, at, { gain: 0.6, pan: (ladder % 3 - 1) * 0.35 });
      else if (kind === "boat") {
        glide(420, 880, at, 0.12, { gain: 0.07, out });
        glide(620, 1240, at + 0.14, 0.1, { gain: 0.045, out });
        call(note, at + STEP * 2, { gain: 0.4 });
      } else if (kind === "mill") {
        // The sails go round: four slow breaths of wind
        for (let i = 0; i < 4; i += 1) hiss(at + i * STEP * 3, { gain: 0.05, attack: 0.16, decay: 0.3, from: 420, to: 240, q: 1.2, pan: i % 2 ? 0.3 : -0.3, out });
      } else if (kind === "cat") {
        glide(520, 760, at, 0.16, { gain: 0.03, type: "triangle", cutoff: 1500, out });
        glide(760, 480, at + 0.15, 0.26, { gain: 0.034, type: "triangle", cutoff: 1300, out });
      }
    },
    wake(name) {
      if (!isReady()) return;
      const at = onGrid(2, now() + BREATH);
      const out = send(0.9);
      hiss(at, { gain: 0.035, attack: 0.5, decay: 1.6, from: 500, to: 3800, q: 0.6, out });
      call(`chord${chordAt(at)}`, at, { gain: 0.8 });
      // The new voices sing out, and those before them step back to make room.
      toLayer(name, 1, 2.6, onGrid(8, at));
      awake.forEach((other) => toLayer(other, 0.5, 4));
      awake.push(name);
      // The ground under it all grows a little with every light.
      toLayer("base", 0.6 + awake.length * 0.04, 3);
      const t = now();
      if (name === "arm") {
        glide(70, 164, t + 0.1, 0.9, { gain: 0.03, type: "sawtooth", cutoff: 620, out });
        glide(150, 96, t + 1.05, 0.55, { gain: 0.024, type: "sawtooth", cutoff: 560, out });
        [57, 62, 66, 69, 66, 69].forEach((note, i) => call(`a${note}`, onGrid(1, t + 1.75 + i * 0.74), { gain: 0.42, length: 1.3, pan: i % 2 ? 0.3 : -0.3 }));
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
          if (i % 2 === 0) call(`u${rung(i / 2)}`, onGrid(1, when), { gain: 0.3, length: 0.8, pan: i / 12 - 0.8 });
        }
      } else if (name === "passport") {
        // The turntable starts, then a note for each quarter of the circle, and a chord as it closes.
        glide(58, 116, t + 0.1, 1.5, { gain: 0.026, type: "sawtooth", cutoff: 420, attack: 0.4, out });
        [57, 62, 66, 69].forEach((note, i) => call(`a${note}`, onGrid(1, t + 0.9 + i * 0.75), { gain: 0.45, length: 1.5, pan: [0, 0.4, 0, -0.4][i] }));
        const closing = onGrid(1, t + 3.9);
        call(`chord${chordAt(closing)}`, closing, { gain: 0.6 });
      }
    },
    // The camera pulls back: everything swells, then resolves as the headline lands.
    reveal(landing) {
      if (!isReady()) return;
      const t = now();
      LAYERS.forEach((name) => toLayer(name, 0.78, 3));
      const out = send(1);
      hiss(t, { gain: 0.05, attack: landing * 0.9, decay: 0.7, from: 240, to: 5200, q: 0.5, out });
      // The piece starts again on its home chord, exactly when the headline lands.
      const finale = t + landing;
      startAt = finale;
      LAYERS.forEach((name) => launch(name, finale));
      call("finale", finale, { gain: 0.85 });
      // Then it settles: the tune, the air and a quiet pulse.
      [["arm", 0.25], ["passport", 0.25], ["city", 0.4], ["drone", 0.6], ["robot", 0.8]].forEach(([name, value]) => {
        layers[name].gain.setTargetAtTime(value, finale + 4, 2.2);
      });
    },
  };
  return api;
}
