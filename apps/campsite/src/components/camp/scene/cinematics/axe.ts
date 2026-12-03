import type { GridName } from "../grids";
import { PILE_SLOTS, type Point, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import { twinkle } from "./moves";
import {
  animate,
  arc,
  carry,
  type Cinematic,
  emote,
  express,
  face,
  hide,
  hop,
  type Pace,
  par,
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

const above = (at: Point, by: number): Point => ({ x: at.x, y: at.y - by });

const BY_AXE = { x: 25, y: 129 };
/** Between the pile and whatever lies in front of it, in reach of where the axe leans. */
const AT_THE_PILE = { x: 30, y: 131 };
const IN_THE_TREES = { x: 96, y: 34 };
/** On the path below the water, where the bridge lands once there is one. */
export const NEAR_BANK = { x: 96, y: 70 };
const AT_THE_WATER = { x: 96, y: 74 };
/** How far in front of his feet the `setDown` frames put the log. */
const REACH = 10;
/** A row in front of the forest, which would draw over a word placed among its trees. */
const OVER_THE_TREES = 60;
const CLUNKS: readonly Point[] = [
  { x: 101, y: 27 },
  { x: 89, y: 19 },
  { x: 105, y: 12 },
];
/** He stands in front of where a big log goes, and it comes down behind his legs. */
const OVER_THE_SEAT = { x: SPOTS.logLeft.x + 2, y: SPOTS.logLeft.y - 5 };
const OVER_THE_SPARE = { x: SPOTS.bigLog.x + 14, y: SPOTS.bigLog.y + 2 };

const SHOULDERED = { inFrame: true, frames: "carryAxe" } as const;

const axeDropsIn: Step = seq(
  spawn("axeOnTheGround", "axeLying", above(SPOTS.axe, 22), { depth: SPOTS.axe.y }),
  arc("axeOnTheGround", above(SPOTS.axe, 15), { ms: 130, height: 0 }),
  arc("axeOnTheGround", SPOTS.axe, { ms: 110, height: 0 }),
  par(
    seq(
      arc("axeOnTheGround", SPOTS.axe, { ms: 210, height: 5 }),
      arc("axeOnTheGround", SPOTS.axe, { ms: 120, height: 2 }),
    ),
    twinkle(above({ x: SPOTS.axe.x + 9, y: SPOTS.axe.y }, 8), "glint"),
  ),
);

const notices: Step = seq(
  wait(350),
  face("jordan", "axe"),
  par(
    animate("jordan", "startled", 380),
    hop("jordan", 260, 3),
    emote("jordan", "emoteExclaim", 700),
  ),
);

const shoulders = (prop: string, at: Point): Step =>
  seq(
    face("jordan", "left"),
    animate("jordan", "pickUpA", 260),
    par(animate("jordan", "pickUpB", 200), arc(prop, above(at, 10), { ms: 200, height: 0 })),
    remove(prop),
    carry("jordan", "axeInHand", "axe", SHOULDERED),
    wait(160),
  );

const setsTheAxeDown = (sprite: GridName, at: Point): Step =>
  seq(
    face("jordan", "left"),
    spawn("axeGoingDown", sprite, above(at, 10), { depth: at.y }),
    par(
      animate("jordan", "pickUpB", 180),
      arc("axeGoingDown", above(at, 3), { ms: 180, height: 0 }),
    ),
    par(
      animate("jordan", "pickUpA", 340),
      seq(arc("axeGoingDown", at, { ms: 120, height: 0 }), show("axe"), remove("axeGoingDown")),
    ),
    animate("jordan", "pickUpB", 160),
  );

const clunkAt = (at: Point): Step => {
  const word = (sprite: GridName) =>
    spawn("clunk", sprite, at, { lit: true, depth: OVER_THE_TREES });
  return seq(
    word("clunk"),
    par(shake("clunk", 380, 1), seq(wait(130), word("clunkB"), wait(130), word("clunk"))),
    remove("clunk"),
    wait(90),
  );
};

/** In among the trees, where the forest draws over him and only the noise comes out. */
const chopsOutOfSight = (blows: number, pace: Pace = "hurry"): Step =>
  seq(walk("jordan", IN_THE_TREES, { pace }), ...CLUNKS.slice(0, blows).map(clunkAt));

const pleased: Step = seq(
  express("jordan", "smile"),
  par(hop("jordan", 320, 4), emote("jordan", "emoteHeart", 750)),
  express("jordan", null),
);

/** Right of the log a trip adds, or of the whole pile once that log lies on others. */
const besideTheSlot = ({ x, y }: Point): Point => ({
  x: y === SPOTS.pile.y ? x + REACH : SPOTS.pile.x + 8 + REACH,
  y: SPOTS.pile.y + 2,
});

/** Turns to the pile and bends, and the log is the pile's the moment his hands are down. */
const ontoThePile: Step = seq(
  face("jordan", "left"),
  animate("jordan", "setDown", 400, { frameMs: 200, loop: false }),
  swap(),
  remove("newLog"),
  animate("jordan", "pickUpA", 130),
  animate("jordan", "pickUpB", 90),
);

const anotherLog = (logs: number): Step =>
  seq(
    walk("jordan", NEAR_BANK, { pace: "run" }),
    chopsOutOfSight(2, "run"),
    carry("jordan", "newLog", "log", { inFrame: true }),
    walk("jordan", NEAR_BANK, { pace: "hurry" }),
    walk("jordan", besideTheSlot(PILE_SLOTS[logs - 1]), { pace: "hurry" }),
    ontoThePile,
    walk("jordan", "home"),
    wait(80),
  );

const theBigLog = (over: Point, at: Point): Step =>
  seq(
    walk("jordan", NEAR_BANK, { pace: "run" }),
    chopsOutOfSight(3),
    carry("jordan", "carriedBigLog", "sittingLogLeft", { inFrame: true, frames: "carryBig" }),
    par(
      walk("jordan", over, { pace: "stroll" }),
      seq(wait(900), emote("jordan", "emoteSweat", 1100)),
    ),
    face("jordan", "right"),
    remove("carriedBigLog"),
    spawn("bigLogGoingDown", "sittingLogLeft", above(at, 22), { depth: at.y - 6 }),
    par(
      seq(animate("jordan", "pickUpB", 140), animate("jordan", "pickUpA", 400)),
      seq(
        arc("bigLogGoingDown", above(at, 8), { ms: 140, height: 0 }),
        arc("bigLogGoingDown", at, { ms: 120, height: 0 }),
        shake("bigLogGoingDown", 210, 1),
      ),
    ),
    swap(),
    remove("bigLogGoingDown"),
    animate("jordan", "pickUpB", 140),
    par(emote("jordan", "emoteSparkleA", 800), seq(wait(250), walk("jordan", "home"))),
    wait(120),
  );

const noWayAcross: Step = seq(
  walk("jordan", "forestPath", { pace: "hurry" }),
  walk("jordan", AT_THE_WATER, { pace: "hurry" }),
  wait(300),
  face("jordan", "left"),
  wait(420),
  face("jordan", "right"),
  wait(420),
  emote("jordan", "emoteQuestion", 900),
  par(shake("jordan", 500), emote("jordan", "emoteEllipsisC", 900)),
  walk("jordan", "forestPath"),
  walk("jordan", BY_AXE),
  swap(),
  remove("axeInHand"),
  setsTheAxeDown("axeLying", SPOTS.axe),
  emote("jordan", "emoteSweat", 800),
  walk("jordan", "home"),
  wait(200),
);

export const axe: readonly Cinematic<"axe">[] = [
  {
    item: "axe",
    to: "waiting",
    script: seq(axeDropsIn, wait(200), swap(), remove("axeOnTheGround"), wait(300)),
  },
  {
    item: "axe",
    to: "log1",
    script: seq(
      // The picture after has the axe leaning on a pile that is not there until he is back.
      hide("axe"),
      axeDropsIn,
      notices,
      walk("jordan", BY_AXE, { pace: "hurry" }),
      shoulders("axeOnTheGround", SPOTS.axe),
      walk("jordan", "forestPath"),
      walk("jordan", "forest"),
      chopsOutOfSight(3),
      remove("axeInHand"),
      carry("jordan", "newLog", "log", { inFrame: true }),
      walk("jordan", "forest"),
      walk("jordan", "forestPath", { pace: "hurry" }),
      walk("jordan", besideTheSlot(PILE_SLOTS[0]), { pace: "hurry" }),
      ontoThePile,
      walk("jordan", AT_THE_PILE),
      setsTheAxeDown("axeLeaning", SPOTS.axeLeaning),
      walk("jordan", "home"),
      pleased,
      wait(150),
    ),
  },
  { item: "axe", to: "log2", script: anotherLog(2) },
  { item: "axe", to: "log3", script: anotherLog(3) },
  {
    item: "axe",
    to: "log4",
    when: ({ after }) => bigLogsOf(after).leftSeat,
    script: theBigLog(OVER_THE_SEAT, SPOTS.logLeft),
  },
  { item: "axe", to: "log4", script: theBigLog(OVER_THE_SPARE, SPOTS.bigLog) },
  { item: "axe", to: "log5", script: anotherLog(4) },
  { item: "axe", to: "log6", script: anotherLog(5) },
  { item: "axe", to: "log7", script: anotherLog(6) },
  {
    item: "axe",
    to: "idle",
    script: seq(
      hide("axe"),
      axeDropsIn,
      notices,
      walk("jordan", BY_AXE, { pace: "hurry" }),
      shoulders("axeOnTheGround", SPOTS.axe),
      noWayAcross,
    ),
  },
];
