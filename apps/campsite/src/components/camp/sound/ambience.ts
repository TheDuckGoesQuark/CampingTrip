import type { Ambience } from "./cues";

/** Each layer's level when its share of the scene is whole. */
const LEVELS: Ambience = { birds: 0.12, crickets: 0.05, rain: 0.22, fire: 0.25 };
const GLIDE_SECONDS = 0.4;
const TICK_MS = 100;
const LAYERS = Object.keys(LEVELS) as (keyof Ambience)[];

export interface Bed {
  set(ambience: Ambience): void;
  stop(): void;
}

function loop(ac: AudioContext, seconds: number, brown: boolean): AudioBufferSourceNode {
  const length = ac.sampleRate * seconds;
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = brown ? last * 3.5 : white;
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function filtered(ac: AudioContext, type: BiquadFilterType, frequency: number): BiquadFilterNode {
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  return filter;
}

function blip(ac: AudioContext, out: AudioNode, t: number, from: number, to: number, ms: number) {
  const osc = ac.createOscillator();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.4, t + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  osc.connect(env).connect(out);
  osc.start(t);
  osc.stop(t + ms / 1000 + 0.02);
}

/**
 * The camp's bed of sound, one gain per layer: rain and the body of the fire are looped noise,
 * birdsong, crickets and the fire's crackle are scheduled a tick ahead while their layer is up.
 */
export function startBed(ac: AudioContext, out: AudioNode): Bed {
  const gains = Object.fromEntries(
    LAYERS.map((layer) => {
      const gain = ac.createGain();
      gain.gain.value = 0;
      gain.connect(out);
      return [layer, gain];
    }),
  ) as Record<keyof Ambience, GainNode>;
  let levels: Ambience = { birds: 0, crickets: 0, rain: 0, fire: 0 };

  const rain = loop(ac, 4, false);
  rain
    .connect(filtered(ac, "lowpass", 1400))
    .connect(filtered(ac, "highpass", 300))
    .connect(gains.rain);
  const fire = loop(ac, 4, true);
  fire.connect(filtered(ac, "lowpass", 400)).connect(gains.fire);
  rain.start();
  fire.start();

  const tick = () => {
    const t = ac.currentTime;
    if (levels.fire > 0.02) {
      for (let crackle = 0; crackle < 2; crackle++) {
        if (Math.random() < 0.6) blip(ac, gains.fire, t + Math.random() * 0.1, 2400, 900, 25);
      }
    }
    if (levels.birds > 0.02 && Math.random() < 0.18) {
      const pitch = 2600 + Math.random() * 1600;
      const notes = 2 + Math.floor(Math.random() * 3);
      for (let note = 0; note < notes; note++) {
        blip(ac, gains.birds, t + note * 0.09, pitch, pitch * 1.3, 70);
      }
    }
    if (levels.crickets > 0.02 && Math.random() < 0.5) {
      for (let pulse = 0; pulse < 3; pulse++) {
        blip(ac, gains.crickets, t + pulse * 0.03, 4400, 4300, 18);
      }
    }
  };
  const timer = setInterval(tick, TICK_MS);

  return {
    set(next) {
      levels = next;
      const t = ac.currentTime;
      for (const layer of LAYERS) {
        const gain = gains[layer].gain;
        gain.cancelScheduledValues(t);
        gain.setValueAtTime(gain.value, t);
        gain.linearRampToValueAtTime(next[layer] * LEVELS[layer], t + GLIDE_SECONDS);
      }
    },
    stop() {
      clearInterval(timer);
      const t = ac.currentTime;
      for (const layer of LAYERS) {
        gains[layer].gain.cancelScheduledValues(t);
        gains[layer].gain.setValueAtTime(gains[layer].gain.value, t);
        gains[layer].gain.linearRampToValueAtTime(0, t + GLIDE_SECONDS);
      }
      setTimeout(
        () => {
          rain.stop();
          fire.stop();
          for (const layer of LAYERS) gains[layer].disconnect();
        },
        GLIDE_SECONDS * 1000 + 100,
      );
    },
  };
}
