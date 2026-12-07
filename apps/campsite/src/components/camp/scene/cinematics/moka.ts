import { CUPS, SKY, SPOTS } from "../layout";
import { arrivesWithThePack, firstPress, fromThePack } from "./moves";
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
  type Moment,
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

const BY_THE_COLD_FIRE = { x: 90, y: SKY + 150 };
// Whatever is lit is drawn over everyone at night, so he stands clear of the fire and the grill.
const BY_THE_GRILL = { x: 120, y: SKY + 126 };
const ROUND_THE_FIRE = [
  { x: 76, y: SKY + 124 },
  { x: 116, y: SKY + 119 },
];
/** Where the pot's base rests once it is on the grill. */
const ON_THE_GRILL = { x: SPOTS.grill.x, y: SPOTS.grill.y - 5 };
const HER_SIDE_OF_THE_POT = { x: 124, y: SKY + 140 };

const friendHere = ({ after }: Moment) =>
  ["held", "strung", "everywhere"].includes(after.items.lights);
const wasCold = ({ before }: Moment) => before.items.moka === "unlit";
const wasWaiting = ({ before }: Moment) => before.items.moka === "waiting";

const thinks: Step = seq(
  emote("jordan", "emoteEllipsisA", 220),
  emote("jordan", "emoteEllipsisB", 220),
  emote("jordan", "emoteEllipsisC", 450),
);

const comesToTheGrill: Step = seq(
  walk("jordan", ROUND_THE_FIRE[0], { pace: "hurry" }),
  walk("jordan", ROUND_THE_FIRE[1], { pace: "hurry" }),
  walk("jordan", BY_THE_GRILL, { pace: "hurry" }),
  face("jordan", "left"),
);

const goesHome: Step = seq(
  walk("jordan", ROUND_THE_FIRE[1]),
  walk("jordan", ROUND_THE_FIRE[0]),
  walk("jordan", "home"),
);

const comesWithThePot: Step = seq(fromThePack("mokaPot", "pot"), comesToTheGrill);

/** The cold pot sits just below the grill: it stays where it is until he lifts it on. */
const comesForTheColdPot: Step = seq(
  comesToTheGrill,
  hide("moka"),
  spawn("pot", "mokaPot", "mokaCold", { lit: true }),
);

/** The grill goes over the edge of the fire, the pot goes on it, and neither is the scenery yet. */
const setsItOnTheGrill: Step = seq(
  spawn("grill", "grill", { by: "jordan", dx: -8 }, { lit: true }),
  par(lean("jordan", 380, -2), arc("grill", "grill", { ms: 380, height: 6 })),
  wait(250),
  par(lean("jordan", 400, -3), arc("pot", ON_THE_GRILL, { ms: 400, height: 9 })),
  remove("pot"),
  remove("grill"),
  spawn("brewing", "mokaPotOnGrill", "grill", { lit: true }),
);

// She waits for him to step away from the grill before she takes his place.
const friendPours: Step = seq(
  wait(650),
  walk("friend", HER_SIDE_OF_THE_POT),
  face("friend", "left"),
  lean("friend", 380, -3),
  animate("friend", "mugA", 420),
  par(
    animate("friend", "mugB", 650),
    seq(wait(200), express("friend", "smile"), emote("friend", "emoteHeart", 800)),
  ),
  animate("friend", "mugA", 250),
  walk("friend", "home"),
  express("friend", null),
);

const brews = (start: Step, friend: boolean): Step =>
  seq(
    start,
    setsItOnTheGrill,
    thinks,
    swap(),
    remove("brewing"),
    show("moka"),
    wait(150),
    par(
      seq(
        lean("jordan", 400, -3),
        express("jordan", "smile"),
        par(goesHome, emote("jordan", "emoteHeart", 900)),
        express("jordan", null),
      ),
      friend ? friendPours : wait(0),
    ),
    wait(250),
  );

const SMOKE = ["mokaPotScorchedA", "mokaPotScorchedB"];

/** The pot in his hand, smoking, while he flaps at it. */
const smokesInHisHand = (ms: number): Step =>
  seq(
    ...Array.from({ length: Math.floor(ms / 200) }, (_, frame) =>
      seq(carry("jordan", "hot", SMOKE[frame % SMOKE.length]), wait(200)),
    ),
  );

const friendLaughs: Step = seq(
  wait(200),
  par(
    animate("friend", "laugh", 1200),
    seq(
      emote("friend", "emoteLaughA", 400),
      emote("friend", "emoteLaughB", 400),
      emote("friend", "emoteLaughA", 400),
    ),
    seq(
      ...Array.from({ length: 7 }, (_, flap) =>
        seq(express("friend", flap % 2 ? "laughB" : "laughA"), wait(170)),
      ),
      express("friend", null),
    ),
  ),
);

const scorches = (friend: boolean): Step =>
  seq(
    comesWithThePot,
    setsItOnTheGrill,
    wait(500),
    swap(),
    remove("brewing"),
    wait(300),
    express("jordan", "surprised"),
    par(
      animate("jordan", "startled", 650),
      hop("jordan", 300, 4),
      emote("jordan", "emoteExclaim", 650),
    ),
    lean("jordan", 260, -3),
    hide("moka"),
    spawn("bare", "grill", "grill", { lit: true }),
    par(
      smokesInHisHand(1400),
      animate("jordan", "wave", 1400, { frameMs: 120 }),
      shake("jordan", 1400, 1),
      emote("jordan", "emoteSweat", 1400),
      friend ? friendLaughs : wait(0),
    ),
    express("jordan", null),
    par(lean("jordan", 400, -3), arc("hot", ON_THE_GRILL, { ms: 400, height: 9 })),
    remove("hot"),
    remove("bare"),
    show("moka"),
    wait(300),
    thinks,
    goesHome,
    wait(250),
  );

const looksAtTheColdPot: Step = seq(
  wait(400),
  emote("jordan", "emoteQuestion", 800),
  thinks,
  bob("jordan", 520, 1),
  walk("jordan", "home"),
  wait(200),
);

const POT_SPOUT = { x: SPOTS.grill.x, y: SPOTS.grill.y - 12 };

/** A mug lobbed out from the pot to each cup's place, hers at her feet, one after another. */
const mugsGoRound: Step = seq(
  par(hop("friend", 300, 3), emote("friend", "emoteSpeechA", 700)),
  stagger(
    170,
    ...CUPS.map((at, cup) =>
      seq(
        spawn(`mug${cup}`, "coffeeCup", POT_SPOUT, { lit: true }),
        arc(`mug${cup}`, at, { ms: 620, height: 16 }),
      ),
    ),
  ),
  swap(),
  ...CUPS.map((_, cup) => remove(`mug${cup}`)),
  par(lean("friend", 800, -2), seq(wait(200), emote("friend", "emoteHeart", 900))),
  wait(200),
);

/** Out of the pack, and down where the fire will be lit. */
const putsDownThePot = (first: boolean): Step =>
  seq(
    ...(first ? [arrivesWithThePack()] : []),
    fromThePack("mokaPot", "pot"),
    walk("jordan", BY_THE_COLD_FIRE),
    face("jordan", "right"),
    par(lean("jordan", 400, 2), arc("pot", "mokaCold", { ms: 400, height: 5 })),
    swap(),
    remove("pot"),
  );

const setsOutThePot = (first: boolean): Step =>
  seq(putsDownThePot(first), walk("jordan", "home"), wait(150));

export const moka: readonly Cinematic<"moka">[] = [
  { item: "moka", to: "waiting", when: firstPress, script: setsOutThePot(true) },
  { item: "moka", to: "waiting", script: setsOutThePot(false) },
  {
    item: "moka",
    to: "unlit",
    when: wasWaiting,
    script: seq(
      walk("jordan", BY_THE_COLD_FIRE),
      face("jordan", "right"),
      lean("jordan", 400, 2),
      swap(),
      looksAtTheColdPot,
    ),
  },
  {
    item: "moka",
    to: "unlit",
    script: seq(putsDownThePot(false), looksAtTheColdPot),
  },
  {
    item: "moka",
    to: "fresh",
    when: (moment) => wasCold(moment) && friendHere(moment),
    script: brews(comesForTheColdPot, true),
  },
  { item: "moka", to: "fresh", when: wasCold, script: brews(comesForTheColdPot, false) },
  { item: "moka", to: "fresh", when: friendHere, script: brews(comesWithThePot, true) },
  { item: "moka", to: "fresh", script: brews(comesWithThePot, false) },
  { item: "moka", to: "scorched", when: friendHere, script: scorches(true) },
  { item: "moka", to: "scorched", script: scorches(false) },
  {
    item: "moka",
    to: "stale",
    script: seq(wait(350), swap(), wait(450), thinks, bob("jordan", 520, 1), wait(250)),
  },
  { item: "moka", to: "shared", script: mugsGoRound },
];
