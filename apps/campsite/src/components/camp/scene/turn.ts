import { apply, type Camp, play, type Transition } from "../engine/rules";
import { cinematicFor } from "./cinematics";
import { claimsOf, type Compiled } from "./cinematics/evaluate";
import { type Scene, sceneOf, sceneOfBeats } from "./scene";

/** One transition of a turn, with the cinematic that shows it. */
export interface Beat {
  readonly transition: Transition;
  readonly cinematic: Compiled;
  /** Milliseconds from the start of the turn. */
  readonly startsAt: number;
  readonly endsAt: number;
}

/** The latest press as it plays: each of its transitions as a cinematic, side by side where they can be. */
export interface Turn {
  readonly camp: Camp;
  /** The camp before the press. */
  readonly from: Camp;
  /** In the order they are judged to have happened, which is not the order they start. */
  readonly beats: readonly Beat[];
  readonly duration: number;
}

const is = (transition: Transition, item: string, to: string) =>
  transition.item === item && transition.to === to;

/** What the crowd's arrival brings with it: these close the gathering instead of following it. */
const comesWithTheCrowd = (transition: Transition) =>
  is(transition, "tent", "full") || is(transition, "moka", "shared");

function overlap(a: Compiled, b: Compiled): boolean {
  const mine = claimsOf(a);
  const theirs = claimsOf(b);
  const shared = <T>(one: ReadonlySet<T>, other: ReadonlySet<T>) =>
    [...one].some((entry) => other.has(entry));
  return shared(mine.movers, theirs.movers) || shared(mine.scenery, theirs.scenery);
}

/** Starts each cinematic as soon as every earlier one it shares a claim with has ended. */
function pack(cinematics: readonly Compiled[], from: number): { start: number; end: number }[] {
  const slots: { start: number; end: number }[] = [];
  cinematics.forEach((cinematic, index) => {
    const waits = slots.filter((_, earlier) => overlap(cinematics[earlier], cinematic));
    const start = Math.max(from, ...waits.map((slot) => slot.end));
    slots[index] = { start, end: start + cinematic.duration };
  });
  return slots;
}

/**
 * The pressed item's cinematic plays first and alone, then the rest side by side. A gathering
 * is the exception: it plays last, and what the crowd brings plays out over its final seconds.
 */
export function turnOf(camp: Camp): Turn {
  const from = play(camp.placed.slice(0, -1));
  const [pressed, ...grown] = camp.lastTurn;
  if (!pressed) return { camp, from, beats: [], duration: 0 };

  const finale = is(pressed, "guitar", "gathering");
  const closing = finale ? grown.filter(comesWithTheCrowd) : [];
  const others = grown.filter((transition) => !closing.includes(transition));
  const order = finale ? [...others, pressed, ...closing] : [pressed, ...others];

  let before = from;
  const compiled = order.map((transition) => {
    const after = apply(before, transition);
    const cinematic = cinematicFor(transition, { before, after, turnStart: from });
    before = after;
    return cinematic;
  });

  const lead = compiled[order.indexOf(pressed)];
  const side = compiled.slice(finale ? 0 : 1, finale ? others.length : undefined);
  const packed = pack(side, finale ? 0 : lead.duration);
  const leadStart = finale ? Math.max(0, ...packed.map((slot) => slot.end)) : 0;
  const leadEnd = leadStart + lead.duration;

  const beats = order.map((transition, index): Beat => {
    const cinematic = compiled[index];
    if (transition === pressed) {
      return { transition, cinematic, startsAt: leadStart, endsAt: leadEnd };
    }
    if (closing.includes(transition)) {
      const startsAt = Math.max(leadStart, leadEnd - cinematic.duration);
      return { transition, cinematic, startsAt, endsAt: startsAt + cinematic.duration };
    }
    const { start, end } = packed[side.indexOf(cinematic)];
    return { transition, cinematic, startsAt: start, endsAt: end };
  });
  return { camp, from, beats, duration: Math.max(...beats.map((beat) => beat.endsAt)) };
}

/** The scene `elapsed` milliseconds into a turn, and the settled camp once it is over. */
export function sceneAt(turn: Turn, elapsed: number, clock: number): Scene {
  if (elapsed >= turn.duration) return sceneOf(turn.camp, clock);
  const started = turn.beats.filter((beat) => beat.startsAt <= elapsed);
  const playing = started.map(({ cinematic, startsAt }) => ({
    cinematic,
    time: elapsed - startsAt,
  }));
  return sceneOfBeats(turn.from, clock, playing);
}
