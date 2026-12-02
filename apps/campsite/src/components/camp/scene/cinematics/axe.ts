import { SPOTS } from "../layout";
import { tossedIn } from "./moves";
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
  lean,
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

const BY_AXE = { x: 18, y: 130 };
const IN_THE_TREES = { x: 96, y: 34 };
const AT_THE_TREE_LINE = { x: 106, y: 42 };
/** On the path below the water, where the bridge lands once there is one. */
export const NEAR_BANK = { x: 96, y: 70 };
const BY_THE_PILE = { x: 58, y: 127 };
const ON_THE_PILE = { x: 31, y: 125 };

const chop: Step = seq(
  spawn("chop", "emoteExclaim", AT_THE_TREE_LINE, { lit: true }),
  wait(220),
  remove("chop"),
  wait(380),
);

/** Bends to the ground with the log, which rolls the last of the way onto the pile. */
const ontoThePile: Step = seq(
  face("jordan", "left"),
  animate("jordan", "setDown", 440, { frameMs: 220, loop: false }),
  remove("newLog"),
  spawn("rolled", "log", { x: 44, y: 128 }),
  arc("rolled", ON_THE_PILE, { ms: 320, height: 5 }),
  swap(),
  remove("rolled"),
);

const anotherLog: Step = seq(
  walk("jordan", NEAR_BANK, { pace: "hurry" }),
  walk("jordan", IN_THE_TREES, { pace: "hurry" }),
  wait(200),
  carry("jordan", "newLog", "log", { inFrame: true }),
  walk("jordan", NEAR_BANK, { pace: "hurry" }),
  walk("jordan", BY_THE_PILE, { pace: "hurry" }),
  ontoThePile,
  walk("jordan", "home"),
  wait(150),
);

/** The fourth log is the one that will span the stream: too long for a shoulder, and slow going. */
const theBigLog: Step = seq(
  walk("jordan", NEAR_BANK, { pace: "hurry" }),
  walk("jordan", IN_THE_TREES, { pace: "hurry" }),
  wait(300),
  chop,
  chop,
  carry("jordan", "bigLog", "sittingLogLeft"),
  walk("jordan", NEAR_BANK, { pace: "stroll" }),
  par(
    walk("jordan", BY_THE_PILE, { pace: "stroll" }),
    seq(wait(500), emote("jordan", "emoteSweat", 900)),
  ),
  face("jordan", "left"),
  par(lean("jordan", 400, -2), arc("bigLog", { x: 36, y: 129 }, { ms: 400, height: 6 })),
  swap(),
  remove("bigLog"),
  express("jordan", "smile"),
  par(hop("jordan", 320, 4), emote("jordan", "emoteSparkleA", 800)),
  express("jordan", null),
  walk("jordan", "home"),
  wait(150),
);

/** Up to the water with the axe, and no way over. */
const noWayAcross: Step = seq(
  walk("jordan", { x: 96, y: 74 }),
  wait(300),
  face("jordan", "left"),
  wait(450),
  face("jordan", "right"),
  wait(450),
  emote("jordan", "emoteQuestion", 900),
  par(shake("jordan", 500), emote("jordan", "emoteEllipsisC", 900)),
  walk("jordan", BY_AXE),
  face("jordan", "left"),
  swap(),
  par(lean("jordan", 350, -2), arc("axeInHand", "axe", { ms: 350, height: 8 })),
  show("axe"),
  remove("axeInHand"),
  emote("jordan", "emoteSweat", 800),
  walk("jordan", "home"),
  wait(200),
);

export const axe: readonly Cinematic<"axe">[] = [
  {
    item: "axe",
    to: "waiting",
    script: tossedIn("axe", SPOTS.axe, { x: -12, y: 168 }),
  },
  {
    item: "axe",
    to: "log1",
    script: seq(
      show("axe"),
      walk("jordan", BY_AXE),
      face("jordan", "left"),
      lean("jordan", 400, -2),
      hide("axe"),
      carry("jordan", "axeInHand", "axe"),
      walk("jordan", "forestPath"),
      walk("jordan", "forest"),
      walk("jordan", IN_THE_TREES, { pace: "stroll" }),
      wait(300),
      chop,
      chop,
      chop,
      carry("jordan", "newLog", "log", { inFrame: true }),
      walk("jordan", "forest", { pace: "stroll" }),
      walk("jordan", "forestPath"),
      walk("jordan", "byPile"),
      face("jordan", "left"),
      animate("jordan", "setDown", 700, { frameMs: 350, loop: false }),
      swap(),
      remove("newLog"),
      par(lean("jordan", 350, -2), arc("axeInHand", "axe", { ms: 350, height: 8 })),
      show("axe"),
      remove("axeInHand"),
      par(hop("jordan"), emote("jordan", "emoteHeart", 900)),
      walk("jordan", "home"),
      face("jordan", "right"),
      wait(250),
    ),
  },
  { item: "axe", to: "log2", script: anotherLog },
  { item: "axe", to: "log3", script: anotherLog },
  { item: "axe", to: "log4", script: theBigLog },
  { item: "axe", to: "log5", script: anotherLog },
  { item: "axe", to: "log6", script: anotherLog },
  { item: "axe", to: "log7", script: anotherLog },
  {
    item: "axe",
    to: "idle",
    script: seq(hide("axe"), carry("jordan", "axeInHand", "axe"), noWayAcross),
  },
];
