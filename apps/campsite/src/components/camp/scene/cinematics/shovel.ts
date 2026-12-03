import type { Camp } from "../../engine/rules";
import { guards } from "../../engine/rules";
import { sizeOf } from "../grids";
import { type Point, POND, SEATS, SKY, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import {
  arrivesWithThePack,
  AT_THE_PILE,
  atTheEndOf,
  AXE_IN_HAND,
  fetchesTheShovel,
  firstPress,
  flicker,
  heaveBigLog,
  leansTheAxeBack,
  lowerBigLog,
  ROUND_THE_TENT,
  plantsTheShovel,
  ripple,
  SHOVEL_IN_HAND,
  shouldersTheShovel,
  takesTheAxe,
  tossedIn,
  twinkle,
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
  lean,
  par,
  rain,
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

const BESIDE_THE_FIRE = { x: 74, y: SKY + 140 };
/** Behind the fire, clear of its flames and of the lights heaped by the tent. */
const ROUND_THE_BACK = { x: 102, y: SKY + 110 };
/** Between the tent and the fire, where the way to a seat leaves the ring of stones alone. */
const PAST_THE_FIRE = { x: 78, y: SKY + 122 };
/** On the shovel's side of the pond, a spade's reach from the water. */
const DIGS_FROM = { x: POND.x + 17, y: POND.y + 8 };
const TOSSED_FROM = { x: 104, y: SKY + 204 };
const LANDS_BY_HIS_TENT = { x: 80, y: SKY + 136 };
const LANDS_BY_THE_FIRE = { x: 86, y: SKY + 142 };
const PAST_THE_TENT = { x: 70, y: SKY + 112 };
/** Near enough to the path to stand the log on its end there. */
const AT_THE_BANK = { x: 84, y: SKY + 68 };
const ON_THE_PATH = { x: 96, y: SKY + 70 };
const IN_THE_TREES = { x: 96, y: SKY + 34 };
const AT_THE_TREE_LINE = { x: 108, y: SKY + 40 };
const FACING_THE_WATER = { x: 96, y: SKY + 74 };
/** The bottom row of a bridge over the stream, which its laying frames share. */
const BRIDGE_FOOT = { x: 96, y: SKY + 61 };
const WHERE_THE_FISH_JUMPS = { x: 132, y: SKY + 57 };
/** Behind whoever sits on the log, as the scenery has it. */
const SEAT_DEPTH = SEATS.left[0].y - 1;
/** Where a sprite the size of the hole stands to lie square over it. */
const IN_THE_HOLE = {
  x: POND.x,
  y: Math.round(POND.y - sizeOf("holeDry").height / 2) + sizeOf("holeDry").height,
};

const burning = (camp: Camp) => guards.fireBurning.test(camp);

/** The shovel is lobbed in to land in front of him. */
const shovelLands = (at: Point): Step =>
  seq(
    spawn(SHOVEL_IN_HAND, "shovel", TOSSED_FROM),
    arc(SHOVEL_IN_HAND, at, { ms: 520, height: 20 }),
    arc(SHOVEL_IN_HAND, at, { ms: 160, height: 3 }),
  );

/** Rings a fire that is already burning: the back of the ring, then the stones in front. */
const ringTheFire: Step = seq(
  par(
    animate("jordan", "dig", 1500, { frameMs: 300 }),
    seq(wait(700), show("firePit"), wait(500), show("firePitFront")),
  ),
  twinkle({ x: 96, y: SKY + 116 }),
);

const OUT_OF_THE_HOLE = { x: POND.x + 4, y: POND.y + 4 };

const clodFlies = (prop: string, to: Point): Step =>
  seq(
    spawn(prop, "dirtClod", OUT_OF_THE_HOLE),
    arc(prop, to, { ms: 360, height: 12 }),
    remove(prop),
  );

/** Out to the pond with the shovel on his shoulder, a hole dug, and the shovel planted close by. */
const digTheBowl: Step = seq(
  walk("jordan", DIGS_FROM),
  face("jordan", "left"),
  par(
    animate("jordan", "dig", 1800, { frameMs: 300 }),
    seq(wait(350), clodFlies("clod0", { x: POND.x - 14, y: POND.y + 9 })),
    seq(wait(950), clodFlies("clod1", { x: POND.x + 12, y: POND.y + 10 })),
    seq(
      wait(1250),
      swap(),
      flicker("dust", ["dustPuffA", "dustPuffB"], { x: POND.x, y: POND.y + 7 }, 510, {
        frameMs: 170,
        lit: false,
      }),
    ),
  ),
  express("jordan", "smile"),
  par(hop("jordan", 300, 4), emote("jordan", "emoteSparkleA", 600)),
  plantsTheShovel("jordan"),
  express("jordan", null),
  walk("jordan", ROUND_THE_BACK, { pace: "hurry" }),
  walk("jordan", PAST_THE_FIRE),
  walk("jordan", "home"),
  wait(150),
);

const looksOver = (reaction: Step): Step =>
  seq(express("jordan", "surprised"), reaction, express("jordan", null));

/** Where the cloud stands once it has blown over, high in the sky band and clear of the trees. */
const CLOUD_OVER = SKY - 6;
const UNDER_THE_TENT = { x: 52, y: SKY + 116 };

const cloudBlowsOver = (prop: string, from: number, to: number): Step =>
  seq(
    spawn(prop, "rainCloud", { x: from, y: CLOUD_OVER }),
    arc(prop, { x: to, y: CLOUD_OVER }, { ms: 1000, height: 0 }),
  );

/** A drop lands on his upturned hand. */
const firstDrop: Step = seq(
  spawn("drop", "raindrop", { by: "jordan", dx: 8, dy: -44 }, { lit: true }),
  arc("drop", { by: "jordan", dx: 8, dy: -22 }, { ms: 320, height: 0 }),
  remove("drop"),
);

/**
 * Clouds blow over, he holds a hand out to the first drop, and as it pours he runs for the tent
 * and watches the hole fill from under its edge, a stage at a time, until it is the picture's pond.
 */
const rainFillsTheHole: Step = seq(
  par(
    cloudBlowsOver("cloud0", -30, 52),
    cloudBlowsOver("cloud1", 222, 140),
    seq(wait(500), express("jordan", "surprised"), emote("jordan", "emoteQuestion", 500)),
  ),
  par(animate("jordan", "waveA", 800), seq(wait(150), firstDrop, wait(250), firstDrop)),
  remove("cloud0"),
  remove("cloud1"),
  par(
    rain(3300),
    seq(
      par(walk("jordan", UNDER_THE_TENT, { pace: "run" }), emote("jordan", "emoteSweat", 600)),
      face("jordan", "right"),
      express("jordan", null),
    ),
    seq(
      wait(800),
      spawn("filling", "holeFillA", IN_THE_HOLE, { depth: 0 }),
      wait(800),
      spawn("filling", "holeFillB", IN_THE_HOLE, { depth: 0 }),
      wait(800),
      swap(),
      remove("filling"),
    ),
  ),
);

/** Water breaking out of the pond along the line the stream takes, right to left. */
const waterBreaksOut: Step = seq(
  stagger(
    90,
    ...[150, 118, 86, 54, 22].map((x, ring) => ripple({ x, y: SKY + 56 }, `ripple${ring}`)),
  ),
);

const widens: Step = par(
  ripple({ x: 40, y: SKY + 60 }, "ripple0"),
  ripple({ x: 150, y: SKY + 60 }, "ripple1"),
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
  wait(120),
);

/**
 * With the axe from the pile, over the bridge for another big log and back to set it down before
 * the river widens: the picture only gains the log at the swap, so a prop lies there until then.
 */
const fetchesAnother = (spare: "logLeft" | "bigLog"): Step => {
  const end = spare === "logLeft" ? "left" : "right";
  return seq(
    takesTheAxe,
    walk("jordan", ROUND_THE_TENT, { pace: "hurry" }),
    walk("jordan", ON_THE_PATH, { pace: "hurry" }),
    walk("jordan", IN_THE_TREES, { pace: "hurry" }),
    clunk,
    clunk,
    remove(AXE_IN_HAND),
    carry("jordan", "replacement", "sittingLogLeft", { inFrame: true, frames: "carryBig" }),
    walk("jordan", ON_THE_PATH, { pace: "hurry" }),
    par(
      seq(
        walk("jordan", PAST_THE_TENT, { pace: "hurry" }),
        walk("jordan", atTheEndOf(SPOTS[spare], end), { pace: "hurry" }),
      ),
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
    par(
      seq(walk("jordan", AT_THE_PILE, { pace: "hurry" }), leansTheAxeBack),
      seq(wait(400), par(widens, seq(wait(170), remove("replacement")))),
    ),
    face("jordan", "right"),
    par(fishJumps, seq(wait(450), looksOver(emote("jordan", "emoteExclaim", 700)))),
    express("jordan", "smile"),
    par(walk("jordan", "home"), emote("jordan", "emoteHeart", 800)),
    express("jordan", null),
    wait(100),
  );

const thrownIn = tossedIn("shovel", SPOTS.shovel, { x: 204, y: SKY + 150 });

export const shovel: readonly Cinematic<"shovel">[] = [
  { item: "shovel", to: "waiting", when: firstPress, script: seq(arrivesWithThePack(), thrownIn) },
  { item: "shovel", to: "waiting", script: thrownIn },
  {
    item: "shovel",
    to: "bowl",
    when: ({ before }) => before.items.shovel === "waiting" && burning(before),
    script: seq(
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      fetchesTheShovel("jordan"),
      walk("jordan", ROUND_THE_BACK),
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", BESIDE_THE_FIRE),
      face("jordan", "right"),
      ringTheFire,
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      digTheBowl,
    ),
  },
  {
    item: "shovel",
    to: "bowl",
    when: ({ before }) => before.items.shovel === "waiting",
    script: seq(
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      fetchesTheShovel("jordan"),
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
      shouldersTheShovel("jordan"),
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
      shouldersTheShovel("jordan"),
      walk("jordan", PAST_THE_FIRE),
      walk("jordan", ROUND_THE_BACK),
      digTheBowl,
    ),
  },
  {
    item: "shovel",
    to: "pond",
    script: seq(
      rainFillsTheHole,
      express("jordan", "smile"),
      par(
        walk("jordan", "home"),
        ripple({ x: POND.x - 7, y: POND.y + 2 }, "ripple0"),
        seq(wait(200), twinkle({ x: POND.x, y: POND.y - 6 })),
        seq(wait(300), emote("jordan", "emoteHeart", 800)),
      ),
      express("jordan", null),
      wait(200),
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
