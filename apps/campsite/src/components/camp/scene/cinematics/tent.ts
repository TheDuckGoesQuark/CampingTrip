import { CROWD_IDS } from "../cast";
import { FRIEND_TENT_LEFT, SKY, SPOTS, TENT_BASE, TENT_LEFT } from "../layout";
import { arrivesWithThePack, firstPress, fromThePack, twinkle } from "./moves";
import {
  animate,
  arc,
  bob,
  type Cinematic,
  emote,
  express,
  face,
  hop,
  lean,
  par,
  raise,
  remove,
  seq,
  stagger,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

/** Right of the tent's door and in front of the pack, where he works at the pegs. */
const SITE = { x: 64, y: SKY + 124 };
/** Where the folded tent lands, in the middle of where the tent will stand. */
const ON_THE_PITCH = { x: TENT_LEFT + 24, y: TENT_BASE };
const ROUND_THE_CIRCLE = [
  { x: SPOTS.fire.x - 34, y: SPOTS.fire.y + 2 },
  { x: SPOTS.fire.x + 34, y: SPOTS.fire.y + 2 },
  { x: SPOTS.fire.x, y: SPOTS.fire.y + 22 },
];
const HER_TENT_PEAK = { x: FRIEND_TENT_LEFT + 20, y: TENT_BASE - 26 };

/** Out of the pack comes the folded tent, which he throws down and pitches. */
const pitches = (first: boolean): Step =>
  seq(
    ...(first ? [arrivesWithThePack()] : []),
    fromThePack("tentPacked", "folded"),
    walk("jordan", SITE, { pace: "hurry" }),
    face("jordan", "left"),
    par(lean("jordan", 300, -2), arc("folded", ON_THE_PITCH, { ms: 300, height: 8 })),
    par(
      raise("tent", 1600),
      seq(wait(250), remove("folded")),
      seq(
        animate("jordan", "pickUp", 800, { frameMs: 200 }),
        par(animate("jordan", "pickUpA", 800), bob("jordan", 800)),
      ),
      seq(wait(800), emote("jordan", "emoteEllipsisA", 600)),
    ),
    swap(),
    walk("jordan", "home"),
    face("jordan", "left"),
    par(hop("jordan"), emote("jordan", "emoteHeart", 800)),
    face("jordan", "right"),
    wait(150),
  );

export const tent: readonly Cinematic<"tent">[] = [
  { item: "tent", to: "pitched", when: firstPress, script: pitches(true) },
  { item: "tent", to: "pitched", script: pitches(false) },
  {
    item: "tent",
    to: "circle",
    script: seq(
      animate("jordan", "stand", 200),
      swap(),
      stagger(160, ...ROUND_THE_CIRCLE.map((at, spot) => twinkle(at, `settled${spot}`))),
      par(bob("jordan", 520, 1), seq(wait(150), express("jordan", "smile"))),
      par(hop("jordan", 300, 3), emote("jordan", "emoteHeart", 800)),
      express("jordan", null),
      wait(150),
    ),
  },
  {
    item: "tent",
    to: "twoTents",
    script: seq(
      swap(),
      express("friend", "smile"),
      par(twinkle(HER_TENT_PEAK), emote("friend", "emoteHeart", 900)),
      express("friend", null),
      wait(250),
    ),
  },
  {
    item: "tent",
    to: "full",
    script: seq(
      swap(),
      par(
        stagger(70, ...CROWD_IDS.map((id) => hop(id, 300, 4))),
        seq(wait(300), emote(CROWD_IDS[3], "emoteHeart", 900)),
        seq(wait(600), emote(CROWD_IDS[10], "emoteNote", 900)),
      ),
      wait(250),
    ),
  },
];
