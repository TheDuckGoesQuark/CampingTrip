import type { Camp } from "../engine/rules";
import type { ActorId, Look, Member } from "./cast";
import { looksOf } from "./cast";
import type { GridName } from "./grids";
import { type Point, SCENE, WIDE_TOP } from "./layout";

/** Milliseconds per frame of anything that flickers, shimmers or steams. */
export const FRAME_MS = 380;

const BLINK_FOR_MS = 150;
const BLINK_EVERY_MS = 3100;
const BLINK_SPREAD_MS = 2300;
const TAIL_EVERY_MS = 4600;
const TAIL_FOR_MS = 900;
const TAIL_FRAME_MS = 220;
const FISH_EVERY_MS = 5200;
const FISH_FOR_MS = 900;
const SPLASH_FOR_MS = 320;
const FISH_REACH = 8;
const LOOK_EVERY_MS = 3700;
const LOOK_FOR_MS = 600;
const BREATH_MS = 1100;
const MOOD_EVERY_MS = 6800;
const MOOD_SPREAD_MS = 4100;
const JUMP = ["fishJumpA", "fishJumpB", "fishJumpC", "fishJumpD"] as const;
const SPLASH = ["splashRingA", "splashRingB"] as const;
/** Either side of the bridge, clear of it. */
const FISH_WATERS: readonly Point[] = [
  { x: 26, y: WIDE_TOP + 13 },
  { x: 150, y: WIDE_TOP + 12 },
  { x: 58, y: WIDE_TOP + 14 },
  { x: 130, y: WIDE_TOP + 13 },
  { x: 170, y: WIDE_TOP + 14 },
];

function hash(text: string): number {
  let value = 7;
  for (const letter of text) value = (value * 31 + letter.charCodeAt(0)) % 9973;
  return value;
}

/** Whether an actor's eyes are shut at this instant: each blinks on its own beat. */
export function blinks(id: ActorId, clock: number): boolean {
  const seed = hash(id);
  const every = BLINK_EVERY_MS + ((seed * 7919) % BLINK_SPREAD_MS);
  return (clock + ((seed * 104_729) % every)) % every < BLINK_FOR_MS;
}

/**
 * The face a resting actor wears at this instant, if any: its mood comes and goes on a beat of its
 * own, and it blinks in between.
 */
export function idleFace(member: Member, clock: number): string | undefined {
  const { mood, id } = member;
  if (mood) {
    const seed = hash(id);
    const every = MOOD_EVERY_MS + ((seed * 7919) % MOOD_SPREAD_MS);
    if ((clock + ((seed * 104_729) % every)) % every < every * mood.share) return mood.face;
  }
  return blinks(id, clock) ? "blink" : undefined;
}

/** A resting actor's look at this instant: whatever it does while nothing is happening. */
export function idleLook(member: Member, clock: number): Look {
  const loop = member.idle ? looksOf(member, member.idle) : [];
  const { rhythm } = member;
  const since = rhythm ? clock % rhythm.every : clock;
  if (loop.length > 0 && (!rhythm || since < rhythm.for)) {
    const pace = rhythm?.frameMs ?? (member.id === "cat" ? BREATH_MS : FRAME_MS);
    return loop[Math.floor(since / pace) % loop.length];
  }
  if (!("grid" in member.rest)) return member.rest;
  if (member.rest.grid === "goose") {
    const [looking] = looksOf(member, "look");
    return looking && clock % LOOK_EVERY_MS < LOOK_FOR_MS ? looking : member.rest;
  }
  if (member.rest.grid !== "catSitting") return member.rest;
  const [shut] = looksOf(member, "blink");
  if (shut && blinks(member.id, clock)) return shut;
  const tail = looksOf(member, "tail");
  const flicking = (clock % TAIL_EVERY_MS) - (TAIL_EVERY_MS - TAIL_FOR_MS);
  if (flicking < 0 || tail.length === 0) return member.rest;
  return tail[Math.floor(flicking / TAIL_FRAME_MS) % tail.length];
}

export interface Leap {
  /** The middle of the bottom of the frame: the water the fish leaves and comes back to. */
  readonly at: Point;
  readonly grid: GridName;
  readonly leftward: boolean;
}

/** The fish in the air at this instant, or its splash: they jump once the river runs wide. */
export function leapOf(camp: Camp, clock: number): Leap | null {
  const { shovel } = camp.items;
  if (shovel !== "wide" && shovel !== "strandedWide") return null;
  const since = clock % FISH_EVERY_MS;
  if (since >= FISH_FOR_MS + SPLASH_FOR_MS) return null;
  const from = FISH_WATERS[Math.floor(clock / FISH_EVERY_MS) % FISH_WATERS.length];
  const leftward = from.x > SCENE.width / 2;
  if (since < FISH_FOR_MS) {
    const grid = JUMP[Math.floor((since / FISH_FOR_MS) * JUMP.length)];
    return { at: from, grid, leftward };
  }
  const ring = SPLASH[Math.floor(((since - FISH_FOR_MS) / SPLASH_FOR_MS) * SPLASH.length)];
  return {
    at: { x: from.x + (leftward ? -FISH_REACH : FISH_REACH), y: from.y },
    grid: ring,
    leftward,
  };
}
