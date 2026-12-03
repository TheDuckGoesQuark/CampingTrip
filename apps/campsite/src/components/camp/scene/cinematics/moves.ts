import type { ActorId } from "../cast";
import type { GridName } from "../grids";
import { type Point, SPOTS } from "../layout";
import {
  animate,
  arc,
  bob,
  carry,
  face,
  hide,
  lean,
  type Pace,
  par,
  type Place,
  remove,
  seq,
  shake,
  show,
  spawn,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

/** A prop that alternates sprites in place for `ms`, then goes. */
export function flicker(
  prop: string,
  sprites: readonly GridName[],
  at: Place,
  ms: number,
  { frameMs = 150, lit = true }: { frameMs?: number; lit?: boolean } = {},
): Step {
  const frames = Array.from({ length: Math.ceil(ms / frameMs) }, (_, frame) =>
    seq(spawn(prop, sprites[frame % sprites.length], at, { lit }), wait(frameMs)),
  );
  return seq(...frames, remove(prop));
}

/** A walk drawn with another animation's frames: an `animate` written after a walk wins the look. */
export function dash(
  actor: ActorId,
  to: Place,
  ms: number,
  animation: string,
  frameMs = 130,
): Step {
  return par(walk(actor, to, { ms }), animate(actor, animation, ms, { frameMs }));
}

/** A ring spreading on water. */
export function ripple(at: Point, prop = "ripple", lit = false): Step {
  return seq(
    spawn(prop, "splashRingA", at, { lit }),
    wait(170),
    spawn(prop, "splashRingB", at, { lit }),
    wait(210),
    remove(prop),
  );
}

/** A sparkle that twinkles once at a spot. */
export function twinkle(at: Point, prop = "twinkle"): Step {
  return flicker(prop, ["emoteSparkleB", "emoteSparkleA", "emoteSparkleB"], at, 540, {
    frameMs: 180,
  });
}

/** An item pressed before there is a camp: lobbed in from the near side, with one small bounce. */
export function tossedIn(sprite: GridName, to: Point, from: Point): Step {
  return seq(
    spawn("tossed", sprite, from),
    arc("tossed", to, { ms: 650, height: 22 }),
    arc("tossed", to, { ms: 220, height: 3 }),
    swap(),
    remove("tossed"),
    wait(350),
  );
}

const BIG_LOG: GridName = "sittingLogLeft";
/** From the middle of a big log on the ground to the feet of whoever bends to its end. */
const BIG_LOG_REACH = 28;

/** Where to stand to lift or lower a big log lying at `at`: at one end, facing along it. */
export function atTheEndOf(at: Point, end: "left" | "right"): Point {
  return { x: at.x + (end === "left" ? -BIG_LOG_REACH : BIG_LOG_REACH), y: at.y };
}

/** Where the `carryBig` frames draw the log, for someone standing at that end of where it lies. */
function onTheShoulder(at: Point, end: "left" | "right"): Point {
  const feet = atTheEndOf(at, end);
  return { x: feet.x + (end === "left" ? -4 : 4), y: feet.y - 23 };
}

/**
 * Bends to the end of a big log lying at `at` and heaves it onto the shoulder as `prop`. The actor
 * must be standing at `atTheEndOf(at, end)`, and the caller hides whatever drew the log there.
 */
export function heaveBigLog(actor: ActorId, prop: string, at: Point, end: "left" | "right"): Step {
  return seq(
    spawn(prop, BIG_LOG, at, { depth: at.y + 1 }),
    face(actor, end === "left" ? "right" : "left"),
    animate(actor, "pickUpA", 300),
    par(animate(actor, "pickUpB", 280), arc(prop, onTheShoulder(at, end), { ms: 280, height: 0 })),
    remove(prop),
    carry(actor, prop, BIG_LOG, { inFrame: true, frames: "carryBig" }),
  );
}

/** Swings the big log `prop` off the shoulder and lays it at `at`, where it stays as a prop. */
export function lowerBigLog(
  actor: ActorId,
  prop: string,
  at: Point,
  end: "left" | "right",
  depth?: number,
): Step {
  return seq(
    face(actor, end === "left" ? "right" : "left"),
    remove(prop),
    spawn(prop, BIG_LOG, onTheShoulder(at, end), { depth: at.y + 1 }),
    par(animate(actor, "pickUpB", 260), arc(prop, at, { ms: 260, height: 0 })),
    spawn(prop, BIG_LOG, at, depth === undefined ? {} : { depth }),
    animate(actor, "pickUpA", 280),
  );
}

/** The shovel while it is in his hands and not the scenery's. */
export const SHOVEL_IN_HAND = "spade";

/** Where the `dig` frames put the blade on the spot the shovel rests. */
export const BY_THE_SHOVEL: Point = { x: SPOTS.shovel.x - 13, y: SPOTS.shovel.y + 1 };

/** Bends for the shovel in front of him, the scenery's or a prop, and shoulders it. */
export function shouldersTheShovel(actor: ActorId): Step {
  return seq(
    animate(actor, "pickUpA", 260),
    hide("shovel"),
    carry(actor, SHOVEL_IN_HAND, "shovel"),
    animate(actor, "pickUpB", 140),
    carry(actor, SHOVEL_IN_HAND, "shovel", { inFrame: true, frames: "carryShovel" }),
  );
}

/** Goes to the shovel where it stands and pulls it out of the ground. */
export function fetchesTheShovel(actor: ActorId, pace: Pace = "walk"): Step {
  return seq(walk(actor, BY_THE_SHOVEL, { pace }), face(actor, "right"), shouldersTheShovel(actor));
}

/** Takes the shovel back, pushes it into the ground and lets go once it has stopped quivering. */
export function plantsTheShovel(actor: ActorId, pace: Pace = "walk"): Step {
  return seq(
    walk(actor, BY_THE_SHOVEL, { pace }),
    face(actor, "right"),
    remove(SHOVEL_IN_HAND),
    par(animate(actor, "digA", 420), bob(actor, 420, 1)),
    spawn("planted", "shovelStuck", "shovel"),
    par(shake("planted", 280, 1), lean(actor, 280, -1)),
    remove("planted"),
    show("shovel"),
  );
}
