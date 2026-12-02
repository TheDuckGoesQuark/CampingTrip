import {
  bob,
  type Cinematic,
  emote,
  enter,
  face,
  hop,
  par,
  raise,
  seq,
  swap,
  wait,
  walk,
} from "./steps";

const SITE = { x: 72, y: 122 };

export const tent: readonly Cinematic<"tent">[] = [
  {
    item: "tent",
    to: "pitched",
    script: seq(
      enter("jordan", "offstage"),
      walk("jordan", "home", { pace: "stroll" }),
      face("jordan", "left"),
      wait(350),
      face("jordan", "right"),
      wait(350),
      emote("jordan", "emoteExclaim", 700),
      walk("jordan", SITE),
      face("jordan", "left"),
      par(
        raise("tent", 1800),
        bob("jordan", 1800),
        seq(wait(900), emote("jordan", "emoteEllipsisA", 800)),
      ),
      swap(),
      walk("jordan", "home", { pace: "stroll" }),
      face("jordan", "left"),
      par(hop("jordan"), emote("jordan", "emoteHeart", 900)),
      face("jordan", "right"),
      wait(250),
    ),
  },
];
