import type { CueName } from "./cues";

/**
 * Every sound of the camp, made from oscillators and noise. Each voice builds its own small graph
 * into `out`, starts it at `t` and lets it stop itself.
 */
export type Voice = (ac: AudioContext, out: AudioNode, t: number, ms: number) => void;

let white: AudioBuffer | null = null;

/** Two seconds of white noise, made once and read from any offset. */
function noiseBuffer(ac: AudioContext): AudioBuffer {
  if (white && white.sampleRate === ac.sampleRate) return white;
  const length = ac.sampleRate * 2;
  white = ac.createBuffer(1, length, ac.sampleRate);
  const data = white.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return white;
}

interface Shape {
  readonly peak: number;
  readonly attack?: number;
  readonly length: number;
}

function envelope(ac: AudioContext, t: number, { peak, attack = 0.005, length }: Shape): GainNode {
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(peak, t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + length);
  return env;
}

interface Filtered {
  readonly type: BiquadFilterType;
  readonly frequency: number;
  readonly to?: number;
  readonly q?: number;
}

function noise(ac: AudioContext, out: AudioNode, t: number, shape: Shape, filter: Filtered) {
  const source = ac.createBufferSource();
  source.buffer = noiseBuffer(ac);
  const biquad = ac.createBiquadFilter();
  biquad.type = filter.type;
  biquad.Q.value = filter.q ?? 1;
  biquad.frequency.setValueAtTime(filter.frequency, t);
  if (filter.to) biquad.frequency.exponentialRampToValueAtTime(filter.to, t + shape.length);
  source
    .connect(biquad)
    .connect(envelope(ac, t, shape))
    .connect(out);
  source.start(t, Math.random());
  source.stop(t + shape.length + 0.05);
}

function tone(
  ac: AudioContext,
  out: AudioNode,
  t: number,
  shape: Shape,
  { type = "sine", from, to }: { type?: OscillatorType; from: number; to?: number },
) {
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + shape.length);
  osc.connect(envelope(ac, t, shape)).connect(out);
  osc.start(t);
  osc.stop(t + shape.length + 0.05);
}

/** Karplus-Strong: a burst of noise fed back through a one-sample average, read as a string. */
function pluck(ac: AudioContext, out: AudioNode, t: number, frequency: number, seconds: number) {
  const rate = ac.sampleRate;
  const period = Math.round(rate / frequency);
  const length = Math.round(rate * seconds);
  const buffer = ac.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1;
  for (let i = period; i < length; i++) {
    data[i] = 0.996 * 0.5 * (data[i - period] + data[i - period + 1]);
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.connect(envelope(ac, t, { peak: 0.5, attack: 0.002, length: seconds })).connect(out);
  source.start(t);
}

/** G, C, D, G: open chords, low string to high. */
const CHORDS = [
  [196, 247, 294, 392, 494, 784],
  [131, 165, 196, 262, 330, 523],
  [147, 220, 294, 370, 440, 587],
  [196, 247, 294, 392, 494, 784],
];
const BAR_SECONDS = 0.7;

function strum(ac: AudioContext, out: AudioNode, t: number, chord: readonly number[], up = false) {
  const strings = up ? [...chord].reverse().slice(0, 4) : chord;
  strings.forEach((frequency, index) => pluck(ac, out, t + index * 0.018, frequency, 1.4));
}

/** A short song strummed for as long as the moment lasts: down, down-up on each chord. */
export function synthSong(ac: AudioContext, out: AudioNode, t: number, ms: number) {
  const bars = Math.max(1, Math.floor(ms / 1000 / BAR_SECONDS));
  for (let bar = 0; bar < bars; bar++) {
    const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
    const at = t + bar * BAR_SECONDS;
    strum(ac, out, at, chord);
    strum(ac, out, at + BAR_SECONDS * 0.5, chord);
    strum(ac, out, at + BAR_SECONDS * 0.75, chord, true);
  }
}

function honk(ac: AudioContext, out: AudioNode, t: number) {
  const formant = ac.createBiquadFilter();
  formant.type = "bandpass";
  formant.frequency.value = 1100;
  formant.Q.value = 2;
  formant.connect(out);
  for (const offset of [0, 0.24]) {
    tone(
      ac,
      formant,
      t + offset,
      { peak: 0.9, attack: 0.02, length: 0.2 },
      {
        type: "sawtooth",
        from: 420,
        to: 340,
      },
    );
  }
}

function laugh(ac: AudioContext, out: AudioNode, t: number) {
  const formant = ac.createBiquadFilter();
  formant.type = "bandpass";
  formant.frequency.value = 800;
  formant.Q.value = 3;
  formant.connect(out);
  for (let ha = 0; ha < 4; ha++) {
    const at = t + ha * 0.16;
    tone(
      ac,
      formant,
      at,
      { peak: 0.5, attack: 0.01, length: 0.11 },
      {
        type: "sawtooth",
        from: 240 - ha * 12,
        to: 200 - ha * 12,
      },
    );
    noise(ac, out, at, { peak: 0.05, length: 0.08 }, { type: "bandpass", frequency: 1600 });
  }
}

function meow(ac: AudioContext, out: AudioNode, t: number) {
  const formant = ac.createBiquadFilter();
  formant.type = "bandpass";
  formant.Q.value = 3;
  formant.frequency.setValueAtTime(800, t);
  formant.frequency.linearRampToValueAtTime(1200, t + 0.15);
  formant.frequency.linearRampToValueAtTime(600, t + 0.5);
  formant.connect(out);
  const osc = ac.createOscillator();
  osc.frequency.setValueAtTime(500, t);
  osc.frequency.linearRampToValueAtTime(750, t + 0.12);
  osc.frequency.linearRampToValueAtTime(350, t + 0.6);
  osc.connect(envelope(ac, t, { peak: 0.6, attack: 0.05, length: 0.65 })).connect(formant);
  osc.start(t);
  osc.stop(t + 0.7);
}

function purr(ac: AudioContext, out: AudioNode, t: number) {
  const throb = ac.createGain();
  throb.gain.value = 0.5;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 24;
  const depth = ac.createGain();
  depth.gain.value = 0.5;
  lfo.connect(depth).connect(throb.gain);
  throb.connect(out);
  noise(
    ac,
    throb,
    t,
    { peak: 0.5, attack: 0.15, length: 1.1 },
    { type: "lowpass", frequency: 220 },
  );
  lfo.start(t);
  lfo.stop(t + 1.2);
}

function chime(notes: readonly number[], gap: number, peak = 0.25): Voice {
  return (ac, out, t) =>
    notes.forEach((from, index) => {
      tone(ac, out, t + index * gap, { peak, length: 0.6 }, { from });
      tone(ac, out, t + index * gap, { peak: peak / 4, length: 0.4 }, { from: from * 3 });
    });
}

/** Each sad note a step lower than the last: A, F, D, then round again. */
const SAD = [220, 175, 147];
let sadNotes = 0;

/** The chime of an ending's card turning over. */
export const synthEnding = chime([523, 659, 784, 1047], 0.11, 0.2);

export const VOICES: Record<CueName, Voice> = {
  step: (ac, out, t) =>
    noise(ac, out, t, { peak: 0.16, length: 0.06 }, { type: "lowpass", frequency: 700 }),
  chop: (ac, out, t) => {
    tone(ac, out, t, { peak: 0.7, length: 0.18 }, { from: 190, to: 80 });
    noise(ac, out, t, { peak: 0.5, length: 0.08 }, { type: "bandpass", frequency: 900, q: 2 });
  },
  rustle: (ac, out, t) => {
    for (let shake = 0; shake < 3; shake++) {
      noise(
        ac,
        out,
        t + shake * 0.11,
        { peak: 0.25, attack: 0.03, length: 0.12 },
        {
          type: "bandpass",
          frequency: 2600 + shake * 400,
          q: 0.8,
        },
      );
    }
  },
  flap: (ac, out, t) => {
    for (let beat = 0; beat < 4; beat++) {
      noise(
        ac,
        out,
        t + beat * 0.07,
        { peak: 0.3, length: 0.06 },
        {
          type: "bandpass",
          frequency: 1200,
        },
      );
    }
  },
  dig: (ac, out, t) => {
    noise(ac, out, t, { peak: 0.45, length: 0.16 }, { type: "lowpass", frequency: 1400, to: 500 });
    tone(ac, out, t, { peak: 0.3, length: 0.1 }, { from: 110, to: 70 });
  },
  thud: (ac, out, t) => {
    tone(ac, out, t, { peak: 0.6, length: 0.16 }, { from: 120, to: 55 });
    noise(ac, out, t, { peak: 0.3, length: 0.1 }, { type: "lowpass", frequency: 450 });
  },
  strike: (ac, out, t) => {
    noise(ac, out, t, { peak: 0.4, length: 0.12 }, { type: "highpass", frequency: 2500, to: 5000 });
    noise(
      ac,
      out,
      t + 0.1,
      { peak: 0.2, attack: 0.04, length: 0.35 },
      {
        type: "bandpass",
        frequency: 700,
        to: 1600,
      },
    );
  },
  whoosh: (ac, out, t) =>
    noise(
      ac,
      out,
      t,
      { peak: 0.45, attack: 0.15, length: 0.7 },
      {
        type: "bandpass",
        frequency: 300,
        to: 1800,
        q: 0.7,
      },
    ),
  hiss: (ac, out, t) =>
    noise(
      ac,
      out,
      t,
      { peak: 0.35, attack: 0.03, length: 1.1 },
      {
        type: "highpass",
        frequency: 3000,
        to: 6000,
      },
    ),
  sputter: (ac, out, t) => {
    for (let pop = 0; pop < 5; pop++) {
      noise(
        ac,
        out,
        t + pop * 0.09 + Math.random() * 0.04,
        { peak: 0.3, length: 0.03 },
        {
          type: "bandpass",
          frequency: 1200 + Math.random() * 2000,
          q: 2,
        },
      );
    }
  },
  splash: (ac, out, t) => {
    noise(ac, out, t, { peak: 0.5, length: 0.35 }, { type: "bandpass", frequency: 1600, to: 600 });
    for (let drop = 0; drop < 4; drop++) {
      tone(
        ac,
        out,
        t + 0.08 + drop * 0.06,
        { peak: 0.12, length: 0.06 },
        {
          from: 600 + Math.random() * 600,
          to: 1400,
        },
      );
    }
  },
  trickle: (ac, out, t) => {
    for (let drop = 0; drop < 8; drop++) {
      tone(
        ac,
        out,
        t + drop * 0.09 + Math.random() * 0.05,
        { peak: 0.1, length: 0.05 },
        {
          from: 500 + Math.random() * 500,
          to: 1200,
        },
      );
    }
  },
  honk: (ac, out, t) => honk(ac, out, t),
  meow: (ac, out, t) => meow(ac, out, t),
  purr: (ac, out, t) => purr(ac, out, t),
  clap: (ac, out, t) => {
    for (let hand = 0; hand < 3; hand++) {
      noise(
        ac,
        out,
        t + hand * 0.18,
        { peak: 0.5, length: 0.05 },
        {
          type: "bandpass",
          frequency: 1800,
          q: 1.5,
        },
      );
    }
  },
  laugh: (ac, out, t) => laugh(ac, out, t),
  clink: (ac, out, t) => {
    tone(ac, out, t, { peak: 0.15, length: 0.25 }, { from: 2600 });
    tone(ac, out, t, { peak: 0.08, length: 0.2 }, { from: 3900 });
  },
  bubble: (ac, out, t) => {
    for (let pop = 0; pop < 5; pop++) {
      tone(ac, out, t + pop * 0.12, { peak: 0.1, length: 0.07 }, { from: 300, to: 700 });
    }
  },
  munch: (ac, out, t) => {
    for (let bite = 0; bite < 3; bite++) {
      noise(
        ac,
        out,
        t + bite * 0.15,
        { peak: 0.25, length: 0.07 },
        {
          type: "bandpass",
          frequency: 2200,
          q: 1.2,
        },
      );
    }
  },
  twinkle: chime([1568, 1976, 2349, 2637, 3136], 0.07, 0.08),
  pitch: (ac, out, t) => {
    noise(
      ac,
      out,
      t,
      { peak: 0.35, attack: 0.08, length: 0.3 },
      {
        type: "lowpass",
        frequency: 500,
      },
    );
    noise(
      ac,
      out,
      t + 0.35,
      { peak: 0.15, length: 0.4 },
      {
        type: "bandpass",
        frequency: 4000,
        q: 3,
      },
    );
  },
  pop: (ac, out, t) => tone(ac, out, t, { peak: 0.2, length: 0.1 }, { from: 700, to: 1200 }),
  heart: chime([660, 880], 0.09, 0.12),
  question: (ac, out, t) => tone(ac, out, t, { peak: 0.15, length: 0.22 }, { from: 480, to: 780 }),
  grumble: (ac, out, t) =>
    tone(
      ac,
      out,
      t,
      { peak: 0.2, attack: 0.03, length: 0.35 },
      {
        type: "sawtooth",
        from: 110,
        to: 90,
      },
    ),
  song: synthSong,
  sadNote: (ac, out, t) => {
    pluck(ac, out, t, SAD[sadNotes % SAD.length], 1.6);
    sadNotes += 1;
  },
};
