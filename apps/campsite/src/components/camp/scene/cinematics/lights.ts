import type { ActorId } from "../cast";
import { sizeOf } from "../grids";
import {
  LIGHTS,
  LIGHTS_TILE,
  OFF_LEFT,
  OFF_RIGHT,
  PATH_X,
  type Point,
  SEATS,
  SKY,
  SPOTS,
  TENT_BASE,
} from "../layout";
import { bigLogsOf } from "../logs";
import { arrivesWithThePack, firstPress, fromThePack } from "./moves";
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
  raise,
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

const MOUTH_MS = 160;

/** A face that flaps between two expressions for `ms`, then goes back to neutral. */
function mouth(actor: ActorId, open: string, shut: string, ms: number): Step {
  const flaps = Array.from({ length: Math.floor(ms / MOUTH_MS) }, (_, flap) =>
    seq(express(actor, flap % 2 ? shut : open), wait(MOUTH_MS)),
  );
  return seq(...flaps, express(actor, null));
}

const says = (actor: ActorId, bubble: string, ms: number): Step =>
  par(emote(actor, bubble, ms), mouth(actor, "talkA", "talkB", ms));

const laughs = (actor: ActorId, ms: number): Step =>
  par(
    seq(
      emote(actor, "emoteLaughA", ms / 3),
      emote(actor, "emoteLaughB", ms / 3),
      emote(actor, "emoteLaughA", ms / 3),
    ),
    mouth(actor, "laughA", "laughB", ms),
    bob(actor, ms),
  );

const thinks = (actor: ActorId): Step =>
  seq(
    emote(actor, "emoteEllipsisA", 280),
    emote(actor, "emoteEllipsisB", 280),
    emote(actor, "emoteEllipsisC", 700),
  );

type Run = keyof typeof LIGHTS;

const tileId = (run: Run, tile: number) => `lights-${run}${tile}`;

/** The middle of the bottom row of one sag of a run, for a sprite `rows` tall hung from its top. */
function tileAt(run: Run, tile: number, rows = 8) {
  const { x, y } = LIGHTS[run];
  return { x: x + tile * LIGHTS_TILE + LIGHTS_TILE / 2, y: y + rows };
}

// The strings are scenery in front of the tents, and a prop standing in for one has to be too.
const IN_FRONT = { depth: TENT_BASE + 1 };
const HANGING_ROWS = 17;

const strand = (tile: number, sprite: string, rows = 8): Step =>
  spawn(`strand${tile}`, sprite, tileAt("between", tile, rows), IN_FRONT);

const BY_THE_HEAP = { x: 74, y: SKY + 126 };
const ROUND_THE_FIRE_LEFT = { x: 76, y: SKY + 124 };
const ROUND_THE_FIRE_RIGHT = { x: 116, y: SKY + 119 };

/** Out of his pack and down in a tangle where the heap lies. */
const dumpsTheCoil: Step = seq(
  fromThePack("fairyLightsCoil", "coil"),
  walk("jordan", BY_THE_HEAP),
  face("jordan", "right"),
  par(animate("jordan", "pickUpA", 380), arc("coil", "heap", { ms: 320, height: 5 })),
  swap(),
  remove("coil"),
);

const puzzlesOverTheHeap: Step = seq(
  wait(350),
  thinks("jordan"),
  par(bob("jordan", 520, 1), emote("jordan", "emoteQuestion", 800)),
  walk("jordan", "home"),
  wait(200),
);

const HIS_GREETING = { x: 121, y: SKY + 128 };
const HER_GREETING = { x: 152, y: SKY + 132 };
const HER_TENT_DOOR = { x: 146, y: SKY + 116 };
const COMES_IN = { x: 212, y: SKY + 153 };
/** Left of where the coil lies, so that the arc out of his hands ends on it. */
const BY_THE_COIL = { x: SPOTS.coil.x - 14, y: SPOTS.coil.y };
const NEAR_BANK = { x: PATH_X, y: SKY + 70 };
/** Just behind the tree line, where the canopy hides her head as well as her feet. */
const IN_THE_TREES = { x: PATH_X, y: SKY + sizeOf("forestEdgePath").height - 2 };
/** In front of where her log goes, so that it comes off her shoulder straight down behind her. */
const BY_HER_LOG = { x: 126, y: SKY + 153 };
const OFF_HER_SHOULDER = { x: 129, y: SKY + 131 };
/** Behind whoever sits on the log, as the scenery has it. */
const SEAT_DEPTH = SEATS.right[0].y - 1;

const setsHerLogDown: Step = seq(
  remove("herLog"),
  spawn("herLog", "sittingLogRight", OFF_HER_SHOULDER, { depth: SEAT_DEPTH }),
  par(animate("friend", "stirA", 420), arc("herLog", "logRight", { ms: 300, height: 0 })),
  show("seat1"),
  remove("herLog"),
);

/** Out over the path into the trees, and back with a big log on her shoulder for a seat. */
const fetchesHerLog: Step = seq(
  walk("friend", "forestPath", { pace: "run" }),
  walk("friend", NEAR_BANK, { pace: "run" }),
  walk("friend", IN_THE_TREES, { pace: "run" }),
  wait(150),
  carry("friend", "herLog", "sittingLogRight", { inFrame: true, frames: "carryBig" }),
  walk("friend", NEAR_BANK, { pace: "hurry" }),
  walk("friend", "forestPath", { pace: "hurry" }),
  walk("friend", ROUND_THE_FIRE_RIGHT, { pace: "hurry" }),
  walk("friend", BY_HER_LOG, { pace: "hurry" }),
  setsHerLogDown,
  walk("friend", "home"),
);

/** The cat wakes, trots over to the newcomer, and goes back to its place. */
const catSaysHello = (at: Point): Step =>
  seq(
    walk("cat", at),
    face("cat", "right"),
    par(
      animate("cat", "greet", 720, { frameMs: 240 }),
      seq(wait(120), emote("cat", "emoteHeart", 600)),
      seq(express("friend", "smile"), wait(150), lean("friend", 500, -2)),
    ),
    walk("cat", "home"),
    express("friend", null),
  );

const BEHIND_THE_FLAMES = { x: 96, y: SKY + 110 };
const IN_FRONT_OF_THE_FIRE = { x: 96, y: SKY + 150 };

/** Under her seat, or at her feet by her tent. */
const AT_HER_SEAT = { x: 110, y: SKY + 154 };
const AT_HER_FEET = { x: 110, y: SKY + 139 };

/**
 * He has the lights out of his pack when she walks in. She pitches her tent while he lays the coil
 * by it, and then fetches a log to sit on if the forest is still in reach.
 */
const friendArrives = (withALog: boolean): Step =>
  seq(
    par(
      fromThePack("fairyLightsCoil", "coil"),
      seq(
        wait(400),
        enter("friend", COMES_IN),
        walk("friend", HER_GREETING),
        face("friend", "left"),
      ),
    ),
    express("jordan", "surprised"),
    par(hop("jordan", 300, 4), emote("jordan", "emoteExclaim", 450)),
    express("jordan", "smile"),
    walk("jordan", BEHIND_THE_FLAMES, { pace: "hurry" }),
    walk("jordan", HIS_GREETING, { pace: "hurry" }),
    face("jordan", "right"),
    says("jordan", "emoteSpeechA", 560),
    says("friend", "emoteSpeechB", 560),
    par(laughs("jordan", 720), laughs("friend", 720), animate("friend", "laugh", 720)),
    express("jordan", "smile"),
    par(
      seq(
        walk("friend", HER_TENT_DOOR),
        face("friend", "right"),
        par(raise("tentFriend", 1000), animate("friend", "stir", 1000, { frameMs: 250 })),
        withALog ? fetchesHerLog : walk("friend", "home"),
      ),
      seq(
        walk("jordan", BY_THE_COIL),
        face("jordan", "right"),
        par(animate("jordan", "pickUpA", 320), arc("coil", "coil", { ms: 280, height: 3 })),
        show("lights"),
        remove("coil"),
        express("jordan", null),
        walk("jordan", IN_FRONT_OF_THE_FIRE, { pace: "hurry" }),
        walk("jordan", "home", { pace: "hurry" }),
      ),
    ),
    swap(),
    catSaysHello(withALog ? AT_HER_SEAT : AT_HER_FEET),
    wait(100),
  );

const HIS_END = { x: 80, y: SKY + 116 };
const HER_END = { x: 112, y: SKY + 116 };
const HIS_PEAK = { x: 40, y: SKY + 116 };
const HER_PEAK = { x: 156, y: SKY + 116 };
const SAG_MS = 620;

/** They take an end each from the middle and walk it out to their own tents. */
const stringsBetweenTheTents: Step = seq(
  face("friend", "right"),
  animate("friend", "stirA", 240),
  hide("lights"),
  carry("friend", "coil", "fairyLightsCoil", { inFrame: true }),
  par(
    seq(
      walk("friend", ROUND_THE_FIRE_RIGHT, { pace: "hurry" }),
      walk("friend", HER_END, { pace: "hurry" }),
    ),
    seq(
      wait(150),
      walk("jordan", ROUND_THE_FIRE_LEFT, { pace: "hurry" }),
      walk("jordan", HIS_END, { pace: "hurry" }),
    ),
  ),
  face("friend", "left"),
  face("jordan", "right"),
  par(
    lean("friend", 380, -3),
    animate("friend", "hangLightsA", 380),
    lean("jordan", 380, 3),
    animate("jordan", "waveA", 380),
  ),
  strand(2, "fairyLightsUnlit"),
  strand(1, "fairyLightsHangingRight", HANGING_ROWS),
  strand(3, "fairyLightsHangingLeft", HANGING_ROWS),
  par(
    seq(walk("jordan", HIS_PEAK), face("jordan", "left"), animate("jordan", "waveA", 450)),
    seq(
      walk("friend", HER_PEAK),
      face("friend", "left"),
      remove("coil"),
      animate("friend", "hangLights", 540, { frameMs: 180 }),
    ),
    seq(
      wait(SAG_MS),
      strand(1, "fairyLightsUnlit"),
      strand(0, "fairyLightsHangingRight", HANGING_ROWS),
      strand(3, "fairyLightsUnlit"),
      strand(4, "fairyLightsHangingLeft", HANGING_ROWS),
      wait(SAG_MS + 300),
      strand(0, "fairyLightsUnlit"),
      strand(4, "fairyLightsUnlit"),
    ),
  ),
  face("jordan", "right"),
  face("friend", "left"),
  wait(100),
  ...[4, 3, 2, 1, 0].flatMap((tile) => [
    show(tileId("between", tile)),
    remove(`strand${tile}`),
    wait(90),
  ]),
  swap(),
  express("jordan", "smile"),
  express("friend", "smile"),
  par(
    hop("jordan", 320, 5),
    animate("friend", "clap", 480, { frameMs: 160 }),
    emote("jordan", "emoteHeart", 700),
    emote("friend", "emoteSparkleA", 700),
  ),
  par(walk("jordan", "home", { pace: "hurry" }), walk("friend", "home", { pace: "hurry" })),
  express("jordan", null),
  express("friend", null),
  wait(120),
);

const TOP_Y = SKY + 104;
/** A row just behind the bottom string, which then hangs clear of their feet and in front of them. */
const BEHIND_THE_BOTTOM = SKY + 152;
const HIS_CORNER = { x: 14, y: BEHIND_THE_BOTTOM };
const HER_CORNER = { x: 178, y: BEHIND_THE_BOTTOM };
const RUN_MS = 1280;
const TILE_MS = 290;

/** Sags of a run lighting two at a time, from the middle out or from the ends in. */
function unrolls(run: Run, order: readonly [number, number][]): Step {
  return seq(
    ...order.flatMap(([left, right]) => [
      show(tileId(run, left)),
      show(tileId(run, right)),
      wait(TILE_MS),
    ]),
  );
}

const OUTWARDS: readonly [number, number][] = [
  [3, 4],
  [2, 5],
  [1, 6],
  [0, 7],
];
const INWARDS: readonly [number, number][] = [
  [0, 7],
  [1, 6],
  [2, 5],
  [3, 4],
];

/** Out along the top from the middle, round behind, and in at the front corners to raise the bottom. */
const stringsRoundTheCamp: Step = seq(
  par(hop("jordan", 300, 4), hop("friend", 300, 4), emote("friend", "emoteExclaim", 600)),
  par(
    seq(
      walk("jordan", ROUND_THE_FIRE_LEFT, { pace: "hurry" }),
      walk("jordan", { x: 88, y: TOP_Y }, { pace: "hurry" }),
    ),
    seq(
      walk("friend", ROUND_THE_FIRE_RIGHT, { pace: "hurry" }),
      walk("friend", { x: 104, y: TOP_Y }, { pace: "hurry" }),
    ),
  ),
  par(
    walk("jordan", { x: OFF_LEFT, y: TOP_Y }, { ms: RUN_MS }),
    walk("friend", { x: OFF_RIGHT, y: TOP_Y }, { ms: RUN_MS }),
    unrolls("top", OUTWARDS),
  ),
  exit("jordan"),
  exit("friend"),
  wait(150),
  enter("jordan", { x: OFF_LEFT, y: BEHIND_THE_BOTTOM }),
  enter("friend", { x: OFF_RIGHT, y: BEHIND_THE_BOTTOM }),
  par(walk("jordan", HIS_CORNER, { pace: "hurry" }), walk("friend", HER_CORNER, { pace: "hurry" })),
  face("jordan", "right"),
  face("friend", "left"),
  par(
    animate("jordan", "waveA", INWARDS.length * TILE_MS),
    animate("friend", "hangLights", INWARDS.length * TILE_MS, { frameMs: 180 }),
    unrolls("bottom", INWARDS),
  ),
  swap(),
  express("jordan", "smile"),
  express("friend", "smile"),
  par(
    hop("jordan", 320, 6),
    animate("friend", "clap", 640, { frameMs: 160 }),
    emote("jordan", "emoteSparkleA", 800),
    emote("friend", "emoteHeart", 800),
  ),
  par(walk("jordan", "home"), walk("friend", "home")),
  express("jordan", null),
  express("friend", null),
  wait(200),
);

const tentTile = (tile: number) => tileAt("tent", tile);
const TENT_RIGHT_END = { x: 62, y: SKY + 116 };
const TENT_MIDDLE = { x: 38, y: SKY + 116 };
const TENT_LEFT_END = { x: 14, y: SKY + 116 };
const BACK_FROM_THE_TENT = { x: 44, y: SKY + 128 };

const takesUpTheHeap: Step = seq(
  walk("jordan", BY_THE_HEAP),
  face("jordan", "right"),
  animate("jordan", "pickUpA", 350),
  hide("lights"),
  carry("jordan", "coil", "fairyLightsCoil"),
);

const reaches: Step = animate("jordan", "waveA", 380);

const stringsHisOwnTent: Step = seq(
  takesUpTheHeap,
  walk("jordan", TENT_RIGHT_END),
  face("jordan", "left"),
  reaches,
  walk("jordan", TENT_MIDDLE),
  show(tileId("tent", 1)),
  walk("jordan", TENT_LEFT_END),
  reaches,
  show(tileId("tent", 0)),
  remove("coil"),
  swap(),
  walk("jordan", BACK_FROM_THE_TENT),
  face("jordan", "left"),
  wait(400),
  thinks("jordan"),
  face("jordan", "right"),
  wait(700),
  bob("jordan", 520, 1),
  walk("jordan", "home"),
  wait(250),
);

const FIRE_TOP = { x: 96, y: SKY + 112 };
const CATCHES = [
  { x: 46, y: SKY + 93 },
  { x: 24, y: SKY + 94 },
];
const FLAMES = ["matchFlareA", "matchFlareB"];

const spark = (index: number): Step =>
  seq(
    spawn(`spark${index}`, "matchFlareA", FIRE_TOP, { lit: true, ...IN_FRONT }),
    arc(`spark${index}`, CATCHES[index], { ms: 700, height: 18 }),
    remove(`spark${index}`),
  );

const FLAME_MS = 140;

function burns(index: number, ms: number): Step {
  const frames = Array.from({ length: Math.ceil(ms / FLAME_MS) }, (_, frame) =>
    seq(
      spawn(`flame${index}`, FLAMES[frame % FLAMES.length], CATCHES[index], {
        lit: true,
        ...IN_FRONT,
      }),
      wait(FLAME_MS),
    ),
  );
  return seq(...frames, remove(`flame${index}`));
}

const sparksCatchTheString: Step = seq(
  fromThePack("fairyLightsCoil", "coil"),
  walk("jordan", TENT_RIGHT_END),
  face("jordan", "left"),
  reaches,
  walk("jordan", TENT_MIDDLE),
  spawn("lit1", "fairyLightsLit", tentTile(1), { lit: true, ...IN_FRONT }),
  walk("jordan", TENT_LEFT_END),
  reaches,
  spawn("lit0", "fairyLightsLit", tentTile(0), { lit: true, ...IN_FRONT }),
  remove("coil"),
  walk("jordan", BACK_FROM_THE_TENT),
  face("jordan", "left"),
  express("jordan", "smile"),
  par(hop("jordan", 320, 4), emote("jordan", "emoteHeart", 800)),
  express("jordan", null),
  par(
    seq(spark(0), burns(0, 2660)),
    seq(wait(350), spark(1), burns(1, 2240)),
    seq(
      wait(800),
      express("jordan", "surprised"),
      par(
        animate("jordan", "startled", 650),
        hop("jordan", 300, 4),
        emote("jordan", "emoteExclaim", 650),
      ),
      walk("jordan", { x: 50, y: SKY + 118 }, { pace: "hurry" }),
      face("jordan", "left"),
      par(
        animate("jordan", "wave", 1400, { frameMs: 110 }),
        shake("jordan", 1400, 1),
        emote("jordan", "emoteSweat", 1400),
      ),
    ),
  ),
  swap(),
  remove("lit0"),
  remove("lit1"),
  wait(450),
  thinks("jordan"),
  express("jordan", null),
  walk("jordan", "home"),
  wait(250),
);

export const lights: readonly Cinematic<"lights">[] = [
  {
    item: "lights",
    to: "waiting",
    when: firstPress,
    script: seq(arrivesWithThePack(), dumpsTheCoil, walk("jordan", "home"), wait(150)),
  },
  { item: "lights", to: "waiting", script: seq(dumpsTheCoil, walk("jordan", "home"), wait(150)) },
  {
    item: "lights",
    to: "dormant",
    when: ({ before }) => before.items.lights === "waiting",
    script: seq(
      walk("jordan", BY_THE_HEAP),
      face("jordan", "right"),
      animate("jordan", "pickUpA", 400),
      swap(),
      puzzlesOverTheHeap,
    ),
  },
  { item: "lights", to: "dormant", script: seq(dumpsTheCoil, puzzlesOverTheHeap) },
  { item: "lights", to: "alone", script: stringsHisOwnTent },
  { item: "lights", to: "burnt", script: sparksCatchTheString },
  {
    item: "lights",
    to: "held",
    when: ({ after }) => bigLogsOf(after).rightSeat,
    script: friendArrives(true),
  },
  { item: "lights", to: "held", script: friendArrives(false) },
  { item: "lights", to: "strung", script: stringsBetweenTheTents },
  { item: "lights", to: "everywhere", script: stringsRoundTheCamp },
];
