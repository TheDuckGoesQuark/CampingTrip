import type { Camp } from "../../engine/rules";
import { SEATS, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import { atTheEndOf, flicker, heaveBigLog, lowerBigLog, tossedIn, twinkle } from "./moves";
import {
  animate,
  arc,
  carry,
  type Cinematic,
  emote,
  enter,
  express,
  face,
  hide,
  hop,
  lean,
  par,
  type Place,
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

/** Left of the fire and a step nearer than its base, so he is drawn in front of it. */
export const BESIDE_THE_FIRE = { x: 76, y: 138 };
const MATCH_IN_HAND = { x: 87, y: 131 };
const WOOD_SET_ASIDE = { x: 121, y: 139 };
const CAT_COMES_IN = { x: 116, y: 206 };
const CAT_SAYS_HELLO = { x: 101, y: 154 };
const FRIEND_TENT_DOOR = { x: 146, y: 116 };
const BY_THE_POT = { x: 118, y: 139 };
/** Behind whoever sits on the log, as the scenery has it. */
const SEAT_DEPTH = SEATS.left[0].y - 1;

const shovelInUse = ({ items }: Camp) => items.shovel !== "unplaced" && items.shovel !== "waiting";

const strike = (ms: number): Step =>
  par(
    animate("jordan", "crouch", ms, { frameMs: 280 }),
    seq(wait(450), flicker("match", ["matchFlareA", "matchFlareB"], MATCH_IN_HAND, ms - 450)),
  );

/** The flames leap as they take, over whatever fire the picture has. */
export const flareUp = (ms: number): Step =>
  seq(
    hide("fire"),
    spawn("flare", "campfireFlare", "fire", { lit: true }),
    wait(ms),
    remove("flare"),
    show("fire"),
  );

const startled: Step = par(
  animate("jordan", "startled", 650),
  hop("jordan", 300, 4),
  seq(express("jordan", "surprised"), emote("jordan", "emoteExclaim", 650)),
);

const talk = (actor: string, ms: number): Step =>
  seq(
    ...Array.from({ length: Math.round(ms / 360) }, () =>
      seq(express(actor, "talkA"), wait(180), express(actor, "talkB"), wait(180)),
    ),
    express(actor, "smile"),
  );

/** The cat walks in out of the grass, and the two of them say hello. */
const catArrives = (waves: boolean): Step =>
  seq(
    enter("cat", CAT_COMES_IN),
    par(
      seq(walk("cat", CAT_SAYS_HELLO), face("cat", "left")),
      seq(
        wait(700),
        express("jordan", "surprised"),
        emote("jordan", "emoteExclaim", 750),
        express("jordan", "smile"),
      ),
    ),
    wait(250),
    waves
      ? par(animate("jordan", "wave", 1100, { frameMs: 220 }), talk("jordan", 1080))
      : par(hop("jordan", 320, 4), talk("jordan", 720)),
    wait(150),
    par(
      animate("cat", "greet", 1300, { frameMs: 320 }),
      seq(wait(200), emote("cat", "emoteHeart", 1000)),
      seq(wait(500), express("jordan", "laughA"), wait(300), express("jordan", "laughB")),
    ),
    express("jordan", "smile"),
  );

/** Digs the pit where the fire will be and rings it with stones. */
const digThePit: Step = seq(
  spawn("pit", "firePitDugA", "firePit"),
  par(
    animate("jordan", "dig", 1400, { frameMs: 350 }),
    seq(wait(700), spawn("pit", "firePitDugB", "firePit")),
  ),
  remove("pit"),
  show("firePit"),
  show("firePitFront"),
  twinkle({ x: 96, y: 122 }),
);

/** Bends to the wood and shifts it, stack and all. */
const shiftsTheWood = (to: Place): Step =>
  par(animate("jordan", "pickUpA", 380), arc("stack", to, { ms: 380, height: 7 }));

/**
 * The big log by the pile goes to the fire's left for a seat before he strikes the match. The
 * picture has it there only once the fire burns, so a prop lies in its place until the swap.
 */
const bringsHisSeat: Step = seq(
  walk("jordan", atTheEndOf(SPOTS.bigLog, "right")),
  hide("bigLog"),
  heaveBigLog("jordan", "seat", SPOTS.bigLog, "right"),
  par(walk("jordan", atTheEndOf(SPOTS.logLeft, "left")), emote("jordan", "emoteSweat", 600)),
  lowerBigLog("jordan", "seat", SPOTS.logLeft, "left", SEAT_DEPTH),
);

const lighting = (camp: "pit" | "bare", seat: "a big log" | "none"): Step =>
  seq(
    ...(seat === "none" ? [] : [bringsHisSeat]),
    walk("jordan", BESIDE_THE_FIRE),
    face("jordan", "right"),
    ...(camp === "pit"
      ? [
          hide("fire"),
          spawn("stack", "campfireUnlit", "fire"),
          shiftsTheWood(WOOD_SET_ASIDE),
          digThePit,
          shiftsTheWood("fire"),
          remove("stack"),
          show("fire"),
        ]
      : []),
    hide("matches"),
    strike(1650),
    swap(),
    ...(seat === "none" ? [] : [remove("seat")]),
    par(flareUp(650), startled),
    express("jordan", "smile"),
    wait(350),
    catArrives(true),
    par(walk("jordan", "home"), walk("cat", "home")),
    express("jordan", null),
    wait(300),
  );

/** No wood: the guitar starts the fire, and he has it back out before it is more than singed. */
const lightingWithTheGuitar = (camp: "pit" | "bare"): Step =>
  seq(
    carry("jordan", "guitarInHand", "guitar"),
    walk("jordan", BESIDE_THE_FIRE),
    face("jordan", "right"),
    ...(camp === "pit"
      ? [remove("guitarInHand"), digThePit, carry("jordan", "guitarInHand", "guitar")]
      : []),
    hide("matches"),
    emote("jordan", "emoteEllipsisC", 800),
    par(shake("jordan", 500), emote("jordan", "emoteSweat", 800)),
    remove("guitarInHand"),
    spawn("kindling", "guitar", { x: 96, y: 133 }),
    animate("jordan", "pickUpA", 350),
    strike(1500),
    swap(),
    par(flareUp(650), startled),
    par(hop("jordan", 280, 3), arc("kindling", { x: 83, y: 134 }, { ms: 280, height: 8 })),
    remove("kindling"),
    carry("jordan", "guitarInHand", "guitar"),
    emote("jordan", "emoteSweat", 800),
    express("jordan", "smile"),
    catArrives(false),
    par(walk("jordan", "home"), walk("cat", "home")),
    remove("guitarInHand"),
    express("jordan", null),
    wait(300),
  );

/** Fireflies over the trees as the light goes: each is lit, so it shows in the dark. */
const fireflies: Step = seq(
  wait(500),
  par(
    seq(twinkle({ x: 34, y: 18 }, "fly0"), wait(700), twinkle({ x: 150, y: 24 }, "fly0")),
    seq(
      wait(450),
      twinkle({ x: 120, y: 12 }, "fly1"),
      wait(500),
      twinkle({ x: 62, y: 28 }, "fly1"),
    ),
    seq(
      wait(900),
      twinkle({ x: 172, y: 14 }, "fly2"),
      wait(400),
      twinkle({ x: 16, y: 30 }, "fly2"),
    ),
  ),
);

const nightFalls: Step = seq(
  par(
    fireflies,
    seq(
      wait(700),
      animate("cat", "stretch", 1000),
      wait(400),
      swap(),
      wait(300),
      emote("cat", "emoteZzzA", 650),
      emote("cat", "emoteZzzB", 650),
    ),
    seq(wait(1900), express("jordan", "smile"), emote("jordan", "emoteHeart", 900)),
  ),
  express("jordan", null),
  wait(400),
);

export const matches: readonly Cinematic<"matches">[] = [
  {
    item: "matches",
    to: "waiting",
    script: tossedIn("matchbox", SPOTS.fire, { x: 118, y: 204 }),
  },
  {
    item: "matches",
    to: "lit",
    when: ({ before }) => shovelInUse(before) && bigLogsOf(before).byPile,
    script: lighting("pit", "a big log"),
  },
  {
    item: "matches",
    to: "lit",
    when: ({ before }) => shovelInUse(before),
    script: lighting("pit", "none"),
  },
  {
    item: "matches",
    to: "lit",
    when: ({ before }) => bigLogsOf(before).byPile,
    script: lighting("bare", "a big log"),
  },
  { item: "matches", to: "lit", script: lighting("bare", "none") },
  {
    item: "matches",
    to: "litWithGuitar",
    when: ({ before }) => shovelInUse(before),
    script: lightingWithTheGuitar("pit"),
  },
  { item: "matches", to: "litWithGuitar", script: lightingWithTheGuitar("bare") },
  {
    item: "matches",
    to: "spent",
    script: seq(
      walk("jordan", BESIDE_THE_FIRE),
      face("jordan", "right"),
      hide("matches"),
      strike(1500),
      swap(),
      show("matches"),
      wait(500),
      emote("jordan", "emoteEllipsisC", 900),
      par(shake("jordan", 500), emote("jordan", "emoteSweat", 900)),
      walk("jordan", "home", { pace: "stroll" }),
      wait(250),
    ),
  },
  { item: "matches", to: "night", script: nightFalls },
  {
    item: "matches",
    to: "large",
    script: seq(
      walk("jordan", "byPile"),
      face("jordan", "left"),
      animate("jordan", "pickUp", 400, { frameMs: 240, loop: false }),
      carry("jordan", "fuel", "log", { inFrame: true }),
      walk("jordan", BESIDE_THE_FIRE),
      face("jordan", "right"),
      remove("fuel"),
      spawn("thrown", "log", { x: 82, y: 116 }),
      par(lean("jordan", 400, 2), arc("thrown", { x: 96, y: 132 }, { ms: 400, height: 9 })),
      remove("thrown"),
      swap(),
      par(flareUp(600), startled, express("friend", "surprised")),
      express("jordan", "laughA"),
      express("friend", "smile"),
      par(emote("jordan", "emoteSparkleA", 800), twinkle({ x: 96, y: 108 })),
      express("jordan", null),
      express("friend", null),
      walk("jordan", "home"),
      wait(250),
    ),
  },
  {
    item: "matches",
    to: "cooking",
    script: seq(
      walk("friend", FRIEND_TENT_DOOR),
      face("friend", "right"),
      lean("friend", 450, 2),
      carry("friend", "potInHand", "cookingPot"),
      walk("friend", BY_THE_POT),
      face("friend", "left"),
      par(lean("friend", 500, -4), seq(wait(250), remove("potInHand"), swap())),
      par(
        animate("friend", "stir", 1600, { frameMs: 270 }),
        seq(wait(500), express("jordan", "smile"), emote("jordan", "emoteHeart", 900)),
      ),
      express("friend", "smile"),
      walk("friend", "home"),
      express("jordan", null),
      express("friend", null),
      wait(250),
    ),
  },
  {
    item: "matches",
    to: "feast",
    script: seq(
      walk("friend", BY_THE_POT),
      face("friend", "left"),
      animate("friend", "stir", 1350, { frameMs: 270 }),
      animate("friend", "mugB", 700),
      express("friend", "smile"),
      swap(),
      par(
        hop("friend", 320, 4),
        emote("friend", "emoteHeart", 900),
        seq(wait(300), express("jordan", "smile"), emote("jordan", "emoteSparkleA", 800)),
      ),
      animate("friend", "clap", 600, { frameMs: 150 }),
      walk("friend", "home"),
      express("jordan", null),
      express("friend", null),
      wait(250),
    ),
  },
];
