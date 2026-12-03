import type { ActorId } from "../cast";
import { LIGHTS, LIGHTS_TILE, SEATS, SPOTS, TENT_BASE } from "../layout";
import { tossedIn } from "./moves";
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

const BY_THE_HEAP = { x: 74, y: 126 };
const ROUND_THE_FIRE_LEFT = { x: 76, y: 124 };
const ROUND_THE_FIRE_RIGHT = { x: 116, y: 119 };

const puzzlesOverTheHeap: Step = seq(
  wait(350),
  thinks("jordan"),
  par(bob("jordan", 520, 1), emote("jordan", "emoteQuestion", 800)),
  walk("jordan", "home"),
  wait(200),
);

const HIS_GREETING = { x: 121, y: 128 };
const HER_GREETING = { x: 152, y: 132 };
const HER_TENT_DOOR = { x: 146, y: 116 };
const DROPPED_COIL = { x: 136, y: 134 };
const COMES_IN = { x: 212, y: 153 };
/** In front of where her log goes, so that it comes off her shoulder straight down behind her. */
const BY_HER_LOG = { x: 126, y: 153 };
const OFF_HER_SHOULDER = { x: 129, y: 131 };
const AT_HER_FEET = { x: 110, y: 154 };
/** Behind whoever sits on the log, as the scenery has it. */
const SEAT_DEPTH = SEATS.right[0].y - 1;

const setsHerLogDown: Step = seq(
  remove("herLog"),
  spawn("herLog", "sittingLogRight", OFF_HER_SHOULDER, { depth: SEAT_DEPTH }),
  par(animate("friend", "stirA", 420), arc("herLog", "logRight", { ms: 300, height: 0 })),
  show("seat1"),
  remove("herLog"),
);

/** The cat wakes, trots over to the newcomer on her log, and goes back to its place. */
const catSaysHello: Step = seq(
  walk("cat", AT_HER_FEET),
  face("cat", "right"),
  par(
    animate("cat", "greet", 960, { frameMs: 240 }),
    seq(wait(150), emote("cat", "emoteHeart", 810)),
    seq(express("friend", "smile"), wait(250), lean("friend", 600, -2)),
  ),
  walk("cat", "home"),
  express("friend", null),
);

const friendArrives: Step = seq(
  carry("jordan", "coil", "fairyLightsCoil"),
  enter("friend", COMES_IN),
  carry("friend", "herLog", "sittingLogRight", { inFrame: true, frames: "carryBig" }),
  par(
    seq(
      walk("friend", BY_HER_LOG),
      setsHerLogDown,
      express("friend", "smile"),
      hop("friend", 300, 4),
      walk("friend", HER_GREETING),
      face("friend", "left"),
    ),
    seq(
      wait(500),
      express("jordan", "surprised"),
      par(hop("jordan", 300, 4), emote("jordan", "emoteExclaim", 600)),
      express("jordan", "smile"),
      animate("jordan", "wave", 675, { frameMs: 225 }),
      walk("jordan", ROUND_THE_FIRE_LEFT),
      walk("jordan", ROUND_THE_FIRE_RIGHT),
      walk("jordan", HIS_GREETING),
      face("jordan", "right"),
    ),
  ),
  par(
    animate("jordan", "pickUpA", 320),
    seq(wait(160), arc("coil", DROPPED_COIL, { ms: 160, height: 0 })),
  ),
  says("jordan", "emoteSpeechA", 800),
  says("friend", "emoteSpeechB", 850),
  express("jordan", "surprised"),
  hop("jordan", 280, 3),
  par(laughs("jordan", 1080), laughs("friend", 1080), animate("friend", "laugh", 1080)),
  express("jordan", "smile"),
  walk("friend", HER_TENT_DOOR),
  face("friend", "right"),
  par(
    raise("tentFriend", 1300),
    animate("friend", "stir", 1300, { frameMs: 260 }),
    seq(wait(350), thinks("jordan")),
  ),
  par(
    seq(
      face("friend", "left"),
      express("friend", "smile"),
      par(animate("friend", "clap", 600, { frameMs: 150 }), emote("friend", "emoteSparkleA", 600)),
      walk("friend", { x: 145, y: 134 }),
      par(
        animate("friend", "stirA", 320),
        seq(wait(160), carry("friend", "coil", "fairyLightsCoil", { inFrame: true })),
      ),
      par(
        seq(walk("friend", "home"), arc("coil", "coil", { ms: 300, height: 6 })),
        seq(wait(250), animate("cat", "stretch", 400)),
      ),
      swap(),
      remove("coil"),
      express("friend", null),
      catSaysHello,
    ),
    seq(
      emote("jordan", "emoteHeart", 850),
      walk("jordan", ROUND_THE_FIRE_RIGHT),
      walk("jordan", ROUND_THE_FIRE_LEFT),
      walk("jordan", "home"),
    ),
  ),
  express("jordan", null),
  wait(100),
);

const HIS_END = { x: 80, y: 116 };
const HER_END = { x: 112, y: 116 };
const HIS_PEAK = { x: 40, y: 116 };
const HER_PEAK = { x: 156, y: 116 };
const SAG_MS = 620;

/** They take an end each from the middle and walk it out to their own tents. */
const stringsBetweenTheTents: Step = seq(
  face("friend", "right"),
  animate("friend", "stirA", 300),
  hide("lights"),
  carry("friend", "coil", "fairyLightsCoil", { inFrame: true }),
  par(
    seq(walk("friend", ROUND_THE_FIRE_RIGHT), walk("friend", HER_END)),
    seq(wait(250), walk("jordan", ROUND_THE_FIRE_LEFT), walk("jordan", HIS_END)),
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
  wait(250),
  ...[4, 3, 2, 1, 0].flatMap((tile) => [
    show(tileId("between", tile)),
    remove(`strand${tile}`),
    wait(110),
  ]),
  swap(),
  express("jordan", "smile"),
  express("friend", "smile"),
  par(
    hop("jordan", 320, 5),
    animate("friend", "clap", 640, { frameMs: 160 }),
    emote("jordan", "emoteHeart", 950),
    emote("friend", "emoteSparkleA", 950),
  ),
  par(walk("jordan", "home"), walk("friend", "home")),
  express("jordan", null),
  express("friend", null),
  wait(250),
);

const TOP_Y = 104;
const BOTTOM_Y = 188;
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

/** Out along the top from the middle, round behind, and back in along the bottom to meet. */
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
    walk("jordan", { x: -20, y: TOP_Y }, { ms: RUN_MS }),
    walk("friend", { x: 212, y: TOP_Y }, { ms: RUN_MS }),
    unrolls("top", OUTWARDS),
  ),
  exit("jordan"),
  exit("friend"),
  wait(200),
  enter("jordan", { x: -20, y: BOTTOM_Y }),
  enter("friend", { x: 212, y: BOTTOM_Y }),
  par(
    walk("jordan", { x: 86, y: BOTTOM_Y }, { ms: RUN_MS }),
    walk("friend", { x: 106, y: BOTTOM_Y }, { ms: RUN_MS }),
    seq(wait(150), unrolls("bottom", INWARDS)),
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
  par(walk("jordan", "home"), seq(walk("friend", { x: 142, y: 172 }), walk("friend", "home"))),
  express("jordan", null),
  express("friend", null),
  wait(200),
);

const tentTile = (tile: number) => tileAt("tent", tile);
const TENT_RIGHT_END = { x: 62, y: 116 };
const TENT_MIDDLE = { x: 38, y: 116 };
const TENT_LEFT_END = { x: 14, y: 116 };
const BACK_FROM_THE_TENT = { x: 44, y: 128 };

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

const FIRE_TOP = { x: 96, y: 112 };
const CATCHES = [
  { x: 46, y: 93 },
  { x: 24, y: 94 },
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
  carry("jordan", "coil", "fairyLightsCoil"),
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
      walk("jordan", { x: 50, y: 118 }, { pace: "hurry" }),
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
    script: tossedIn("fairyLightsDormant", SPOTS.heap, { x: -10, y: SPOTS.heap.y }),
  },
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
  {
    item: "lights",
    to: "dormant",
    script: seq(
      carry("jordan", "heap", "fairyLightsDormant"),
      walk("jordan", BY_THE_HEAP),
      face("jordan", "right"),
      par(animate("jordan", "pickUpA", 380), arc("heap", "heap", { ms: 380, height: 5 })),
      swap(),
      remove("heap"),
      puzzlesOverTheHeap,
    ),
  },
  { item: "lights", to: "alone", script: stringsHisOwnTent },
  { item: "lights", to: "burnt", script: sparksCatchTheString },
  { item: "lights", to: "held", script: friendArrives },
  { item: "lights", to: "strung", script: stringsBetweenTheTents },
  { item: "lights", to: "everywhere", script: stringsRoundTheCamp },
];
