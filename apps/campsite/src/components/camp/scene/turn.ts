import { apply, type Camp, guards, isFinished, play, type Transition } from "../engine/rules";
import { cinematicFor } from "./cinematics";
import type { Compiled } from "./cinematics/evaluate";
import { nightfall } from "./cinematics/nightfall";
import { type Scene, sceneOf } from "./scene";

/** A cinematic in its place in the turn. */
export interface Scheduled {
  readonly cinematic: Compiled;
  /** Milliseconds from the start of the turn. */
  readonly startsAt: number;
  readonly endsAt: number;
}

/** One transition of a turn, with the cinematic that shows it. */
export interface Beat extends Scheduled {
  readonly transition: Transition;
}

/** The latest press as it plays: each of its transitions as a cinematic, one after another. */
export interface Turn {
  readonly camp: Camp;
  /** The camp before the press. */
  readonly from: Camp;
  /** In the order they play. */
  readonly beats: readonly Beat[];
  /** Night falling after the beats, on the press that ends a game by day. */
  readonly closing: Scheduled | null;
  readonly duration: number;
}

const is = (transition: Transition, item: string, to: string) =>
  transition.item === item && transition.to === to;

/** What the crowd's arrival brings with it, which cannot play until the crowd is here. */
const comesWithTheCrowd = (transition: Transition) =>
  is(transition, "tent", "full") || is(transition, "moka", "shared");

/**
 * The pressed item first, then what grew: but an axe with no way across waits for the river that
 * bars it, and a gathering waits for all but what the crowd brings.
 */
function inOrder([pressed, ...grown]: readonly Transition[]): Transition[] {
  if (is(pressed, "axe", "idle")) {
    const river = grown.filter((transition) => is(transition, "shovel", "strandedStream"));
    return [...river, pressed, ...grown.filter((transition) => !river.includes(transition))];
  }
  if (!is(pressed, "guitar", "gathering")) return [pressed, ...grown];
  const closing = grown.filter(comesWithTheCrowd);
  return [...grown.filter((transition) => !closing.includes(transition)), pressed, ...closing];
}

export function turnOf(camp: Camp): Turn {
  const from = play(camp.placed.slice(0, -1));
  if (camp.lastTurn.length === 0) return { camp, from, beats: [], closing: null, duration: 0 };

  let before = from;
  let startsAt = 0;
  const beats = inOrder(camp.lastTurn).map((transition): Beat => {
    const after = apply(before, transition);
    const cinematic = cinematicFor(transition, { before, after, turnStart: from });
    const beat = { transition, cinematic, startsAt, endsAt: startsAt + cinematic.duration };
    before = after;
    startsAt = beat.endsAt;
    return beat;
  });
  if (!isFinished(camp) || guards.night.test(camp)) {
    return { camp, from, beats, closing: null, duration: startsAt };
  }
  const cinematic = nightfall(before, camp);
  const closing = { cinematic, startsAt, endsAt: startsAt + cinematic.duration };
  return { camp, from, beats, closing, duration: closing.endsAt };
}

/** The scene `elapsed` milliseconds into a turn, and the settled camp once it is over. */
export function sceneAt(turn: Turn, elapsed: number, clock: number): Scene {
  const playing: readonly Scheduled[] = turn.closing ? [...turn.beats, turn.closing] : turn.beats;
  const beat = playing.find(({ endsAt }) => elapsed < endsAt);
  if (!beat) return sceneOf(turn.camp, clock);
  return sceneOf(beat.cinematic.before, clock, {
    cinematic: beat.cinematic,
    time: elapsed - beat.startsAt,
  });
}
