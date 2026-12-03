import { guards } from "../../engine/rules";
import { sizeOf } from "../grids";
import { FOREST_TILE, HOMES, PATH_X, type Point, SPOTS } from "../layout";
import { dash, flicker, ripple, tossedIn } from "./moves";
import {
  animate,
  arc,
  bob,
  carry,
  type Cinematic,
  emote,
  enter,
  exit,
  express,
  face,
  hide,
  hop,
  lean,
  par,
  remove,
  seq,
  shake,
  spawn,
  type Pace,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

/** Behind the fire, clear of its flames. */
const ROUND_THE_BACK = { x: 104, y: 116 };
/** Between the tent and the fire, where the way to a seat leaves the ring of stones alone. */
const PAST_THE_FIRE = { x: 78, y: 122 };
const BY_THE_BERRIES = { x: 138, y: 128 };
const RIGHT_OF_THE_TENT = { x: 177, y: 112 };
const AT_THE_RIVER = { x: 174, y: 67 };
const WHERE_THE_FISH_JUMPS = { x: 148, y: 60 };
const ROUND_THE_SEAT = { x: 160, y: 161 };
const THROUGH_THE_CROWD = { x: 152, y: 150 };
/** Off his seat and towards the goose, which is what makes its arrival wait for him to be home. */
const A_STEP_CLOSER = { rest: "jordan", dx: 8, dy: 4 } as const;

const NEAR_BANK = { x: PATH_X, y: 70 };
/** Far enough up the path that the trees draw over whoever stands there. */
const IN_THE_TREES = { x: PATH_X, y: 34 };
const DEEPER_IN = { x: PATH_X, y: 30 };
/** Left of the path, so that the goose at the bridge is not behind his head. */
const BACK_IN_CAMP = { x: 72, y: 126 };
const PATH_TILE = Math.floor(PATH_X / FOREST_TILE);
const TREES = sizeOf("forestEdgePath");
const TREES_FOOT = { x: PATH_TILE * FOREST_TILE + TREES.width / 2, y: TREES.height };
/** A row in front of the forest, which would draw over a bubble placed among its trees. */
const OVER_THE_TREES = TREES.height + 16;

const squawk = (sprite: "emoteExclaim" | "emoteAnger", at: Point, ms: number): Step =>
  seq(
    spawn("squawk", sprite, at, { lit: true, depth: OVER_THE_TREES }),
    shake("squawk", ms, 1),
    remove("squawk"),
  );

/** The trees on the path thrash while bubbles burst out of the canopy: nobody is in sight. */
const commotionInTheTrees: Step = par(
  seq(
    // Over the still tile rather than in place of it, so the shake never opens a gap at its edges.
    spawn("thrashing", "forestEdgePath", TREES_FOOT, { depth: TREES.height + 0.5 }),
    shake("thrashing", 1680, 1),
    remove("thrashing"),
  ),
  seq(
    wait(150),
    squawk("emoteExclaim", { x: 104, y: 26 }, 330),
    squawk("emoteAnger", { x: 86, y: 20 }, 330),
    squawk("emoteExclaim", { x: 112, y: 18 }, 280),
    squawk("emoteAnger", { x: 94, y: 28 }, 280),
    squawk("emoteExclaim", { x: 100, y: 14 }, 280),
  ),
);

/** The goose gulps the bush down in one go, which is why the picture after has none. */
const gulpTheBerries: Step = seq(
  par(lean("goose", 300, -3), animate("goose", "gooseCatchA", 300)),
  hide("berries"),
  animate("goose", "gooseCatchC", 150),
);

/** He sets off for a log, the goose follows him into the forest, and only one of them is pleased. */
const chasedOutOfTheForest = (berriesLeft: boolean): Step =>
  seq(
    par(
      seq(
        walk("jordan", "forestPath", { pace: "hurry" }),
        walk("jordan", NEAR_BANK, { pace: "hurry" }),
        walk("jordan", DEEPER_IN, { pace: "hurry" }),
      ),
      seq(
        ...(berriesLeft ? [gulpTheBerries] : [wait(450)]),
        face("goose", "left"),
        animate("goose", "look", 450),
        walk("goose", { x: 108, y: 96 }, { pace: "hurry" }),
        walk("goose", NEAR_BANK, { pace: "hurry" }),
        animate("goose", "look", 350),
        walk("goose", IN_THE_TREES, { pace: "hurry" }),
      ),
    ),
    wait(600),
    commotionInTheTrees,
    express("jordan", "surprised"),
    par(
      seq(
        par(
          dash("jordan", "forestPath", 830, "startled"),
          seq(hop("jordan", 270, 4), hop("jordan", 270, 4), hop("jordan", 270, 3)),
          seq(wait(250), emote("jordan", "emoteSweat", 580)),
        ),
        walk("jordan", BACK_IN_CAMP, { pace: "run" }),
        face("jordan", HOMES.gooseOnGuard),
        par(bob("jordan", 1040, 1), emote("jordan", "emoteSweat", 1040)),
      ),
      seq(
        wait(620),
        dash("goose", "home", 420, "flee", 90),
        swap(),
        par(animate("goose", "honk", 640, { frameMs: 160 }), emote("goose", "emoteAnger", 640)),
        animate("goose", "look", 500),
      ),
    ),
    express("jordan", null),
    emote("jordan", "emoteEllipsisC", 750),
    walk("jordan", "home"),
    wait(150),
  );

const laugh = (actor: string, ms: number): Step =>
  seq(
    ...Array.from({ length: Math.round(ms / 360) }, () =>
      seq(express(actor, "laughA"), wait(180), express(actor, "laughB"), wait(180)),
    ),
    express(actor, null),
  );

const setOut = (carrying: boolean): Step =>
  seq(
    ...(carrying ? [carry("jordan", "punnet", "berries")] : []),
    walk("jordan", PAST_THE_FIRE),
    walk("jordan", ROUND_THE_BACK),
    walk("jordan", BY_THE_BERRIES),
    face("jordan", "right"),
    par(animate("jordan", "pickUpA", 450), arc("punnet", "berries", { ms: 300, height: 3 })),
    remove("punnet"),
    swap(),
    animate("jordan", "pickUpA", 350),
    express("jordan", "smile"),
    par(hop("jordan", 320, 4), emote("jordan", "emoteHeart", 900)),
    express("jordan", null),
    walk("jordan", ROUND_THE_BACK),
    walk("jordan", PAST_THE_FIRE),
    walk("jordan", "home"),
    wait(250),
  );

interface Errand {
  /** The way from where the goose rests to the river, and the way back to where it will rest. */
  readonly out: readonly Point[];
  readonly back: readonly Point[];
  /** Where the fish leaves its beak and where it lands, in front of the cat. */
  readonly fish: { readonly from: Point; readonly to: Point };
  /** How fast it goes out: it always hurries back. */
  readonly pace?: Pace;
}

/** The goose fetches a fish from the river and lays it in front of the cat, which eats it. */
const fishForTheCat = ({ out, back, fish, pace = "walk" }: Errand): Step =>
  seq(
    ...out.map((point) => walk("goose", point, { pace })),
    walk("goose", AT_THE_RIVER, { pace }),
    face("goose", "left"),
    wait(250),
    par(
      flicker("leaping", ["fishJumpA", "fishJumpB", "fishJumpC"], WHERE_THE_FISH_JUMPS, 540, {
        frameMs: 180,
      }),
      seq(wait(300), animate("goose", "gooseCatchA", 240)),
    ),
    par(animate("goose", "gooseCatchB", 300), ripple({ x: 160, y: 62 }, "ripple", true)),
    swap(),
    par(
      animate("goose", "gooseCatchC", 700),
      seq(wait(150), express("jordan", "surprised"), emote("jordan", "emoteExclaim", 700)),
    ),
    express("jordan", "smile"),
    carry("goose", "fish", "fishGround", { inFrame: true }),
    ...back.map((point) => walk("goose", point, { pace: "hurry" })),
    walk("goose", "home", { pace: "hurry" }),
    face("goose", "left"),
    remove("fish"),
    spawn("fishDown", "fishGround", fish.from),
    par(lean("goose", 300, -2), arc("fishDown", fish.to, { ms: 300, height: 5 })),
    animate("cat", "sit", 350),
    par(animate("cat", "greet", 600, { frameMs: 300 }), emote("cat", "emoteExclaim", 600)),
    par(
      animate("cat", "eat", 1500, { frameMs: 250 }),
      seq(wait(1000), remove("fishDown")),
      seq(wait(300), express("friend", "smile")),
    ),
    par(
      animate("cat", "sit", 900),
      emote("cat", "emoteHeart", 900),
      animate("goose", "dance", 900, { frameMs: 150 }),
      seq(wait(200), emote("jordan", "emoteHeart", 700)),
    ),
    express("jordan", null),
    express("friend", null),
    wait(300),
  );

export const berries: readonly Cinematic<"berries">[] = [
  {
    item: "berries",
    to: "waiting",
    script: tossedIn("berries", SPOTS.berries, { x: 168, y: 204 }),
  },
  {
    item: "berries",
    to: "out",
    when: ({ before }) => before.items.berries === "waiting",
    script: setOut(false),
  },
  { item: "berries", to: "out", script: setOut(true) },
  {
    item: "berries",
    to: "shrivelled",
    script: seq(
      wait(300),
      swap(),
      wait(500),
      emote("jordan", "emoteEllipsisC", 900),
      emote("jordan", "emoteSweat", 900),
      wait(250),
    ),
  },
  {
    item: "berries",
    to: "goose",
    script: seq(
      swap(),
      enter("goose", "offstage"),
      par(
        walk("goose", "home"),
        seq(
          wait(450),
          par(
            animate("jordan", "startled", 650),
            hop("jordan", 300, 4),
            seq(express("jordan", "surprised"), emote("jordan", "emoteExclaim", 650)),
          ),
        ),
      ),
      par(walk("jordan", A_STEP_CLOSER), animate("goose", "look", 500)),
      par(
        emote("goose", "emoteEllipsisC", 800),
        seq(wait(400), animate("goose", "look", 400)),
        seq(wait(250), emote("jordan", "emoteQuestion", 750)),
      ),
      express("jordan", null),
      walk("jordan", "home"),
      wait(150),
    ),
  },
  {
    item: "berries",
    to: "gooseBerries",
    script: seq(
      par(lean("goose", 300, -3), animate("goose", "gooseCatchA", 300)),
      swap(),
      par(lean("goose", 300, -3), animate("goose", "gooseCatchA", 150)),
      wait(250),
      par(
        seq(
          walk("goose", { x: 150, y: 131 }, { pace: "stroll" }),
          hop("goose", 260, 3),
          hop("goose", 260, 3),
          walk("goose", "home", { pace: "stroll" }),
        ),
        seq(wait(500), par(laugh("jordan", 1440), emote("jordan", "emoteLaughA", 1300))),
      ),
      wait(250),
    ),
  },
  {
    item: "berries",
    to: "gooseByFire",
    when: ({ before }) => guards.crowdHere.test(before),
    script: fishForTheCat({
      out: [THROUGH_THE_CROWD, RIGHT_OF_THE_TENT],
      back: [RIGHT_OF_THE_TENT, THROUGH_THE_CROWD],
      fish: { from: { x: 114, y: 158 }, to: { x: 103, y: 150 } },
      pace: "hurry",
    }),
  },
  {
    item: "berries",
    to: "gooseByFire",
    script: fishForTheCat({
      out: [RIGHT_OF_THE_TENT],
      back: [RIGHT_OF_THE_TENT, ROUND_THE_SEAT],
      fish: { from: { x: 114, y: 163 }, to: { x: 110, y: 163 } },
    }),
  },
  {
    item: "berries",
    to: "guarding",
    when: ({ before }) => before.items.berries === "goose",
    script: chasedOutOfTheForest(true),
  },
  { item: "berries", to: "guarding", script: chasedOutOfTheForest(false) },
  {
    item: "berries",
    to: "chased",
    script: seq(
      face("cat", "right"),
      par(
        animate("cat", "alarmed", 900, { frameMs: 180 }),
        emote("cat", "emoteExclaim", 800),
        seq(wait(400), animate("goose", "honk", 500, { frameMs: 170 })),
      ),
      par(
        seq(dash("goose", "offstage", 800, "flee"), exit("goose")),
        seq(dash("cat", ROUND_THE_SEAT, 750, "run"), dash("cat", { x: 214, y: 132 }, 800, "run")),
        seq(wait(300), express("jordan", "surprised"), emote("jordan", "emoteExclaim", 800)),
      ),
      swap(),
      wait(500),
      par(
        seq(walk("cat", ROUND_THE_SEAT, { pace: "hurry" }), walk("cat", "home", { pace: "hurry" })),
        seq(wait(600), par(laugh("jordan", 1440), emote("jordan", "emoteLaughA", 1300))),
      ),
      par(animate("cat", "greet", 1000, { frameMs: 250 }), emote("cat", "emoteSparkleA", 900)),
      wait(300),
    ),
  },
];
