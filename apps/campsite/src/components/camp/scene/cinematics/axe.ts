import type { GridName } from "../grids";
import { type Point, SKY, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import {
  above,
  arrivesWithThePack,
  AT_THE_PILE,
  AXE_IN_HAND,
  firstPress,
  fromThePack,
  leansTheAxeBack,
  ROUND_THE_TENT,
  setsTheAxeDown,
  SHOULDERED,
  takesTheAxe,
} from "./moves";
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
  type Moment,
  type Pace,
  par,
  remove,
  seq,
  shake,
  spawn,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

const BY_AXE = { x: 25, y: SKY + 129 };
const IN_THE_TREES = { x: 96, y: SKY + 34 };
export const NEAR_BANK = { x: 96, y: SKY + 70 };
const AT_THE_WATER = { x: 96, y: SKY + 74 };
/** A row in front of the forest, which would draw over a word placed among its trees. */
const OVER_THE_TREES = SKY + 60;
const CLUNKS: readonly Point[] = [
  { x: 101, y: SKY + 27 },
  { x: 89, y: SKY + 19 },
  { x: 105, y: SKY + 12 },
];
/** He stands in front of where a big log goes, and it comes down behind his legs. */
const OVER_THE_SEAT = { x: SPOTS.logLeft.x + 2, y: SPOTS.logLeft.y - 5 };
const OVER_THE_SPARE = { x: SPOTS.bigLog.x + 14, y: SPOTS.bigLog.y + 2 };

const wasWaiting = ({ before }: Moment) => before.items.axe === "waiting";

const shouldersTheLyingAxe: Step = seq(
  hide("axe"),
  spawn("axeOnTheGround", "axeLying", "axe"),
  walk("jordan", BY_AXE, { pace: "hurry" }),
  face("jordan", "left"),
  animate("jordan", "pickUpA", 260),
  par(
    animate("jordan", "pickUpB", 200),
    arc("axeOnTheGround", above(SPOTS.axe, 10), { ms: 200, height: 0 }),
  ),
  remove("axeOnTheGround"),
  carry("jordan", AXE_IN_HAND, "axe", SHOULDERED),
  walk("jordan", ROUND_THE_TENT, { pace: "hurry" }),
);

const shouldersTheNewAxe: Step = seq(
  hide("axe"),
  fromThePack("axe", AXE_IN_HAND),
  carry("jordan", AXE_IN_HAND, "axe", SHOULDERED),
);

const clunkAt = (at: Point): Step => {
  const word = (sprite: GridName) =>
    spawn("clunk", sprite, at, { lit: true, depth: OVER_THE_TREES });
  return seq(
    word("clunk"),
    par(shake("clunk", 310, 1), seq(wait(110), word("clunkB"), wait(100), word("clunk"))),
    remove("clunk"),
    wait(50),
  );
};

/** In among the trees the forest draws over him, and only the noise comes out. */
const chopsOutOfSight = (blows: number, pace: Pace = "run"): Step =>
  seq(
    walk("jordan", NEAR_BANK, { pace }),
    walk("jordan", IN_THE_TREES, { pace }),
    ...CLUNKS.slice(0, blows).map(clunkAt),
    remove(AXE_IN_HAND),
  );

const comesOut = (pace: Pace): Step =>
  seq(walk("jordan", NEAR_BANK, { pace }), walk("jordan", ROUND_THE_TENT, { pace }));

const pleased: Step = seq(
  express("jordan", "smile"),
  par(hop("jordan", 320, 4), emote("jordan", "emoteHeart", 750)),
  express("jordan", null),
);

const ontoThePile: Step = seq(
  face("jordan", "left"),
  animate("jordan", "setDown", 320, { frameMs: 160, loop: false }),
  swap(),
  remove("newLog"),
  animate("jordan", "pickUpA", 120),
);

/** A log for the pile: the axe from it, a log from the forest, and the axe back against it. */
const fetchesALog = (blows: number, pace: Pace): Step =>
  seq(
    chopsOutOfSight(blows),
    carry("jordan", "newLog", "log", { inFrame: true }),
    comesOut(pace),
    walk("jordan", AT_THE_PILE, { pace }),
    ontoThePile,
    leansTheAxeBack,
  );

const fromThePile: Step = seq(takesTheAxe, walk("jordan", ROUND_THE_TENT, { pace: "run" }));

const anotherLog: Step = seq(
  fromThePile,
  fetchesALog(2, "run"),
  walk("jordan", "home", { pace: "hurry" }),
);

const firstLog = (start: Step): Step =>
  seq(start, fetchesALog(3, "hurry"), walk("jordan", "home"), pleased, wait(150));

const theBigLog = (over: Point, at: Point): Step =>
  seq(
    fromThePile,
    chopsOutOfSight(3),
    carry("jordan", "carriedBigLog", "sittingLogLeft", { inFrame: true, frames: "carryBig" }),
    par(
      seq(comesOut("walk"), walk("jordan", over)),
      seq(wait(900), emote("jordan", "emoteSweat", 1000)),
    ),
    face("jordan", "right"),
    remove("carriedBigLog"),
    spawn("bigLogGoingDown", "sittingLogLeft", above(at, 22), { depth: at.y - 6 }),
    par(
      seq(animate("jordan", "pickUpB", 140), animate("jordan", "pickUpA", 380)),
      seq(
        arc("bigLogGoingDown", above(at, 8), { ms: 140, height: 0 }),
        arc("bigLogGoingDown", at, { ms: 120, height: 0 }),
        shake("bigLogGoingDown", 200, 1),
      ),
    ),
    swap(),
    remove("bigLogGoingDown"),
    par(
      emote("jordan", "emoteSparkleA", 800),
      seq(walk("jordan", AT_THE_PILE, { pace: "hurry" }), leansTheAxeBack),
    ),
    walk("jordan", "home"),
    wait(100),
  );

const noWayAcross: Step = seq(
  walk("jordan", AT_THE_WATER, { pace: "hurry" }),
  wait(300),
  face("jordan", "left"),
  wait(420),
  face("jordan", "right"),
  wait(420),
  emote("jordan", "emoteQuestion", 900),
  par(shake("jordan", 500), emote("jordan", "emoteEllipsisC", 900)),
  walk("jordan", ROUND_THE_TENT),
  walk("jordan", BY_AXE),
  swap(),
  remove(AXE_IN_HAND),
  setsTheAxeDown("axeLying", SPOTS.axe),
  emote("jordan", "emoteSweat", 800),
  walk("jordan", "home"),
  wait(200),
);

const laysItOut = (first: boolean): Step =>
  seq(
    hide("axe"),
    ...(first ? [arrivesWithThePack()] : []),
    fromThePack("axe", AXE_IN_HAND),
    walk("jordan", ROUND_THE_TENT),
    walk("jordan", BY_AXE),
    swap(),
    remove(AXE_IN_HAND),
    setsTheAxeDown("axeLying", SPOTS.axe),
    walk("jordan", "home"),
    wait(150),
  );

export const axe: readonly Cinematic<"axe">[] = [
  { item: "axe", to: "waiting", when: firstPress, script: laysItOut(true) },
  { item: "axe", to: "waiting", script: laysItOut(false) },
  { item: "axe", to: "log1", when: wasWaiting, script: firstLog(shouldersTheLyingAxe) },
  { item: "axe", to: "log1", script: firstLog(shouldersTheNewAxe) },
  { item: "axe", to: "log2", script: anotherLog },
  { item: "axe", to: "log3", script: anotherLog },
  {
    item: "axe",
    to: "log4",
    when: ({ after }) => bigLogsOf(after).leftSeat,
    script: theBigLog(OVER_THE_SEAT, SPOTS.logLeft),
  },
  { item: "axe", to: "log4", script: theBigLog(OVER_THE_SPARE, SPOTS.bigLog) },
  { item: "axe", to: "log5", script: anotherLog },
  { item: "axe", to: "log6", script: anotherLog },
  { item: "axe", to: "log7", script: anotherLog },
  {
    item: "axe",
    to: "idle",
    when: wasWaiting,
    script: seq(shouldersTheLyingAxe, noWayAcross),
  },
  { item: "axe", to: "idle", script: seq(shouldersTheNewAxe, noWayAcross) },
];
