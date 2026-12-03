import { CROWD_IDS } from "../cast";
import { FRIEND_TENT_LEFT, SPOTS, TENT_BASE } from "../layout";
import { twinkle } from "./moves";
import {
  animate,
  bob,
  type Cinematic,
  emote,
  enter,
  express,
  face,
  hop,
  par,
  raise,
  seq,
  stagger,
  swap,
  wait,
  walk,
} from "./steps";

const SITE = { x: 72, y: 122 };
const ROUND_THE_CIRCLE = [
  { x: SPOTS.fire.x - 34, y: SPOTS.fire.y + 2 },
  { x: SPOTS.fire.x + 34, y: SPOTS.fire.y + 2 },
  { x: SPOTS.fire.x, y: SPOTS.fire.y + 22 },
];
const HER_TENT_PEAK = { x: FRIEND_TENT_LEFT + 20, y: TENT_BASE - 26 };

export const tent: readonly Cinematic<"tent">[] = [
  {
    item: "tent",
    to: "pitched",
    script: seq(
      enter("jordan", "offstage"),
      walk("jordan", "home"),
      face("jordan", "left"),
      wait(200),
      face("jordan", "right"),
      wait(200),
      emote("jordan", "emoteExclaim", 500),
      walk("jordan", SITE),
      face("jordan", "left"),
      par(
        raise("tent", 1800),
        seq(
          animate("jordan", "pickUp", 900, { frameMs: 225 }),
          par(animate("jordan", "pickUpA", 900), bob("jordan", 900)),
        ),
        seq(wait(900), emote("jordan", "emoteEllipsisA", 700)),
      ),
      swap(),
      walk("jordan", "home"),
      face("jordan", "left"),
      par(hop("jordan"), emote("jordan", "emoteHeart", 800)),
      face("jordan", "right"),
      wait(150),
    ),
  },
  {
    item: "tent",
    to: "circle",
    script: seq(
      animate("jordan", "stand", 450),
      swap(),
      stagger(180, ...ROUND_THE_CIRCLE.map((at, spot) => twinkle(at, `settled${spot}`))),
      par(bob("jordan", 780, 1), seq(wait(200), express("jordan", "smile"))),
      par(hop("jordan", 300, 3), emote("jordan", "emoteHeart", 900)),
      express("jordan", null),
      wait(250),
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
