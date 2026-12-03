import type { GridName } from "../grids";
import { type Point, SPOTS } from "../layout";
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
const AT_THE_TREE_LINE = { x: 103, y: 46 };
const IN_THE_TREES = { x: 96, y: 34 };
/** On the path below the water, where the bridge lands once there is one. */
export const NEAR_BANK = { x: 96, y: 70 };
const AT_THE_WATER = { x: 96, y: 74 };
/** A row in front of the forest, which would draw over a word placed among its trees. */
const OVER_THE_TREES = 60;
const CLUNKS: readonly Point[] = [
  { x: 128, y: 39 },
  { x: 135, y: 29 },
  { x: 125, y: 20 },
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
    remove("axeInHand"),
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

const chopAt = (at: Point): Step => {
  const word = (sprite: GridName) =>
    spawn("clunk", sprite, at, { lit: true, depth: OVER_THE_TREES });
  return seq(
    animate("jordan", "axeA", 190),
    word("clunk"),
    par(
      animate("jordan", "axeB", 450),
      shake("clunk", 450, 1),
      seq(wait(150), word("clunkB"), wait(150), word("clunk")),
    ),
    remove("clunk"),
  );
};

const chops: Step = seq(
  walk("jordan", AT_THE_TREE_LINE),
  face("jordan", "right"),
  ...CLUNKS.map(chopAt),
  wait(120),
  walk("jordan", IN_THE_TREES),
  wait(260),
);

const comesOutWith = (prop: string, sprite: GridName, frames: string): Step =>
  seq(
    remove("axeInHand"),
    carry("jordan", prop, sprite, { inFrame: true, frames }),
    carry("jordan", "axeInHand", "axe"),
  );

const pleased: Step = seq(
  express("jordan", "smile"),
  par(hop("jordan", 320, 4), emote("jordan", "emoteHeart", 750)),
  express("jordan", null),
);

interface Stack {
  readonly from: Point;
  readonly roll: readonly [Point, Point];
}

const LEFT_STACK: Stack = {
  from: { x: 36, y: 128 },
  roll: [
    { x: 27, y: 128 },
    { x: 22, y: 124 },
  ],
};
const RIGHT_STACK: Stack = {
  from: { x: 62, y: 127 },
  roll: [
    { x: 48, y: 127 },
    { x: 39, y: 124 },
  ],
};

const ontoThePile = ({ roll: [from, to] }: Stack): Step =>
  seq(
    face("jordan", "left"),
    animate("jordan", "setDown", 440, { frameMs: 220, loop: false }),
    remove("newLog"),
    spawn("rolled", "log", from),
    arc("rolled", to, { ms: 300, height: 5 }),
    swap(),
    remove("rolled"),
  );

const anotherLog = (stack: Stack): Step =>
  seq(
    walk("jordan", NEAR_BANK, { pace: "hurry" }),
    walk("jordan", IN_THE_TREES, { pace: "hurry" }),
    wait(200),
    carry("jordan", "newLog", "log", { inFrame: true }),
    walk("jordan", NEAR_BANK, { pace: "hurry" }),
    walk("jordan", stack.from, { pace: "hurry" }),
    ontoThePile(stack),
    walk("jordan", "home"),
    wait(150),
  );

const theBigLog = (over: Point, at: Point, after: Step): Step =>
  seq(
    walk("jordan", AT_THE_PILE, { pace: "hurry" }),
    hide("axe"),
    spawn("axeAtThePile", "axeLeaning", SPOTS.axeLeaning),
    shoulders("axeAtThePile", SPOTS.axeLeaning),
    walk("jordan", "forestPath", { pace: "hurry" }),
    chops,
    comesOutWith("carriedBigLog", "sittingLogLeft", "carryBig"),
    walk("jordan", "forest", { pace: "stroll" }),
    par(
      walk("jordan", over, { pace: "stroll" }),
      seq(wait(700), emote("jordan", "emoteSweat", 1100)),
    ),
    face("jordan", "right"),
    remove("axeInHand"),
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
    carry("jordan", "axeInHand", "axe", SHOULDERED),
    wait(200),
    par(emote("jordan", "emoteSparkleA", 800), after),
  );

const putsTheAxeBack: Step = seq(
  walk("jordan", AT_THE_PILE, { pace: "hurry" }),
  setsTheAxeDown("axeLeaning", SPOTS.axeLeaning),
  walk("jordan", "home"),
  wait(150),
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
      chops,
      comesOutWith("newLog", "log", "carry"),
      walk("jordan", "forest"),
      walk("jordan", "forestPath", { pace: "hurry" }),
      walk("jordan", LEFT_STACK.from, { pace: "hurry" }),
      face("jordan", "left"),
      remove("axeInHand"),
      animate("jordan", "setDown", 640, { frameMs: 320, loop: false }),
      swap(),
      remove("newLog"),
      carry("jordan", "axeInHand", "axe", SHOULDERED),
      wait(220),
      walk("jordan", AT_THE_PILE),
      setsTheAxeDown("axeLeaning", SPOTS.axeLeaning),
      walk("jordan", "home"),
      pleased,
      wait(150),
    ),
  },
  { item: "axe", to: "log2", script: anotherLog(LEFT_STACK) },
  { item: "axe", to: "log3", script: anotherLog(LEFT_STACK) },
  {
    item: "axe",
    to: "log4",
    when: ({ after }) => bigLogsOf(after).leftSeat,
    script: theBigLog(OVER_THE_SEAT, SPOTS.logLeft, putsTheAxeBack),
  },
  {
    item: "axe",
    to: "log4",
    script: theBigLog(OVER_THE_SPARE, SPOTS.bigLog, putsTheAxeBack),
  },
  { item: "axe", to: "log5", script: anotherLog(RIGHT_STACK) },
  { item: "axe", to: "log6", script: anotherLog(RIGHT_STACK) },
  { item: "axe", to: "log7", script: anotherLog(RIGHT_STACK) },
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
