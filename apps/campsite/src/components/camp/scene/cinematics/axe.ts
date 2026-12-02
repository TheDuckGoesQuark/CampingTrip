import {
  animate,
  arc,
  carry,
  type Cinematic,
  emote,
  face,
  hide,
  hop,
  lean,
  par,
  remove,
  seq,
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

const chop: Step = seq(
  spawn("chop", "emoteExclaim", AT_THE_TREE_LINE, { lit: true }),
  wait(220),
  remove("chop"),
  wait(380),
);

export const axe: readonly Cinematic<"axe">[] = [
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
      walk("jordan", "forestPath", { pace: "stroll" }),
      walk("jordan", "byPile", { pace: "stroll" }),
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
];
