import { guards } from "../../engine/rules";
import { type GridName, sizeOf } from "../grids";
import { BUSHES, FOREST_TILE, HOMES, PATH_X, type Point, SKY, SPOTS } from "../layout";
import {
  arrivesWithThePack,
  dash,
  firstPress,
  flicker,
  fromThePack,
  ripple,
  twinkle,
} from "./moves";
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
  show,
  spawn,
  type Pace,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

/** Behind the fire, clear of its flames. */
const ROUND_THE_BACK = { x: 104, y: SKY + 116 };
/** Between the tent and the fire, where the way to a seat leaves the ring of stones alone. */
const PAST_THE_FIRE = { x: 78, y: SKY + 122 };
const BY_THE_BERRIES = { x: 138, y: SKY + 128 };
const RIGHT_OF_THE_TENT = { x: 177, y: SKY + 112 };
const AT_THE_RIVER = { x: 174, y: SKY + 67 };
const WHERE_THE_FISH_JUMPS = { x: 148, y: SKY + 60 };
const ROUND_THE_SEAT = { x: 160, y: SKY + 161 };
const THROUGH_THE_CROWD = { x: 152, y: SKY + 150 };
/** Off his seat and towards the goose, which is what makes its arrival wait for him to be home. */
const A_STEP_CLOSER = { rest: "jordan", dx: 8, dy: 4 } as const;

const NEAR_BANK = { x: PATH_X, y: SKY + 70 };
/** Far enough up the path that the trees draw over whoever stands there. */
const IN_THE_TREES = { x: PATH_X, y: SKY + 34 };
const DEEPER_IN = { x: PATH_X, y: SKY + 30 };
/** Left of the path, so that the goose at the bridge is not behind his head. */
const BACK_IN_CAMP = { x: 72, y: SKY + 126 };
const PATH_TILE = Math.floor(PATH_X / FOREST_TILE);
const TREES = sizeOf("forestEdgePath");
const TREES_FOOT = { x: PATH_TILE * FOREST_TILE + TREES.width / 2, y: SKY + TREES.height };
/** A row in front of the forest, which would draw over a bubble placed among its trees. */
const OVER_THE_TREES = SKY + TREES.height + 16;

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
    spawn("thrashing", "forestEdgePath", TREES_FOOT, { depth: SKY + TREES.height + 0.5 }),
    shake("thrashing", 1680, 1),
    remove("thrashing"),
  ),
  seq(
    wait(150),
    squawk("emoteExclaim", { x: 104, y: SKY + 26 }, 330),
    squawk("emoteAnger", { x: 86, y: SKY + 20 }, 330),
    squawk("emoteExclaim", { x: 112, y: SKY + 18 }, 280),
    squawk("emoteAnger", { x: 94, y: SKY + 28 }, 280),
    squawk("emoteExclaim", { x: 100, y: SKY + 14 }, 280),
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
        walk("goose", { x: 108, y: SKY + 96 }, { pace: "hurry" }),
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

/** He takes the bowl from his pack and sets it down by the camp, as the picture gains it. */
const setsOutTheBowl = (arriving: boolean): Step =>
  seq(
    ...(arriving ? [arrivesWithThePack()] : []),
    fromThePack("berryBowl", "bowl"),
    walk("jordan", ROUND_THE_BACK, { pace: "hurry" }),
    walk("jordan", BY_THE_BERRIES, { pace: "hurry" }),
    face("jordan", "right"),
    par(animate("jordan", "pickUpA", 360), arc("bowl", "berries", { ms: 300, height: 3 })),
    swap(),
    remove("bowl"),
    animate("jordan", "pickUpB", 120),
    express("jordan", "smile"),
    par(hop("jordan", 320, 4), emote("jordan", "emoteHeart", 600)),
    express("jordan", null),
    walk("jordan", ROUND_THE_BACK, { pace: "hurry" }),
    walk("jordan", PAST_THE_FIRE, { pace: "hurry" }),
    walk("jordan", "home", { pace: "hurry" }),
    wait(120),
  );

/** Just behind the tree line, deep enough that the canopy hides his head as well as his feet. */
const AMONG_THE_BRAMBLES = { x: PATH_X, y: TREES_FOOT.y - 2 };

const RUSTLES: readonly Point[] = [
  { x: 101, y: SKY + 27 },
  { x: 89, y: SKY + 19 },
  { x: 105, y: SKY + 12 },
];

const rustleAt = (at: Point): Step => {
  const word = (sprite: GridName) =>
    spawn("bramble", sprite, at, { lit: true, depth: OVER_THE_TREES });
  return seq(
    word("bramble"),
    par(shake("bramble", 270, 1), seq(wait(90), word("brambleB"), wait(90), word("bramble"))),
    remove("bramble"),
    wait(50),
  );
};

/** In among the trees, picking at the brambles where nobody can see him. */
const picksInTheForest: Step = seq(
  walk("jordan", "forestPath", { pace: "run" }),
  walk("jordan", NEAR_BANK, { pace: "run" }),
  walk("jordan", AMONG_THE_BRAMBLES, { pace: "run" }),
  ...RUSTLES.map(rustleAt),
  carry("jordan", "handful", "berriesInHand"),
  walk("jordan", NEAR_BANK, { pace: "run" }),
  walk("jordan", "forestPath", { pace: "run" }),
);

const BY_THE_NEAR_BUSH = { x: BUSHES.bushNear.x - 14, y: BUSHES.bushNear.y + 3 };

/** The forest is out of reach, so the bush by the camp gives up what it has left. */
const picksTheNearBush: Step = seq(
  walk("jordan", ROUND_THE_BACK, { pace: "run" }),
  walk("jordan", BY_THE_NEAR_BUSH, { pace: "run" }),
  face("jordan", "right"),
  spawn("pickedAt", "berryBushPicked", BUSHES.bushNear, { depth: BUSHES.bushNear.y + 0.5 }),
  par(animate("jordan", "rummage", 880, { frameMs: 220 }), shake("pickedAt", 880, 1)),
  remove("pickedAt"),
  carry("jordan", "handful", "berriesInHand"),
  animate("jordan", "liftOut", 220),
);

/** Where he steps back to once the bowl is full, leaving the goose a clear run at it. */
const OUT_OF_THE_WAY = { x: 118, y: SKY + 124 };

/** He fills the bowl back up and steps away, and the goose helps itself in plain view. */
const topsUpTheBowl = (fromTheForest: boolean): Step =>
  seq(
    fromTheForest ? picksInTheForest : picksTheNearBush,
    walk("jordan", BY_THE_BERRIES, { pace: "hurry" }),
    face("jordan", "right"),
    par(
      animate("jordan", "pickUpA", 300),
      arc("handful", { x: SPOTS.berries.x, y: SPOTS.berries.y - 3 }, { ms: 260, height: 4 }),
    ),
    show("berries"),
    remove("handful"),
    par(
      seq(walk("jordan", OUT_OF_THE_WAY, { pace: "hurry" }), face("jordan", "right")),
      seq(wait(250), par(lean("goose", 320, -4), animate("goose", "gooseCatchA", 320))),
    ),
    swap(),
    par(
      seq(
        express("jordan", "surprised"),
        emote("jordan", "emoteExclaim", 400),
        par(laugh("jordan", 720), emote("jordan", "emoteLaughA", 720)),
      ),
      seq(
        wait(200),
        walk("goose", { x: 178, y: SKY + 133 }, { pace: "hurry" }),
        hop("goose", 240, 3),
        hop("goose", 240, 3),
        walk("goose", "home", { pace: "hurry" }),
      ),
    ),
    walk("jordan", ROUND_THE_BACK, { pace: "hurry" }),
    walk("jordan", PAST_THE_FIRE, { pace: "hurry" }),
    walk("jordan", "home", { pace: "hurry" }),
    wait(100),
  );

interface Errand {
  /** The way from where the goose rests to the bowl, on to the river, and back to where it will rest. */
  readonly toTheBowl: readonly Point[];
  readonly out: readonly Point[];
  readonly back: readonly Point[];
  /** How fast it goes out: it always hurries back. */
  readonly pace?: Pace;
}

/** Facing left, the goose's carry frames hold the fish this far from its feet. */
const IN_ITS_BEAK = { x: HOMES.gooseByFire.x - 7, y: HOMES.gooseByFire.y - 7 };
const WHERE_THE_FISH_LANDS = { x: HOMES.gooseByFire.x - 14, y: HOMES.gooseByFire.y + 1 };
/** The cat's eating frames put its mouth over a fish this far to its right. */
const OVER_THE_FISH = { x: WHERE_THE_FISH_LANDS.x - 7, y: WHERE_THE_FISH_LANDS.y };

/**
 * The goose has another beakful from the bowl, fetches a fish from the river and drops it by
 * the fire, and the cat comes over and eats that fish where it lies.
 */
const fishForTheCat = ({ toTheBowl, out, back, pace = "walk" }: Errand): Step =>
  seq(
    ...toTheBowl.map((point) => walk("goose", point, { pace })),
    face("goose", "left"),
    par(lean("goose", 300, -4), animate("goose", "gooseCatchA", 300)),
    swap(),
    ...out.map((point) => walk("goose", point, { pace })),
    walk("goose", AT_THE_RIVER, { pace }),
    face("goose", "left"),
    par(
      flicker("leaping", ["fishJumpA", "fishJumpB", "fishJumpC"], WHERE_THE_FISH_JUMPS, 540, {
        frameMs: 180,
      }),
      seq(wait(300), animate("goose", "gooseCatchA", 240)),
    ),
    par(animate("goose", "gooseCatchB", 300), ripple({ x: 160, y: SKY + 62 }, "ripple", true)),
    par(
      animate("goose", "gooseCatchC", 500),
      seq(wait(150), express("jordan", "surprised"), emote("jordan", "emoteExclaim", 600)),
    ),
    express("jordan", "smile"),
    carry("goose", "fish", "fishGround", { inFrame: true }),
    ...back.map((point) => walk("goose", point, { pace: "hurry" })),
    walk("goose", "home", { pace: "hurry" }),
    face("goose", "left"),
    remove("fish"),
    spawn("fish", "fishGround", IN_ITS_BEAK, { depth: HOMES.gooseByFire.y + 1 }),
    par(lean("goose", 300, -2), arc("fish", WHERE_THE_FISH_LANDS, { ms: 300, height: 3 })),
    par(animate("cat", "greet", 500, { frameMs: 250 }), emote("cat", "emoteExclaim", 500)),
    walk("cat", OVER_THE_FISH, { pace: "hurry" }),
    face("cat", "right"),
    par(
      seq(animate("cat", "eat", 1500, { frameMs: 250 }), remove("fish")),
      seq(wait(300), express("friend", "smile")),
    ),
    par(
      animate("cat", "sit", 800),
      emote("cat", "emoteHeart", 800),
      animate("goose", "dance", 800, { frameMs: 150 }),
      seq(wait(200), emote("jordan", "emoteHeart", 600)),
    ),
    express("jordan", null),
    express("friend", null),
    walk("cat", "home"),
    wait(200),
  );

/** The sun beats down on the bowl until the berries in it go dark. */
const wiltsInTheSun: Step = seq(
  twinkle({ x: SPOTS.berries.x + 2, y: SPOTS.berries.y - 12 }, "glare"),
  hide("berries"),
  flicker("wilting", ["berryBowl", "berriesShrivelled"], "berries", 600, { lit: false }),
  swap(),
  show("berries"),
  emote("jordan", "emoteSweat", 800),
  wait(150),
);

export const berries: readonly Cinematic<"berries">[] = [
  {
    item: "berries",
    to: "waiting",
    when: firstPress,
    script: setsOutTheBowl(true),
  },
  { item: "berries", to: "waiting", script: setsOutTheBowl(false) },
  {
    item: "berries",
    to: "out",
    when: ({ before }) => before.items.berries === "waiting",
    script: seq(wait(200), swap(), emote("jordan", "emoteHeart", 700), wait(100)),
  },
  { item: "berries", to: "out", script: setsOutTheBowl(false) },
  { item: "berries", to: "shrivelled", script: wiltsInTheSun },
  {
    item: "berries",
    to: "goose",
    script: seq(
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
      par(lean("goose", 300, -4), animate("goose", "gooseCatchA", 300)),
      swap(),
      par(walk("jordan", A_STEP_CLOSER), animate("goose", "look", 500)),
      par(
        emote("goose", "emoteEllipsisC", 600),
        seq(wait(300), animate("goose", "look", 300)),
        seq(wait(150), emote("jordan", "emoteQuestion", 600)),
      ),
      express("jordan", null),
      walk("jordan", "home"),
      wait(150),
    ),
  },
  {
    item: "berries",
    to: "gooseBerries",
    when: ({ before }) => guards.forestReachable.test(before),
    script: topsUpTheBowl(true),
  },
  { item: "berries", to: "gooseBerries", script: topsUpTheBowl(false) },
  {
    item: "berries",
    to: "gooseByFire",
    when: ({ before }) => guards.crowdHere.test(before),
    script: fishForTheCat({
      toTheBowl: [THROUGH_THE_CROWD, HOMES.goose],
      out: [RIGHT_OF_THE_TENT],
      back: [RIGHT_OF_THE_TENT, THROUGH_THE_CROWD],
      pace: "hurry",
    }),
  },
  {
    item: "berries",
    to: "gooseByFire",
    script: fishForTheCat({
      toTheBowl: [],
      out: [RIGHT_OF_THE_TENT],
      back: [RIGHT_OF_THE_TENT, ROUND_THE_SEAT],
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
        seq(
          dash("cat", ROUND_THE_SEAT, 750, "run"),
          dash("cat", { x: 214, y: SKY + 132 }, 800, "run"),
        ),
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
