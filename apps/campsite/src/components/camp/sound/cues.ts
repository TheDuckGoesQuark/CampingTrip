import type { Clip, Compiled } from "../scene/cinematics/evaluate";
import type { Scene } from "../scene/scene";
import type { Beat, Scheduled, Turn } from "../scene/turn";

export const CUE_NAMES = [
  "step",
  "chop",
  "rustle",
  "flap",
  "dig",
  "thud",
  "strike",
  "whoosh",
  "hiss",
  "sputter",
  "splash",
  "trickle",
  "honk",
  "meow",
  "purr",
  "clap",
  "laugh",
  "clink",
  "bubble",
  "munch",
  "twinkle",
  "pitch",
  "pop",
  "heart",
  "question",
  "grumble",
  "song",
  "sadNote",
] as const;
export type CueName = (typeof CUE_NAMES)[number];

/** A sound, in milliseconds from the start of the turn. */
export interface Cue {
  readonly at: number;
  readonly name: CueName;
  /** How long the moment it sounds over lasts, for the ones that fill one. */
  readonly ms: number;
}

const ANIMALS = new Set(["cat", "goose"]);
const STRIDE_MS = { stroll: 520, walk: 420, hurry: 340, run: 270 } as const;

/** By what a spawned sprite's name starts with. */
const SPAWNED: readonly (readonly [string, CueName])[] = [
  ["clunk", "chop"],
  ["bramble", "rustle"],
  ["squawk", "honk"],
  ["splashRing", "splash"],
  ["fishJump", "splash"],
  ["matchFlare", "strike"],
  ["campfireFlare", "whoosh"],
  ["dustPuff", "thud"],
  ["sittingLog", "thud"],
  ["bridgeStreamLay", "thud"],
  ["axeLying", "thud"],
  ["shovelStuck", "dig"],
  ["holeFill", "trickle"],
  ["streamFill", "trickle"],
  ["noteSad", "sadNote"],
  ["sadNote", "sadNote"],
  ["coffeeCup", "clink"],
  ["mokaPotOnGrill", "clink"],
  ["steam", "bubble"],
  ["fairyLightsLit", "twinkle"],
  ["emoteExclaim", "pop"],
  ["emoteHeart", "heart"],
  ["emoteSparkle", "twinkle"],
];

const ANIMATED: readonly (readonly [string, CueName])[] = [
  ["dig", "dig"],
  ["axe", "chop"],
  ["honk", "honk"],
  ["gooseCatch", "flap"],
  ["clap", "clap"],
  ["laugh", "laugh"],
  ["eat", "munch"],
  ["stir", "clink"],
  ["mug", "clink"],
  ["rummage", "rustle"],
  ["liftOut", "rustle"],
  ["stroke", "purr"],
];

const EMOTED: Readonly<Record<string, CueName>> = {
  emoteExclaim: "pop",
  emoteHeart: "heart",
  emoteQuestion: "question",
  emoteAnger: "grumble",
};

const REDRAWN: Readonly<Record<string, CueName>> = {
  campfireOut: "hiss",
  campfireEmbers: "hiss",
  campfireSputterA: "sputter",
  campfireSputterB: "sputter",
  pondSpill: "splash",
  tentPeekCat: "meow",
};

/** Sounds long enough to fill a looping action once, rather than once a swing. */
const ONCE = new Set<CueName>(["purr", "rustle", "munch"]);

/** How soon the same sound may come again: a flickering sprite would otherwise rattle. */
const GAP_MS: Partial<Record<CueName, number>> = {
  sputter: 1500,
  bubble: 1500,
  twinkle: 1500,
  hiss: 1500,
  meow: 2500,
  heart: 1000,
  splash: 600,
};
const DEFAULT_GAP_MS = 250;

/** Props heavy enough to be heard landing. */
const HEAVY = /log|axe|pot|grill|guitar/i;

const byPrefix = (table: typeof SPAWNED, name: string) =>
  table.find(([prefix]) => name.startsWith(prefix))?.[1] ?? null;

const cue = (at: number, name: CueName, ms = 0): Cue => ({ at, name, ms });

/** A looping action sounds on every other frame, as a dig or a chop lands once a swing. */
function repeated(clip: Clip, name: CueName, every: number): Cue[] {
  const length = clip.end - clip.start;
  const count = Math.max(1, Math.floor(length / every));
  return Array.from({ length: count }, (_, beat) => cue(clip.start + beat * every, name));
}

function cuesOfClip(clip: Clip, spawned: Set<string>): Cue[] {
  const { step } = clip;
  switch (step.do) {
    case "walk": {
      if (ANIMALS.has(step.actor) || clip.end === clip.start) return [];
      return repeated(clip, "step", STRIDE_MS[step.pace]);
    }
    case "animate": {
      const name = byPrefix(ANIMATED, step.animation);
      if (!name) return [];
      const swung = step.loop && !ONCE.has(name);
      return swung ? repeated(clip, name, step.frameMs * 2) : [cue(clip.start, name)];
    }
    case "emote": {
      const name = EMOTED[step.emote];
      return name ? [cue(clip.start, name)] : [];
    }
    case "spawn": {
      const fresh = !spawned.has(step.prop);
      spawned.add(step.prop);
      const name = byPrefix(SPAWNED, step.sprite);
      return fresh && name ? [cue(clip.start, name)] : [];
    }
    case "remove":
      spawned.delete(step.prop);
      return [];
    case "redraw": {
      const name = step.sprite ? REDRAWN[step.sprite] : undefined;
      return name ? [cue(clip.start, name)] : [];
    }
    case "raise":
      return step.id.startsWith("tent") ? [cue(clip.start, "pitch")] : [];
    case "arc":
      return HEAVY.test(step.prop) && clip.end > clip.start ? [cue(clip.end, "thud")] : [];
    default:
      return [];
  }
}

/** What a cinematic sounds like, in the order the sounds start. */
export function cuesOfCinematic(compiled: Compiled): Cue[] {
  const spawned = new Set<string>();
  return compiled.clips.flatMap((clip) => cuesOfClip(clip, spawned)).sort((a, b) => a.at - b.at);
}

/** The gathering plays in his resting pose, with no step of its own to hang the song on. */
const songOf = ({ transition, startsAt, cinematic }: Beat): Cue[] =>
  transition.item === "guitar" && transition.to === "gathering"
    ? [cue(startsAt, "song", cinematic.duration)]
    : [];

function spaced(cues: readonly Cue[]): Cue[] {
  const last = new Map<CueName, number>();
  return cues.filter(({ at, name }) => {
    const before = last.get(name);
    if (name !== "step" && before !== undefined && at - before < (GAP_MS[name] ?? DEFAULT_GAP_MS)) {
      return false;
    }
    last.set(name, at);
    return true;
  });
}

/** Every sound of a turn, its beats and its closing, in the order they start. */
export function cuesOf(turn: Turn): Cue[] {
  const playing: readonly Scheduled[] = turn.closing ? [...turn.beats, turn.closing] : turn.beats;
  const cues = [
    ...turn.beats.flatMap(songOf),
    ...playing.flatMap(({ cinematic, startsAt }) =>
      cuesOfCinematic(cinematic).map((sound) => ({ ...sound, at: sound.at + startsAt })),
    ),
  ].sort((a, b) => a.at - b.at);
  return spaced(cues);
}

/** The cues from `from` up to but not including `to`, so frame after frame hears each once. */
export function cuesBetween(cues: readonly Cue[], from: number, to: number): Cue[] {
  return cues.filter(({ at }) => at >= from && at < to);
}

export interface Ambience {
  readonly birds: number;
  readonly crickets: number;
  readonly rain: number;
  readonly fire: number;
}

export const SILENCE: Ambience = { birds: 0, crickets: 0, rain: 0, fire: 0 };

/** The bed of sound under a scene: birds by day, crickets by night, the rain and the fire. */
export function ambienceOf(scene: Scene): Ambience {
  const dry = 1 - scene.rain;
  return {
    birds: (1 - scene.night) * dry,
    crickets: scene.night * dry,
    rain: scene.rain,
    fire: scene.glow ? 1 : 0,
  };
}
