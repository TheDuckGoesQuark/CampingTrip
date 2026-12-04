import { type Camp, logsOf } from "../../engine/rules";
import { SEATS, SKY, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import { GUITAR_SET_ASIDE } from "./guitarAside";
import {
  arrivesWithThePack,
  atTheEndOf,
  fetchesTheShovel,
  fireGoesOut,
  firstPress,
  flicker,
  fromThePack,
  heaveBigLog,
  lowerBigLog,
  plantsTheShovel,
  twinkle,
} from "./moves";
import {
  animate,
  arc,
  carry,
  type Cinematic,
  dusk,
  emote,
  enter,
  exit,
  express,
  face,
  hide,
  hop,
  lean,
  type Moment,
  par,
  redraw,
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
export const BESIDE_THE_FIRE = { x: 76, y: SKY + 138 };
const MATCH_IN_HAND = { x: 87, y: SKY + 131 };
const CAT_COMES_IN = { x: 116, y: SKY + 206 };
const CAT_SAYS_HELLO = { x: 101, y: SKY + 154 };
const FRIEND_TENT_DOOR = { x: 146, y: SKY + 116 };
const BY_THE_POT = { x: 118, y: SKY + 139 };
const WITHIN_REACH_OF_THE_PILE = { x: SPOTS.pile.x + 13, y: SPOTS.pile.y + 2 };
/** Up and left of the pit, so the way from it to the shovel keeps off the stones. */
const CLEAR_OF_THE_PIT = { x: 80, y: SKY + 122 };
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
    waves
      ? par(animate("jordan", "wave", 880, { frameMs: 220 }), talk("jordan", 720))
      : par(hop("jordan", 320, 4), talk("jordan", 720)),
    par(
      animate("cat", "greet", 1000, { frameMs: 250 }),
      seq(wait(150), emote("cat", "emoteHeart", 850)),
      seq(wait(500), express("jordan", "laughA"), wait(300), express("jordan", "laughB")),
    ),
    express("jordan", "smile"),
  );

/**
 * Fetches the shovel from where it stands, digs the pit where the fire will be and rings it with
 * stones, then takes the shovel back.
 */
const digThePit: Step = seq(
  fetchesTheShovel("jordan", "hurry"),
  walk("jordan", BESIDE_THE_FIRE, { pace: "hurry" }),
  face("jordan", "right"),
  spawn("pit", "firePitDugA", "firePit"),
  par(
    animate("jordan", "dig", 1100, { frameMs: 275 }),
    seq(wait(550), spawn("pit", "firePitDugB", "firePit")),
  ),
  remove("pit"),
  show("firePit"),
  show("firePitFront"),
  twinkle({ x: 96, y: SKY + 122 }),
  walk("jordan", CLEAR_OF_THE_PIT, { pace: "hurry" }),
  plantsTheShovel("jordan", "hurry"),
);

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

/** Wood from the pile, carried to the fire spot and laid there as the stack the match will light. */
const buildsTheFire = (pace: "walk" | "hurry"): Step =>
  seq(
    walk("jordan", WITHIN_REACH_OF_THE_PILE, { pace }),
    face("jordan", "left"),
    animate("jordan", "pickUp", 380, { frameMs: 240, loop: false }),
    carry("jordan", "wood", "log", { inFrame: true }),
    walk("jordan", BESIDE_THE_FIRE),
    face("jordan", "right"),
    hide("matches"),
    animate("jordan", "setDownA", 240),
    remove("wood"),
    spawn("stack", "campfireUnlit", "fire"),
    animate("jordan", "pickUpA", 260),
  );

const lighting = (camp: "pit" | "bare", seat: "a big log" | "none"): Step =>
  seq(
    ...(camp === "pit" ? [digThePit] : []),
    ...(seat === "none" ? [] : [bringsHisSeat]),
    buildsTheFire(camp === "pit" ? "hurry" : "walk"),
    strike(1050),
    swap(),
    remove("stack"),
    ...(seat === "none" ? [] : [remove("seat")]),
    par(flareUp(600), startled),
    express("jordan", "smile"),
    catArrives(true),
    par(walk("jordan", "home"), walk("cat", "home")),
    express("jordan", null),
    wait(150),
  );

/** Behind the guitar where he stood it, so it is in plain sight as he moves it. */
const BEHIND_THE_GUITAR = { x: SPOTS.charredGuitar.x - 13, y: SPOTS.charredGuitar.y - 2 };
const AS_KINDLING = { x: SPOTS.fire.x + 1, y: SPOTS.fire.y };
/** Where `setsTheGuitarDown` has it in his hands. */
const GUITAR_HELD = { by: "jordan", dx: 10, dy: -10 };

/**
 * No wood: he looks to where a pile would be, lifts the guitar he stood down as he got up and
 * lays it where the fire will be. He has it back out before it is more than singed.
 */
const lightingWithTheGuitar = (camp: "pit" | "bare"): Step =>
  seq(
    ...(camp === "pit" ? [digThePit] : []),
    walk("jordan", BEHIND_THE_GUITAR),
    face("jordan", "pile"),
    wait(200),
    emote("jordan", "emoteQuestion", 650),
    face("jordan", "right"),
    animate("jordan", "pickUpA", 220),
    par(
      animate("jordan", "pickUpB", 180),
      arc(GUITAR_SET_ASIDE, GUITAR_HELD, { ms: 180, height: 0 }),
    ),
    par(shake("jordan", 400), emote("jordan", "emoteEllipsisC", 600)),
    par(lean("jordan", 380, 2), arc(GUITAR_SET_ASIDE, AS_KINDLING, { ms: 380, height: 8 })),
    hide("matches"),
    walk("jordan", BESIDE_THE_FIRE),
    face("jordan", "right"),
    strike(1350),
    swap(),
    par(flareUp(650), startled),
    par(hop("jordan", 300, 3), arc(GUITAR_SET_ASIDE, "charredGuitar", { ms: 300, height: 10 })),
    emote("jordan", "emoteSweat", 700),
    express("jordan", "smile"),
    catArrives(false),
    par(walk("jordan", "home"), walk("cat", "home")),
    express("jordan", null),
    wait(300),
  );

/** Fireflies over the trees as the light goes: each is lit, so it shows in the dark. */
const fireflies: Step = seq(
  wait(500),
  par(
    seq(
      twinkle({ x: 34, y: SKY + 18 }, "fly0"),
      wait(700),
      twinkle({ x: 150, y: SKY + 24 }, "fly0"),
    ),
    seq(
      wait(450),
      twinkle({ x: 120, y: SKY + 12 }, "fly1"),
      wait(500),
      twinkle({ x: 62, y: SKY + 28 }, "fly1"),
    ),
    seq(
      wait(900),
      twinkle({ x: 172, y: SKY + 14 }, "fly2"),
      wait(400),
      twinkle({ x: 16, y: SKY + 30 }, "fly2"),
    ),
  ),
);

const nightFalls: Step = seq(
  par(
    dusk(3200),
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

/** Before there is a tent he puts the matchbox where the fire will be. */
const setsOutTheMatches = (first: boolean): Step =>
  seq(
    ...(first ? [arrivesWithThePack()] : []),
    fromThePack("matchbox", "box"),
    walk("jordan", BESIDE_THE_FIRE),
    face("jordan", "right"),
    par(animate("jordan", "pickUpA", 320), arc("box", "fire", { ms: 320, height: 4 })),
    swap(),
    remove("box"),
    animate("jordan", "pickUpB", 140),
    walk("jordan", "home"),
    wait(150),
  );

/** The rain that fills the hole is still to come this turn, and it is what puts the fire out. */
const rainToCome = ({ before }: Moment) => before.items.shovel === "bowl";
const struckNow = ({ before }: Moment) =>
  before.items.matches === "unplaced" || before.items.matches === "waiting";
const CAT_LOOKS_AT_THE_ASHES = { x: 110, y: SKY + 152 };

/** A fire the rain has soaked dies after it: the cat gives up on it, and he looks on. */
const soakedFireDies: Step = seq(
  par(
    fireGoesOut(1400, 1200),
    seq(wait(300), express("jordan", "surprised"), emote("jordan", "emoteExclaim", 600)),
    seq(wait(500), animate("cat", "alarmed", 700)),
  ),
  swap(),
  redraw("fire", null),
  par(
    seq(
      emote("jordan", "emoteEllipsisC", 900),
      par(shake("jordan", 500), emote("jordan", "emoteSweat", 800)),
    ),
    seq(
      walk("cat", CAT_LOOKS_AT_THE_ASHES),
      face("cat", "fire"),
      wait(300),
      walk("cat", "offstage", { pace: "hurry" }),
      exit("cat"),
    ),
  ),
  express("jordan", null),
  walk("jordan", "home"),
  wait(200),
);

export const matches: readonly Cinematic<"matches">[] = [
  { item: "matches", to: "waiting", when: firstPress, script: setsOutTheMatches(true) },
  { item: "matches", to: "waiting", script: setsOutTheMatches(false) },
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
  // Lit, or left to burn, on the turn the rain comes: the shovel's rain is what puts it out.
  {
    item: "matches",
    to: "drowned",
    when: (moment) => rainToCome(moment) && struckNow(moment) && logsOf(moment.before) > 0,
    script: lighting("pit", "none"),
  },
  {
    item: "matches",
    to: "drowned",
    when: (moment) => rainToCome(moment) && struckNow(moment),
    script: lightingWithTheGuitar("pit"),
  },
  {
    item: "matches",
    to: "drowned",
    when: (moment) => rainToCome(moment) && moment.before.items.matches !== "night",
    script: nightFalls,
  },
  {
    item: "matches",
    to: "drowned",
    when: rainToCome,
    script: seq(swap(), emote("cat", "emoteZzzA", 650)),
  },
  { item: "matches", to: "drowned", script: soakedFireDies },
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
      spawn("thrown", "log", { x: 82, y: SKY + 116 }),
      par(lean("jordan", 400, 2), arc("thrown", { x: 96, y: SKY + 132 }, { ms: 400, height: 9 })),
      remove("thrown"),
      swap(),
      par(flareUp(600), startled, express("friend", "surprised")),
      express("jordan", "laughA"),
      express("friend", "smile"),
      par(emote("jordan", "emoteSparkleA", 800), twinkle({ x: 96, y: SKY + 108 })),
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
      animate("friend", "stir", 900, { frameMs: 225 }),
      animate("friend", "mugB", 500),
      express("friend", "smile"),
      swap(),
      par(
        hop("friend", 320, 4),
        emote("friend", "emoteHeart", 900),
        seq(wait(300), express("jordan", "smile"), emote("jordan", "emoteSparkleA", 800)),
      ),
      animate("friend", "clap", 450, { frameMs: 150 }),
      walk("friend", "home"),
      express("jordan", null),
      express("friend", null),
      wait(250),
    ),
  },
];
