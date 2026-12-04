import type { ActorId } from "../cast";
import { type GridName, sizeOf } from "../grids";
import { OFF_LEFT, type Point, SPOTS } from "../layout";
import {
  animate,
  arc,
  bob,
  carry,
  enter,
  face,
  hide,
  lean,
  type Moment,
  type Pace,
  par,
  type Place,
  redraw,
  remove,
  seq,
  shake,
  show,
  spawn,
  type Step,
  stagger,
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

/** The first press of a game, when he has yet to walk in with the pack. */
export const firstPress = ({ before }: Moment): boolean => before.placed.length === 0;

/** Where he kneels at the pack: the `rummage` frames reach into it from here, facing left. */
export const BY_THE_PACK: Point = { x: SPOTS.backpack.x + 16, y: SPOTS.backpack.y - 1 };
/** In front of the tent and right of it, so a walk from here to the forest keeps clear of both. */
export const ROUND_THE_TENT: Point = { x: 70, y: SPOTS.tentDoor.y };
const PACK_ON_HIS_BACK = "packOnHisBack";
const OPEN_PACK = "packOpen";

/** He walks in from the left with the pack on his back and puts it down by the tent site. */
export function arrivesWithThePack(): Step {
  return seq(
    enter("jordan", { x: OFF_LEFT, y: ROUND_THE_TENT.y }),
    carry("jordan", PACK_ON_HIS_BACK, "backpack", { inFrame: true, frames: "walkPack" }),
    walk("jordan", { x: BY_THE_PACK.x + 4, y: ROUND_THE_TENT.y }, { pace: "hurry" }),
    walk("jordan", BY_THE_PACK, { pace: "hurry" }),
    face("jordan", "left"),
    animate("jordan", "standPack", 260),
    remove(PACK_ON_HIS_BACK),
    spawn(
      PACK_ON_HIS_BACK,
      "backpack",
      { by: "jordan", dx: 5, dy: -8 },
      { depth: SPOTS.backpack.y },
    ),
    par(
      animate("jordan", "pickUpA", 320),
      arc(PACK_ON_HIS_BACK, "backpack", { ms: 320, height: 6 }),
    ),
    show("backpack"),
    remove(PACK_ON_HIS_BACK),
    animate("jordan", "pickUpB", 140),
  );
}

/**
 * Goes to the pack, rummages in it and lifts `sprite` out, leaving it in his hands as `prop` while
 * he stands by the pack.
 */
export function fromThePack(sprite: GridName, prop: string): Step {
  const lift = Math.round(sizeOf(sprite).height / 2);
  return seq(
    walk("jordan", BY_THE_PACK, { pace: "hurry" }),
    face("jordan", "left"),
    hide("backpack"),
    spawn(OPEN_PACK, "backpackOpen", "backpack"),
    animate("jordan", "rummage", 560, { frameMs: 140 }),
    spawn(
      prop,
      sprite,
      { x: SPOTS.backpack.x, y: SPOTS.backpack.y - 12 },
      {
        depth: SPOTS.backpack.y,
      },
    ),
    par(
      animate("jordan", "liftOut", 380),
      arc(prop, { x: BY_THE_PACK.x - 9, y: BY_THE_PACK.y - 22 + lift }, { ms: 200, height: 4 }),
    ),
    remove(OPEN_PACK),
    show("backpack"),
    carry("jordan", prop, sprite),
  );
}

export const above = (at: Point, by: number): Point => ({ x: at.x, y: at.y - by });

/** Between the pile and whatever lies in front of it, in reach of where the axe leans. */
export const AT_THE_PILE: Point = { x: 30, y: SPOTS.pile.y + 5 };
export const AXE_IN_HAND = "axeInHand";
export const SHOULDERED = { inFrame: true, frames: "carryAxe" } as const;

/** Takes the axe from where it leans on the pile and shoulders it. */
export const takesTheAxe: Step = seq(
  walk("jordan", AT_THE_PILE, { pace: "run" }),
  face("jordan", "left"),
  animate("jordan", "pickUpA", 170),
  hide("axe"),
  carry("jordan", AXE_IN_HAND, "axe", SHOULDERED),
  animate("jordan", "pickUpB", 100),
);

/** Bends and puts the axe down at `at`, where it is the picture's again. */
export function setsTheAxeDown(sprite: GridName, at: Point): Step {
  return seq(
    face("jordan", "left"),
    spawn("axeGoingDown", sprite, above(at, 10), { depth: at.y }),
    par(
      animate("jordan", "pickUpB", 140),
      arc("axeGoingDown", above(at, 3), { ms: 140, height: 0 }),
    ),
    par(
      animate("jordan", "pickUpA", 240),
      seq(arc("axeGoingDown", at, { ms: 100, height: 0 }), show("axe"), remove("axeGoingDown")),
    ),
    animate("jordan", "pickUpB", 100),
  );
}

/** From `AT_THE_PILE`, stands the axe against the pile again. */
export const leansTheAxeBack: Step = setsTheAxeDown("axeLeaning", SPOTS.axeLeaning);

/** Over the flames, where steam rises off a fire in the wet. */
const STEAM_FROM: readonly Point[] = [
  { x: SPOTS.fire.x - 3, y: SPOTS.fire.y - 9 },
  { x: SPOTS.fire.x + 3, y: SPOTS.fire.y - 11 },
];
const STEAM_PUFF_MS = 760;

/** A puff of steam that rises off `at`, thinning as it goes. */
export function steamRises(prop: string, at: Point): Step {
  const depth = SPOTS.fire.y + 1;
  return seq(
    spawn(prop, "steamA", at, { depth }),
    arc(prop, above(at, 5), { ms: STEAM_PUFF_MS / 2, height: 0 }),
    spawn(prop, "steamB", { by: prop }, { depth }),
    arc(prop, above(at, 11), { ms: STEAM_PUFF_MS / 2, height: 0 }),
    remove(prop),
  );
}

/** Steam off the fire for about `ms`, a puff from alternate sides of it. */
export function steamOffTheFire(ms: number): Step {
  const gap = STEAM_PUFF_MS / 2;
  const puffs = Array.from({ length: Math.max(1, Math.round((ms - STEAM_PUFF_MS) / gap) + 1) });
  return stagger(
    gap,
    ...puffs.map((_, puff) => steamRises(`steam${puff % 3}`, STEAM_FROM[puff % 2])),
  );
}

/** The fire spits and hisses in the wet for `ms`, and is left drawn sputtering. */
export function sputters(ms: number, frameMs = 180): Step {
  const frames = Array.from({ length: Math.ceil(ms / frameMs) }, (_, frame) =>
    seq(redraw("fire", frame % 2 ? "campfireSputterB" : "campfireSputterA"), wait(frameMs)),
  );
  return seq(...frames);
}

/** The fire sputters, sinks to embers and goes out, steaming, and is left drawn out. */
export function fireGoesOut(sputterMs: number, embersMs: number): Step {
  return par(
    seq(
      sputters(sputterMs),
      redraw("fire", "campfireEmbers", { lit: false }),
      wait(embersMs),
      redraw("fire", "campfireOut", { lit: false }),
    ),
    steamOffTheFire(sputterMs + embersMs + STEAM_PUFF_MS),
  );
}
