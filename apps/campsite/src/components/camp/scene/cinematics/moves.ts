import type { ActorId } from "../cast";
import type { GridName } from "../grids";
import type { Point } from "../layout";
import {
  animate,
  arc,
  par,
  type Place,
  remove,
  seq,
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
