import type { Camp } from "../../engine/rules";
import { guards } from "../../engine/rules";
import { POND, SPOTS } from "../layout";
import { flicker, ripple, tossedIn, twinkle } from "./moves";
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
const BY_THE_POND = { x: 133, y: 62 };
const BY_THE_SHOVEL = { x: 172, y: 114 };
const PAST_THE_TENT = { x: 70, y: 112 };
const AT_THE_BANK = { x: 76, y: 68 };
const FACING_THE_WATER = { x: 96, y: 74 };
/** The bottom row of a bridge over the stream, which its laying frames share. */
const BRIDGE_FOOT = { x: 96, y: 61 };
const WHERE_THE_FISH_JUMPS = { x: 132, y: 57 };

const burning = (camp: Camp) => guards.fireBurning.test(camp);

/** Rings a fire that is already burning: the back of the ring, then the stones in front. */
const ringTheFire: Step = seq(
  walk("jordan", BESIDE_THE_FIRE),
  face("jordan", "right"),
  remove("spade"),
  par(
    animate("jordan", "dig", 1500, { frameMs: 300 }),
    seq(wait(700), show("firePit"), wait(500), show("firePitFront")),
  ),
  carry("jordan", "spade", "shovel"),
  twinkle({ x: 96, y: 116 }),
);

/** Out to the pond with the spade in hand, a bowl dug, and the spade flung to where it stays. */
const digTheBowl = (comingFrom: "the fire" | "his tent" | "the shovel"): Step =>
  seq(
    ...(comingFrom === "the fire" ? [ringTheFire] : []),
    ...(comingFrom === "the shovel"
      ? []
      : [walk("jordan", PAST_THE_FIRE), walk("jordan", ROUND_THE_BACK)]),
    walk("jordan", BY_THE_POND),
    face("jordan", "right"),
    remove("spade"),
    hide("shovel"),
    par(animate("jordan", "dig", 2100, { frameMs: 300 }), seq(wait(1200), swap(), ripple(POND))),
    carry("jordan", "spade", "shovel"),
    express("jordan", "smile"),
    par(hop("jordan", 320, 4), emote("jordan", "emoteSparkleA", 800)),
    remove("spade"),
    spawn("flung", "shovel", { x: 142, y: 44 }),
    par(lean("jordan", 450, 3), arc("flung", "shovel", { ms: 450, height: 12 })),
    remove("flung"),
    show("shovel"),
    wait(300),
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
      lean("jordan", 400, 3),
      hide("shovel"),
      carry("jordan", "spade", "shovel"),
      digTheBowl("the shovel"),
    ),
  },
  {
    item: "shovel",
    to: "bowl",
    when: ({ before }) => burning(before),
    script: seq(carry("jordan", "spade", "shovel"), digTheBowl("the fire")),
  },
  {
    item: "shovel",
    to: "bowl",
    script: seq(carry("jordan", "spade", "shovel"), digTheBowl("his tent")),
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
    script: seq(
      hide("bridge"),
      waterBreaksOut,
      swap(),
      looksOver(emote("jordan", "emoteExclaim", 700)),
      walk("jordan", "byPile"),
      face("jordan", "left"),
      lean("jordan", 400, -2),
      carry("jordan", "bigLog", "log", { inFrame: true }),
      walk("jordan", PAST_THE_TENT),
      par(walk("jordan", AT_THE_BANK), seq(wait(500), emote("jordan", "emoteSweat", 800))),
      face("jordan", "right"),
      remove("bigLog"),
      spawn("span", "bridgeStreamLayA", BRIDGE_FOOT),
      wait(350),
      lean("jordan", 300, 3),
      spawn("span", "bridgeStreamLayB", BRIDGE_FOOT),
      wait(220),
      spawn("span", "bridgeStreamLayC", BRIDGE_FOOT),
      wait(320),
      remove("span"),
      show("bridge"),
      express("jordan", "smile"),
      par(hop("jordan"), emote("jordan", "emoteHeart", 900)),
      express("jordan", null),
      walk("jordan", "home"),
      wait(250),
    ),
  },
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
    script: seq(
      widens,
      wait(350),
      par(fishJumps, seq(wait(450), looksOver(emote("jordan", "emoteExclaim", 800)))),
      express("jordan", "smile"),
      emote("jordan", "emoteHeart", 900),
      express("jordan", null),
      wait(200),
    ),
  },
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
