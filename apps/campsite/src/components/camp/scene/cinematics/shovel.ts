import type { Camp } from "../../engine/rules";
import { guards } from "../../engine/rules";
import { type Point, POND, SEATS, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import { atTheEndOf, flicker, heaveBigLog, lowerBigLog, ripple, tossedIn, twinkle } from "./moves";
import {
  animate,
  arc,
  bob,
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
  stagger,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

const BESIDE_THE_FIRE = { x: 74, y: 140 };
/** Behind the fire, clear of its flames and of the lights heaped by the tent. */
const ROUND_THE_BACK = { x: 102, y: 110 };
/** Between the tent and the fire, where the way to a seat leaves the ring of stones alone. */
const PAST_THE_FIRE = { x: 78, y: 122 };
/** On the shovel's side of the pond, a spade's reach from the water. */
const DIGS_FROM = { x: POND.x + 17, y: POND.y + 8 };
/** Where the `dig` frames put the blade on the spot the shovel rests. */
const BY_THE_SHOVEL = { x: SPOTS.shovel.x - 13, y: SPOTS.shovel.y + 1 };
const TOSSED_FROM = { x: 104, y: 204 };
const LANDS_BY_HIS_TENT = { x: 80, y: 136 };
const LANDS_BY_THE_FIRE = { x: 86, y: 142 };
const PAST_THE_TENT = { x: 70, y: 112 };
/** Near enough to the path to stand the log on its end there. */
const AT_THE_BANK = { x: 84, y: 68 };
const ON_THE_PATH = { x: 96, y: 70 };
const IN_THE_TREES = { x: 96, y: 34 };
const AT_THE_TREE_LINE = { x: 108, y: 40 };
const FACING_THE_WATER = { x: 96, y: 74 };
/** The bottom row of a bridge over the stream, which its laying frames share. */
const BRIDGE_FOOT = { x: 96, y: 61 };
const WHERE_THE_FISH_JUMPS = { x: 132, y: 57 };
/** Behind whoever sits on the log, as the scenery has it. */
const SEAT_DEPTH = SEATS.left[0].y - 1;

const burning = (camp: Camp) => guards.fireBurning.test(camp);

const shoulderTheShovel = carry("jordan", "spade", "shovel", {
  inFrame: true,
  frames: "carryShovel",
});

/** Bends for the shovel in front of him and comes up with it over his shoulder. */
const picksUpTheShovel: Step = seq(
  animate("jordan", "pickUpA", 260),
  hide("shovel"),
  carry("jordan", "spade", "shovel"),
  animate("jordan", "pickUpB", 140),
  shoulderTheShovel,
);

/** The shovel is lobbed in to land in front of him. */
const shovelLands = (at: Point): Step =>
  seq(
    spawn("spade", "shovel", TOSSED_FROM),
    arc("spade", at, { ms: 520, height: 20 }),
    arc("spade", at, { ms: 160, height: 3 }),
  );

/** Rings a fire that is already burning: the back of the ring, then the stones in front. */
const ringTheFire: Step = seq(
  par(
    animate("jordan", "dig", 1500, { frameMs: 300 }),
    seq(wait(700), show("firePit"), wait(500), show("firePitFront")),
  ),
  twinkle({ x: 96, y: 116 }),
);

/** Pushes the shovel into the ground where it stays, and lets go once it has stopped quivering. */
const plantsTheShovel: Step = seq(
  walk("jordan", BY_THE_SHOVEL),
  face("jordan", "right"),
  remove("spade"),
  par(animate("jordan", "digA", 420), bob("jordan", 420, 1)),
  spawn("planted", "shovelStuck", "shovel"),
  par(shake("planted", 280, 1), lean("jordan", 280, -1)),
  remove("planted"),
  show("shovel"),
);

/** Out to the pond with the shovel on his shoulder, a bowl dug, and the shovel planted close by. */
const digTheBowl: Step = seq(
  walk("jordan", DIGS_FROM),
  face("jordan", "left"),
  par(animate("jordan", "dig", 2100, { frameMs: 300 }), seq(wait(1200), swap(), ripple(POND))),
  express("jordan", "smile"),
  par(hop("jordan", 320, 4), emote("jordan", "emoteSparkleA", 700)),
  plantsTheShovel,
  wait(200),
  express("jordan", null),
  walk("jordan", ROUND_THE_BACK),
  walk("jordan", PAST_THE_FIRE),
  walk("jordan", "home"),
  wait(250),
);

const looksOver = (reaction: Step): Step =>
  seq(express("jordan", "surprised"), reaction, express("jordan", null));

/** Water breaking out of the pond along the line the stream takes, right to left. */
const waterBreaksOut: Step = seq(
  stagger(90, ...[150, 118, 86, 54, 22].map((x, ring) => ripple({ x, y: 56 }, `ripple${ring}`))),
);

const widens: Step = par(
  ripple({ x: 40, y: 60 }, "ripple0"),
  ripple({ x: 150, y: 60 }, "ripple1"),
  seq(wait(170), swap()),
);

const fishJumps: Step = seq(
  flicker("fish", ["fishJumpA", "fishJumpB", "fishJumpC", "fishJumpD"], WHERE_THE_FISH_JUMPS, 880, {
    frameMs: 220,
    lit: false,
  }),
  ripple({ x: WHERE_THE_FISH_JUMPS.x + 8, y: WHERE_THE_FISH_JUMPS.y }, "ripple", true),
);

/** The log goes down across the water a frame at a time, and then it is the picture's bridge. */
const laysTheBridge: Step = seq(
  face("jordan", "right"),
  remove("carriedBigLog"),
  spawn("span", "bridgeStreamLayA", BRIDGE_FOOT),
  animate("jordan", "pickUpB", 350),
  lean("jordan", 300, 3),
  spawn("span", "bridgeStreamLayB", BRIDGE_FOOT),
  wait(220),
  spawn("span", "bridgeStreamLayC", BRIDGE_FOOT),
  wait(320),
  remove("span"),
  show("bridge"),
);

/**
 * The picture drops his spare big log as the water comes, so a prop stands in until he lifts it:
 * the seat from its left end, the one by the pile from its right, where there is room to stand.
 */
const bridgesTheStream = (spare: "logLeft" | "bigLog"): Step => {
  const end = spare === "logLeft" ? "left" : "right";
  return seq(
    hide("bridge"),
    waterBreaksOut,
    spawn("spare", "sittingLogLeft", spare, spare === "logLeft" ? { depth: SEAT_DEPTH } : {}),
    swap(),
    looksOver(emote("jordan", "emoteExclaim", 600)),
    walk("jordan", atTheEndOf(SPOTS[spare], end)),
    remove("spare"),
    heaveBigLog("jordan", "carriedBigLog", SPOTS[spare], end),
    par(
      seq(walk("jordan", PAST_THE_TENT, { pace: "stroll" }), walk("jordan", AT_THE_BANK)),
      emote("jordan", "emoteSweat", 800),
    ),
    laysTheBridge,
    express("jordan", "smile"),
    par(hop("jordan"), emote("jordan", "emoteHeart", 800)),
    express("jordan", null),
    walk("jordan", "home"),
    wait(250),
  );
};

const clunk: Step = seq(
  spawn("clunk", "clunk", AT_THE_TREE_LINE, { lit: true }),
  shake("clunk", 210, 1),
  spawn("clunk", "clunkB", AT_THE_TREE_LINE, { lit: true }),
  wait(140),
  remove("clunk"),
  wait(200),
);

/**
 * Over the bridge for another big log and back to set it down, before the river widens: the
 * picture only gains the log at the swap, so a prop lies there until then.
 */
const fetchesAnother = (spare: "logLeft" | "bigLog"): Step => {
  const end = spare === "logLeft" ? "left" : "right";
  return seq(
    walk("jordan", ON_THE_PATH),
    walk("jordan", IN_THE_TREES),
    wait(150),
    clunk,
    clunk,
    carry("jordan", "replacement", "sittingLogLeft", { inFrame: true, frames: "carryBig" }),
    walk("jordan", ON_THE_PATH),
    par(
      seq(walk("jordan", PAST_THE_TENT), walk("jordan", atTheEndOf(SPOTS[spare], end))),
      seq(wait(600), emote("jordan", "emoteSweat", 800)),
    ),
    lowerBigLog(
      "jordan",
      "replacement",
      SPOTS[spare],
      end,
      spare === "logLeft" ? SEAT_DEPTH : undefined,
    ),
  );
};

const riverWidens = (spare: "logLeft" | "bigLog"): Step =>
  seq(
    fetchesAnother(spare),
    face("jordan", "right"),
    par(widens, seq(wait(170), remove("replacement"))),
    wait(250),
    par(fishJumps, seq(wait(450), looksOver(emote("jordan", "emoteExclaim", 700)))),
    express("jordan", "smile"),
    par(walk("jordan", "home"), emote("jordan", "emoteHeart", 800)),
    express("jordan", null),
    wait(200),
  );

export const shovel: readonly Cinematic<"shovel">[] = [
  {
    item: "shovel",
    to: "waiting",
    script: tossedIn("shovel", SPOTS.shovel, { x: 204, y: 150 }),
  },
  {
    item: "shovel",
    to: "bowl",
    when: ({ before }) => before.items.shovel === "waiting",
    script: seq(
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      walk("jordan", BY_THE_SHOVEL),
      face("jordan", "right"),
      picksUpTheShovel,
      digTheBowl,
    ),
  },
  {
    item: "shovel",
    to: "bowl",
    when: ({ before }) => burning(before),
    script: seq(
      hide("shovel"),
      par(
        shovelLands(LANDS_BY_THE_FIRE),
        seq(walk("jordan", BESIDE_THE_FIRE), face("jordan", "right")),
      ),
      picksUpTheShovel,
      ringTheFire,
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      digTheBowl,
    ),
  },
  {
    item: "shovel",
    to: "bowl",
    script: seq(
      hide("shovel"),
      shovelLands(LANDS_BY_HIS_TENT),
      picksUpTheShovel,
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      digTheBowl,
    ),
  },
  {
    item: "shovel",
    to: "pond",
    script: seq(
      ripple(POND),
      swap(),
      par(
        ripple({ x: POND.x - 7, y: POND.y + 2 }, "ripple0"),
        ripple({ x: POND.x + 8, y: POND.y - 1 }, "ripple1"),
        seq(wait(150), express("jordan", "smile"), emote("jordan", "emoteSparkleA", 900)),
      ),
      twinkle({ x: POND.x, y: POND.y - 6 }),
      express("jordan", null),
      wait(250),
    ),
  },
  {
    item: "shovel",
    to: "stream",
    when: ({ before }) => bigLogsOf(before).leftSeat,
    script: bridgesTheStream("logLeft"),
  },
  { item: "shovel", to: "stream", script: bridgesTheStream("bigLog") },
  {
    item: "shovel",
    to: "strandedStream",
    script: seq(
      waterBreaksOut,
      swap(),
      looksOver(emote("jordan", "emoteExclaim", 800)),
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", FACING_THE_WATER),
      face("jordan", "left"),
      wait(450),
      face("jordan", "right"),
      wait(450),
      emote("jordan", "emoteQuestion", 900),
      par(shake("jordan", 500), emote("jordan", "emoteSweat", 900)),
      walk("jordan", PAST_THE_FIRE, { pace: "stroll" }),
      walk("jordan", "home"),
      wait(250),
    ),
  },
  {
    item: "shovel",
    to: "wide",
    when: ({ after }) => bigLogsOf(after).leftSeat,
    script: riverWidens("logLeft"),
  },
  { item: "shovel", to: "wide", script: riverWidens("bigLog") },
  {
    item: "shovel",
    to: "strandedWide",
    script: seq(
      widens,
      wait(300),
      emote("jordan", "emoteEllipsisC", 900),
      par(shake("jordan", 500), emote("jordan", "emoteSweat", 900)),
      wait(250),
    ),
  },
];
