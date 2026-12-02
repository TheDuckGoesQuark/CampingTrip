import { guards } from "../../engine/rules";
import type { ActorId } from "../cast";
import { CROWD_IDS } from "../cast";
import {
  animate,
  arc,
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
  type Moment,
  par,
  remove,
  seq,
  shake,
  spawn,
  stagger,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

type Cue = readonly [at: number, step: Step];

/** How long a step takes, for the steps whose length does not depend on where anyone stands. */
function lengthOf(step: Step): number {
  switch (step.do) {
    case "seq":
      return step.steps.reduce((sum, next) => sum + lengthOf(next), 0);
    case "par":
      return Math.max(0, ...step.steps.map(lengthOf));
    case "stagger":
      return Math.max(0, ...step.steps.map((next, index) => index * step.gap + lengthOf(next)));
    case "walk":
      return step.ms ?? 0;
    case "wait":
    case "animate":
    case "emote":
    case "hop":
    case "shake":
    case "lean":
    case "bob":
    case "arc":
    case "raise":
      return step.ms;
    default:
      return 0;
  }
}

/** One actor's part, each cue at its own time: a walk in a score needs its `ms` given. */
function score(...cues: Cue[]): Step {
  let cursor = 0;
  const steps: Step[] = [];
  for (const [at, step] of cues) {
    if (at > cursor) steps.push(wait(at - cursor));
    steps.push(step);
    cursor = Math.max(at, cursor) + lengthOf(step);
  }
  return seq(...steps);
}

const hold = (actor: ActorId, frame: string, ms: number) =>
  animate(actor, frame, ms, { loop: false });

const INSIDE_THE_TENT = { x: 36, y: 98 };
const BY_THE_GUITAR = { x: 56, y: 137 };

const glint = (at: number): Step =>
  seq(
    spawn("glint", at % 2 ? "emoteSparkleB" : "emoteSparkleA", INSIDE_THE_TENT, { lit: true }),
    wait(200),
    remove("glint"),
  );

const fromTheTent: Step = seq(
  walk("jordan", "tentDoor"),
  face("jordan", "left"),
  hold("jordan", "crouchA", 380),
  exit("jordan"),
  wait(350),
  glint(0),
  glint(1),
  glint(2),
  wait(250),
  enter("jordan", "tentDoor"),
  carry("jordan", "guitarInHand", "guitar"),
  hold("jordan", "crouchA", 300),
  face("jordan", "right"),
);

const fromTheGrass: Step = seq(
  walk("jordan", BY_THE_GUITAR),
  face("jordan", "left"),
  hold("jordan", "crouchA", 450),
  hide("guitar"),
  carry("jordan", "guitarInHand", "guitar"),
  face("jordan", "right"),
);

const lay = ({ before }: Moment) => before.items.guitar === "waiting";

/** Walks back with it and takes it up as the picture swaps: from then on he plays by himself. */
const takeItUp: Step = seq(
  walk("jordan", "home", { pace: "stroll" }),
  remove("guitarInHand"),
  swap(),
);

const clapping = (ms: number): Step =>
  par(
    animate("friend", "clap", ms, { frameMs: 170 }),
    seq(
      ...Array.from({ length: Math.floor(ms / 520) }, (_, beat) =>
        seq(wait(120), emote("friend", beat % 2 ? "emoteClapB" : "emoteClapA", 400)),
      ),
    ),
  );

const talking = (actor: ActorId, ms: number): Step =>
  seq(
    ...Array.from({ length: Math.floor(ms / 300) }, (_, beat) =>
      seq(express(actor, beat % 2 ? "talkB" : "talkA"), wait(300)),
    ),
    express(actor, "smile"),
  );

/** In milliseconds from the first chord: when each sets out, and how long its walk in takes. */
const ARRIVALS: readonly (readonly [id: ActorId, at: number, ms: number, mug?: boolean])[] = [
  ["crowd8", 6400, 2350, true],
  ["crowd11", 7600, 2600, true],
  ["crowd14", 10_500, 2000],
  ["crowd13", 11_500, 2500, true],
  ["crowd7", 12_400, 1400, true],
  ["crowd3", 13_200, 3400],
  ["crowd5", 14_000, 1200],
  ["crowd16", 14_700, 900],
  ["crowd9", 15_300, 1950],
  ["crowd17", 15_900, 2200, true],
  ["crowd0", 16_400, 1400],
  ["crowd1", 16_900, 1700],
  ["crowd10", 17_300, 1100],
  ["crowd6", 17_700, 900],
  ["crowd15", 18_100, 1200, true],
  ["crowd12", 18_500, 700],
];

const arrivals: Step[] = ARRIVALS.map(([id, at, ms, mug]) => {
  const mugInHand = `${id}Mug`;
  const walkIn = mug
    ? seq(carry(id, mugInHand, "coffeeCupHeld"), walk(id, "home", { ms }), remove(mugInHand))
    : walk(id, "home", { ms });
  return score([at, walkIn], [at + ms + 150, hop(id, 280, 3)]);
});

const BEHIND_THE_LEFT_LOG = { x: 80, y: 128 };
const BEHIND_THE_RIGHT_LOG = { x: 136, y: 131 };
const IN_FRONT_OF_HER_SEAT = { x: 134, y: 153 };
const AT_THE_POT = { x: 114, y: 153 };
const PAST_THE_LOG = { x: 153, y: 154 };
const ROUND_THE_LOG = { x: 160, y: 166 };

const CAT_COMES_OVER = 15_200;
const STROKED_FROM = 16_200;
const STROKED_FOR = 4200;
const GATHERED = 28_000;

// The picture swaps at the first chord, so everyone is the gathering's cast from then on. Holding
// someone in a frame keeps their resting loop off until its turn: the cat asleep, its friend's hands still.
const gatheringRound: Step = par(
  wait(GATHERED),

  score(
    [0, express("jordan", "smile")],
    [8700, talking("jordan", 900)],
    [13_000, express("jordan", "laughA")],
    [14_200, express("jordan", "smile")],
    [25_600, emote("jordan", "emoteHeart", 1300)],
  ),

  score(
    [0, par(express("friend", "smile"), animate("friend", "sit", 2600))],
    [2600, seq(walk("friend", IN_FRONT_OF_HER_SEAT, { ms: 300 }), face("friend", "left"))],
    [2900, clapping(2600)],
    [5500, express("friend", "laughA")],
    [5500, par(animate("friend", "laugh", 1300), emote("friend", "emoteLaughA", 1200))],
    [6800, express("friend", "smile")],
    [6800, clapping(1040)],
    [8000, walk("friend", AT_THE_POT, { ms: 600 })],
    [8600, seq(face("friend", "left"), lean("friend", 700, -2))],
    [9300, carry("friend", "friendMug", "coffeeCupHeld")],
    [9300, walk("friend", PAST_THE_LOG, { ms: 1100 })],
    [10_400, walk("friend", "home", { ms: 300 })],
    [10_700, remove("friendMug")],
    [11_100, par(talking("friend", 900), emote("friend", "emoteSpeechA", 1000))],
    [14_800, hold("friend", "mugB", 900)],
    [19_600, express("friend", "laughA")],
    [20_400, express("friend", "smile")],
    [22_600, hold("friend", "mugB", 900)],
  ),

  score(
    [5000, walk("crowd2", BEHIND_THE_LEFT_LOG, { ms: 2950 })],
    [7950, walk("crowd2", "home", { ms: 600 })],
    [8700, hop("crowd2", 280, 3)],
  ),
  ...arrivals,

  score(
    [9000, walk("catFriend", BEHIND_THE_RIGHT_LOG, { ms: 2250 })],
    [11_250, walk("catFriend", "home", { ms: 500 })],
    [11_750, animate("catFriend", "sit", STROKED_FROM - 11_750)],
    [STROKED_FROM, animate("catFriend", "strokeSeated", STROKED_FOR, { frameMs: 420 })],
  ),

  score(
    [0, animate("cat", "sleep", 7000, { frameMs: 1100 })],
    [7000, par(animate("cat", "alarmed", 1400, { frameMs: 160 }), shake("cat", 400))],
    [8400, hold("cat", "catSitting", 2900)],
    [11_300, hold("cat", "catSitEar", 300)],
    [11_600, hold("cat", "catSitting", 1700)],
    [13_300, hold("cat", "catSitBlink", 600)],
    [13_900, hold("cat", "catSitting", 500)],
    [14_400, hold("cat", "catStretch", 800)],
    [CAT_COMES_OVER, walk("cat", "home", { ms: STROKED_FROM - CAT_COMES_OVER })],
    [STROKED_FROM, animate("cat", "stroked", STROKED_FOR, { frameMs: 420 })],
  ),
  score(
    [7000, emote("cat", "emoteExclaim", 1000)],
    [STROKED_FROM + 900, emote("cat", "emoteHeart", 1200)],
  ),

  score(
    [7400, animate("goose", "honk", 700, { frameMs: 350 })],
    [8200, walk("goose", ROUND_THE_LOG, { ms: 1000 })],
    [9200, walk("goose", "home", { ms: 1100 })],
    [22_000, animate("goose", "dance", 3600, { frameMs: 200 })],
  ),
  score([24_000, emote("goose", "emoteNote", 1100)]),
  score([12_300, emote("catFriend", "emoteSpeechB", 1000)]),

  score([24_600, stagger(70, ...CROWD_IDS.map((id) => hop(id, 300, 3)))]),
);

const gathering = (fetch: Step): Step =>
  seq(
    wait(500),
    emote("jordan", "emoteNote", 900),
    fetch,
    par(
      hop("jordan", 320, 4),
      emote("friend", "emoteExclaim", 800),
      express("friend", "surprised"),
    ),
    takeItUp,
    gatheringRound,
  );

const shared = (fetch: Step, coffee: boolean): Step =>
  seq(
    wait(300),
    fetch,
    express("friend", "smile"),
    takeItUp,
    par(
      wait(5600),
      score(
        [1300, seq(walk("friend", IN_FRONT_OF_HER_SEAT, { ms: 300 }), face("friend", "left"))],
        [1600, clapping(2080)],
        [
          3700,
          coffee
            ? seq(
                hold("friend", "mugA", 400),
                hold("friend", "mugB", 800),
                hold("friend", "mugA", 300),
              )
            : par(animate("friend", "laugh", 1300), emote("friend", "emoteLaughA", 1200)),
        ],
        [5200, walk("friend", "home", { ms: 300 })],
      ),
      score([2000, hold("cat", "catSitting", 500)], [2500, hold("cat", "catSitEar", 300)]),
    ),
    express("friend", null),
  );

const heard = (fetch: Step): Step =>
  seq(
    wait(300),
    fetch,
    takeItUp,
    par(
      wait(5400),
      score(
        [1200, hold("cat", "catSitting", 500)],
        [1700, hold("cat", "catSitEar", 300)],
        [2000, hold("cat", "catSitting", 500)],
        [2500, hold("cat", "catSitEar", 300)],
        [2800, hold("cat", "catSitting", 600)],
        [3400, hold("cat", "catSitBlink", 900)],
        [4300, hold("cat", "catSitting", 500)],
      ),
      score([3600, animate("goose", "honk", 900, { frameMs: 300 })]),
      score([3700, emote("goose", "emoteNote", 1000)]),
      score(
        [1500, express("friend", "smile")],
        [2200, hop("friend", 300, 3)],
        [2600, emote("friend", "emoteHeart", 1100)],
      ),
    ),
    express("friend", null),
  );

const BESIDE_HIS_HEAD = { by: "jordan", dx: 17, dy: -30 };

const droop = (id: string): Step =>
  seq(
    spawn(id, "noteSad", BESIDE_HIS_HEAD, { lit: true }),
    arc(id, { by: id, dx: 5, dy: 13 }, { ms: 850, height: 0 }),
    remove(id),
  );

// He plays before the picture swaps: the notes are his until he stops, and the idle camp's after.
const sad = (fetch: Step, strum: "guitar" | "guitarSeated"): Step =>
  seq(
    wait(300),
    fetch,
    walk("jordan", "home", { pace: "stroll" }),
    remove("guitarInHand"),
    par(
      animate("jordan", strum, 3000, { frameMs: 420 }),
      stagger(950, droop("sadNote0"), droop("sadNote1"), droop("sadNote2")),
    ),
    hold("jordan", `${strum}A`, 500),
    face("jordan", "left"),
    hold("jordan", `${strum}A`, 750),
    face("jordan", "right"),
    hold("jordan", `${strum}A`, 750),
    par(
      hold("jordan", `${strum}A`, 1350),
      seq(
        emote("jordan", "emoteEllipsisA", 450),
        emote("jordan", "emoteEllipsisB", 450),
        emote("jordan", "emoteEllipsisC", 450),
      ),
    ),
    swap(),
    wait(900),
  );

const BY_THE_FIRE = { x: 79, y: 144 };
const OVER_THE_FIRE = { x: 100, y: 114 };

const burnt: Step = seq(
  wait(1000),
  hold("jordan", "guitarSeatedA", 700),
  carry("jordan", "guitarInHand", "guitar"),
  walk("jordan", BY_THE_FIRE, { pace: "stroll" }),
  face("jordan", "right"),
  wait(300),
  par(lean("jordan", 450, 2), arc("guitarInHand", "charredGuitar", { ms: 450, height: 8 })),
  swap(),
  remove("guitarInHand"),
  par(
    seq(spawn("flare", "campfireFlare", "fire", { lit: true }), wait(280), remove("flare")),
    seq(express("jordan", "surprised"), hold("jordan", "startled", 800)),
    animate("cat", "alarmed", 900, { frameMs: 160 }),
    animate("goose", "honk", 800, { frameMs: 400 }),
    seq(express("friend", "surprised"), emote("friend", "emoteExclaim", 900)),
  ),
  par(
    seq(
      spawn("lastNote", "noteSad", OVER_THE_FIRE, { lit: true }),
      arc("lastNote", { by: "lastNote", dx: 7, dy: -16 }, { ms: 1300, height: 0 }),
      remove("lastNote"),
    ),
    seq(wait(300), emote("jordan", "emoteSweat", 1100)),
    hold("cat", "catSitting", 1400),
  ),
  express("jordan", null),
  express("friend", null),
  wait(500),
  walk("jordan", "home", { pace: "stroll" }),
  wait(300),
);

const IN_THE_GRASS = { x: 46, y: 112 };

const dots = (sprite: string): Step =>
  seq(spawn("dots", sprite, IN_THE_GRASS, { lit: true }), wait(330), remove("dots"));

const waiting: Step = seq(
  spawn("thrown", "guitar", { x: -12, y: 136 }),
  arc("thrown", "guitar", { ms: 600, height: 14 }),
  swap(),
  remove("thrown"),
  wait(250),
  dots("emoteEllipsisA"),
  dots("emoteEllipsisB"),
  dots("emoteEllipsisC"),
  wait(200),
);

const coffee = ({ after }: Moment) => after.items.moka === "fresh";
// A fire lit earlier in the same turn has him on his log, though nobody was there to hear.
const byTheFire = ({ before }: Moment) => guards.fireBurning.test(before);

export const guitar: readonly Cinematic<"guitar">[] = [
  { item: "guitar", to: "gathering", script: gathering(fromTheTent) },
  {
    item: "guitar",
    to: "shared",
    when: (moment) => lay(moment) && coffee(moment),
    script: shared(fromTheGrass, true),
  },
  { item: "guitar", to: "shared", when: lay, script: shared(fromTheGrass, false) },
  { item: "guitar", to: "shared", when: coffee, script: shared(fromTheTent, true) },
  { item: "guitar", to: "shared", script: shared(fromTheTent, false) },
  { item: "guitar", to: "heard", when: lay, script: heard(fromTheGrass) },
  { item: "guitar", to: "heard", script: heard(fromTheTent) },
  {
    item: "guitar",
    to: "sad",
    when: (moment) => lay(moment) && byTheFire(moment),
    script: sad(fromTheGrass, "guitarSeated"),
  },
  { item: "guitar", to: "sad", when: lay, script: sad(fromTheGrass, "guitar") },
  { item: "guitar", to: "sad", when: byTheFire, script: sad(fromTheTent, "guitarSeated") },
  { item: "guitar", to: "sad", script: sad(fromTheTent, "guitar") },
  { item: "guitar", to: "burnt", script: burnt },
  { item: "guitar", to: "waiting", script: waiting },
];
