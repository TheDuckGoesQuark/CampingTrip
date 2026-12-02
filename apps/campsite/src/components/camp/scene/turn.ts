import { apply, type Camp, play, type Transition } from "../engine/rules";
import { cinematicFor } from "./cinematics";
import type { Compiled } from "./cinematics/evaluate";
import { type Scene, sceneOf } from "./scene";

/** One transition of a turn, with the cinematic that shows it. */
export interface Beat {
  readonly transition: Transition;
  readonly cinematic: Compiled;
  /** Milliseconds from the start of the turn. */
  readonly startsAt: number;
}

/** The latest press as it plays: its transitions one after another, each as a cinematic. */
export interface Turn {
  readonly camp: Camp;
  readonly beats: readonly Beat[];
  readonly duration: number;
}

export function turnOf(camp: Camp): Turn {
  const turnStart = play(camp.placed.slice(0, -1));
  let before = turnStart;
  let startsAt = 0;
  const beats = camp.lastTurn.map((transition) => {
    const after = apply(before, transition);
    const cinematic = cinematicFor(transition, { before, after, turnStart });
    const beat = { transition, cinematic, startsAt };
    before = after;
    startsAt += cinematic.duration;
    return beat;
  });
  return { camp, beats, duration: startsAt };
}

/** The scene `elapsed` milliseconds into a turn, and the settled camp once it is over. */
export function sceneAt(turn: Turn, elapsed: number, clock: number): Scene {
  const beat = turn.beats.filter((candidate) => candidate.startsAt <= elapsed).at(-1);
  if (!beat || elapsed >= turn.duration) return sceneOf(turn.camp, clock);
  const { cinematic } = beat;
  return sceneOf(cinematic.before, clock, { cinematic, time: elapsed - beat.startsAt });
}
