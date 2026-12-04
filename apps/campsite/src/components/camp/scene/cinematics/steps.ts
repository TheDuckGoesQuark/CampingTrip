import type { Camp, Item, StateOf } from "../../engine/rules";
import type { ActorId, Facing } from "../cast";
import type { GridName } from "../grids";
import { type Point, SPOTS } from "../layout";

/** Art pixels a second. */
export const PACES = { stroll: 32, walk: 46, hurry: 62, run: 84 } as const;
export type Pace = keyof typeof PACES;

export type SpotName = keyof typeof SPOTS;

/**
 * Somewhere in the scene: a point, a named spot, `home` (where the stepping actor rests after
 * the transition), `was` (where it rested before), `offstage` (just past the nearer edge),
 * another actor's resting place, or wherever an actor or prop is when the step starts.
 */
export type Place =
  | Point
  | SpotName
  | "home"
  | "was"
  | "offstage"
  | { readonly rest: ActorId; readonly dx?: number; readonly dy?: number }
  | { readonly by: string; readonly dx?: number; readonly dy?: number };

export type Step =
  | { readonly do: "seq"; readonly steps: readonly Step[] }
  | { readonly do: "par"; readonly steps: readonly Step[] }
  | { readonly do: "stagger"; readonly gap: number; readonly steps: readonly Step[] }
  | { readonly do: "wait"; readonly ms: number }
  | {
      readonly do: "walk";
      readonly actor: ActorId;
      readonly to: Place;
      readonly pace: Pace;
      readonly ms?: number;
    }
  | { readonly do: "enter"; readonly actor: ActorId; readonly at: Place }
  | { readonly do: "exit"; readonly actor: ActorId }
  | { readonly do: "face"; readonly actor: ActorId; readonly towards: Facing | Place }
  | {
      readonly do: "animate";
      readonly actor: ActorId;
      readonly animation: string;
      readonly ms: number;
      readonly frameMs: number;
      readonly loop: boolean;
    }
  | { readonly do: "express"; readonly actor: ActorId; readonly expression: string | null }
  | { readonly do: "aside"; readonly actor: ActorId; readonly on: boolean }
  | { readonly do: "emote"; readonly actor: ActorId; readonly emote: string; readonly ms: number }
  | {
      readonly do: "hop" | "shake" | "lean" | "bob";
      /** An actor, or a prop the script has brought into the scene. */
      readonly actor: ActorId;
      readonly ms: number;
      readonly by: number;
    }
  | {
      readonly do: "carry";
      readonly actor: ActorId;
      readonly prop: string;
      readonly sprite?: GridName;
      readonly inFrame: boolean;
      readonly frames: string;
    }
  | { readonly do: "drop"; readonly prop: string; readonly at?: Place }
  | {
      readonly do: "spawn";
      readonly prop: string;
      readonly sprite: GridName;
      readonly at: Place;
      readonly lit: boolean;
      readonly depth?: number;
    }
  | {
      readonly do: "arc";
      readonly prop: string;
      readonly to: Place;
      readonly ms: number;
      readonly height: number;
    }
  | { readonly do: "remove"; readonly prop: string }
  | { readonly do: "swap"; readonly blink: boolean }
  | { readonly do: "hide" | "show"; readonly id: string }
  | { readonly do: "raise"; readonly id: string; readonly ms: number }
  | {
      readonly do: "redraw";
      readonly id: string;
      readonly sprite: GridName | null;
      readonly lit?: boolean;
    }
  | { readonly do: "dusk" | "rain"; readonly ms: number };

export type Leaf = Exclude<Step, { do: "seq" | "par" | "stagger" }>;

/** What a cinematic is chosen against. */
export interface Moment {
  /** The camp on screen as the cinematic starts. */
  readonly before: Camp;
  /** The camp once its transition has happened. */
  readonly after: Camp;
  /** The camp before the press: earlier transitions of the same turn are not in it. */
  readonly turnStart: Camp;
}

export type Cinematic<I extends Item = Item> = {
  [K in I]: {
    readonly item: K;
    readonly to: StateOf<K>;
    /** Among the cinematics for one transition, the first whose `when` holds plays. */
    readonly when?: (moment: Moment) => boolean;
    readonly script: Step;
  };
}[I];

export const seq = (...steps: Step[]): Step => ({ do: "seq", steps });
export const par = (...steps: Step[]): Step => ({ do: "par", steps });
export const stagger = (gap: number, ...steps: Step[]): Step => ({ do: "stagger", gap, steps });
export const wait = (ms: number): Step => ({ do: "wait", ms });

export const walk = (
  actor: ActorId,
  to: Place,
  { pace = "walk", ms }: { pace?: Pace; ms?: number } = {},
): Step => ({ do: "walk", actor, to, pace, ms });

export const enter = (actor: ActorId, at: Place): Step => ({ do: "enter", actor, at });
export const exit = (actor: ActorId): Step => ({ do: "exit", actor });
export const face = (actor: ActorId, towards: Facing | Place): Step => ({
  do: "face",
  actor,
  towards,
});

export const animate = (
  actor: ActorId,
  animation: string,
  ms: number,
  { frameMs = 180, loop = true }: { frameMs?: number; loop?: boolean } = {},
): Step => ({ do: "animate", actor, animation, ms, frameMs, loop });

export const express = (actor: ActorId, expression: string | null): Step => ({
  do: "express",
  actor,
  expression,
});
/** From here the actor rests empty-handed, without what the camp has it holding. */
export const setAside = (actor: ActorId): Step => ({ do: "aside", actor, on: true });
export const takeUp = (actor: ActorId): Step => ({ do: "aside", actor, on: false });
export const emote = (actor: ActorId, name: string, ms = 1200): Step => ({
  do: "emote",
  actor,
  emote: name,
  ms,
});

export const hop = (actor: ActorId, ms = 320, by = 5): Step => ({ do: "hop", actor, ms, by });
export const shake = (actor: ActorId, ms = 400, by = 1): Step => ({ do: "shake", actor, ms, by });
export const lean = (actor: ActorId, ms = 500, by = 2): Step => ({ do: "lean", actor, ms, by });
export const bob = (actor: ActorId, ms = 800, by = 1): Step => ({ do: "bob", actor, ms, by });

/**
 * `inFrame` is for a prop the actor's carry frames already draw: it is held but not drawn again.
 * `frames` names which of the actor's animations those are.
 */
export const carry = (
  actor: ActorId,
  prop: string,
  sprite?: GridName,
  { inFrame = false, frames = "carry" }: { inFrame?: boolean; frames?: string } = {},
): Step => ({ do: "carry", actor, prop, sprite, inFrame, frames });
export const drop = (prop: string, at?: Place): Step => ({ do: "drop", prop, at });
export const spawn = (
  prop: string,
  sprite: GridName,
  at: Place,
  { lit = false, depth }: { lit?: boolean; depth?: number } = {},
): Step => ({ do: "spawn", prop, sprite, at, lit, depth });
export const arc = (
  prop: string,
  to: Place,
  { ms = 500, height = 10 }: { ms?: number; height?: number } = {},
): Step => ({ do: "arc", prop, to, ms, height });
export const remove = (prop: string): Step => ({ do: "remove", prop });

export const swap = ({ blink = false }: { blink?: boolean } = {}): Step => ({ do: "swap", blink });
export const hide = (id: string): Step => ({ do: "hide", id });
export const show = (id: string): Step => ({ do: "show", id });
export const raise = (id: string, ms = 900): Step => ({ do: "raise", id, ms });
/** Draws scenery `id` as `sprite` where it stands until told otherwise; `null` gives it its own again. */
export const redraw = (
  id: string,
  sprite: GridName | null,
  { lit }: { lit?: boolean } = {},
): Step => ({ do: "redraw", id, sprite, lit });

/** Night falls over `ms` from here, where the transition brings it; without one it falls over the whole cinematic. */
export const dusk = (ms = 2400): Step => ({ do: "dusk", ms });
/** A rain cloud covers the sky and rain falls over the whole scene for `ms`, easing in and out. */
export const rain = (ms = 3000): Step => ({ do: "rain", ms });
