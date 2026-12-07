import { asset } from "../../../utils/assetPath";
import type { Ambience, CueName } from "./cues";

/**
 * A CC0 field recording and where it sits in the mix. `active` is its mean level while it sounds
 * and `peak` its loudest sample, in dBFS from ffmpeg's volumedetect, with silence below -45 dB
 * trimmed for the one-shots and none for the beds. `target` is the mean level it is turned to.
 */
export interface Sample {
  readonly files: readonly string[];
  readonly active: number;
  readonly peak: number;
  readonly target: number;
  /** Playback rates to take in turn, so one plucked note can fall in steps. */
  readonly rates?: readonly number[];
}

const camp = (...names: string[]) => names.map((name) => asset(`audio/camp/${name}.mp3`));

/** Every cue with a recording; the rest, and any whose file fails to load, are synthesised. */
export const SAMPLES: Partial<Record<CueName, Sample>> = {
  step: {
    files: camp("step-1", "step-2", "step-3", "step-4"),
    active: -21.1,
    peak: 0,
    target: -34,
  },
  chop: { files: camp("chop"), active: -23.8, peak: -0.5, target: -24 },
  thud: { files: camp("thud"), active: -23.5, peak: -7, target: -27 },
  dig: { files: camp("dig"), active: -23.1, peak: 0, target: -27 },
  pitch: { files: camp("pitch"), active: -28.6, peak: -7.2, target: -27 },
  strike: { files: camp("strike"), active: -32.1, peak: 0, target: -27 },
  whoosh: { files: camp("whoosh"), active: -17.6, peak: -4, target: -25 },
  sputter: { files: camp("sputter"), active: -36.6, peak: -16.4, target: -31 },
  hiss: { files: camp("hiss"), active: -13.7, peak: 0, target: -25 },
  splash: { files: camp("splash"), active: -33.8, peak: -15.2, target: -27 },
  trickle: { files: camp("trickle"), active: -26.4, peak: -7.2, target: -31 },
  honk: { files: camp("honk"), active: -32.8, peak: -19.3, target: -24 },
  flap: { files: camp("flap"), active: -42, peak: -16, target: -29 },
  meow: { files: camp("meow"), active: -26.6, peak: -10.3, target: -26 },
  purr: { files: camp("purr"), active: -39.2, peak: -29, target: -31 },
  clap: { files: camp("clap"), active: -19.8, peak: -0.9, target: -28 },
  laugh: { files: camp("laugh"), active: -31.3, peak: -11.3, target: -27 },
  clink: { files: camp("clink"), active: -19.5, peak: -3.9, target: -29 },
  bubble: { files: camp("bubble"), active: -37, peak: -13.6, target: -33 },
  munch: { files: camp("munch"), active: -23.3, peak: -2.6, target: -30 },
  twinkle: { files: camp("twinkle"), active: -11.1, peak: 0, target: -30 },
  pop: { files: camp("pop"), active: -16.3, peak: 0, target: -30 },
  heart: { files: camp("heart"), active: -16.6, peak: -3.1, target: -29 },
  question: { files: camp("question"), active: -12, peak: -1.3, target: -29 },
  grumble: { files: camp("grumble"), active: -15.4, peak: -1.2, target: -29 },
  sadNote: {
    files: camp("sadNote"),
    active: -22.7,
    peak: -3.3,
    target: -25,
    rates: [1, 175 / 220, 147 / 220],
  },
};

/** The beds, looped: the fire is the same recording the campfire on the loading screen plays. */
export const BEDS: Record<keyof Ambience, Sample> = {
  birds: { files: camp("birds"), active: -47.9, peak: -17.5, target: -40 },
  crickets: { files: camp("crickets"), active: -26.9, peak: -11.1, target: -42 },
  rain: { files: camp("rain"), active: -54.2, peak: -30.3, target: -36 },
  fire: { files: [asset("audio/ambience/campfire.mp3")], active: -39.8, peak: -1.6, target: -42 },
};

/** Turned to its target, but never so far up that its peak would clip. */
export const gainOf = ({ active, peak, target }: Sample): number =>
  Math.min(target - active, -1 - peak);
