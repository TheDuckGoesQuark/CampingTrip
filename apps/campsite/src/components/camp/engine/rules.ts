/**
 * One press is one turn: the pressed item is placed, then every item placed on an earlier
 * turn grows by at most one step, each judged against the camp as it stood after the placement.
 */

export const ITEMS = [
  "tent",
  "axe",
  "shovel",
  "matches",
  "berries",
  "lights",
  "moka",
  "guitar",
] as const;

export type Item = (typeof ITEMS)[number];

export const LEVELS = {
  tent: { unplaced: 0, pitched: 1, circle: 2, twoTents: 3, full: 4 },
  axe: {
    unplaced: 0,
    waiting: 0,
    idle: 1,
    log1: 1,
    log2: 2,
    log3: 2,
    log4: 3,
    log5: 3,
    log6: 3,
    log7: 4,
  },
  shovel: {
    unplaced: 0,
    waiting: 0,
    bowl: 1,
    pond: 2,
    stream: 3,
    wide: 4,
    strandedStream: 3,
    strandedWide: 4,
  },
  matches: {
    unplaced: 0,
    waiting: 0,
    spent: 1,
    drowned: 1,
    lit: 1,
    litWithGuitar: 1,
    night: 2,
    large: 3,
    cooking: 4,
    feast: 5,
  },
  berries: {
    unplaced: 0,
    waiting: 0,
    out: 1,
    shrivelled: 1,
    goose: 2,
    gooseBerries: 3,
    chased: 3,
    guarding: 2,
    gooseByFire: 4,
  },
  lights: {
    unplaced: 0,
    waiting: 0,
    dormant: 1,
    burnt: 1,
    alone: 2,
    held: 2,
    strung: 3,
    everywhere: 4,
  },
  moka: { unplaced: 0, waiting: 0, unlit: 1, scorched: 1, fresh: 2, stale: 2, shared: 3 },
  guitar: { unplaced: 0, waiting: 0, sad: 1, burnt: 1, heard: 2, shared: 3, gathering: 4 },
} as const;

export type StateOf<I extends Item> = keyof (typeof LEVELS)[I] & string;

export type CampItems = { readonly [I in Item]: StateOf<I> };

export type Transition = {
  [I in Item]: { readonly item: I; readonly from: StateOf<I>; readonly to: StateOf<I> };
}[Item];

export interface Camp {
  readonly placed: readonly Item[];
  readonly items: CampItems;
  /** What the latest press changed, in the order the renderer should animate it. */
  readonly lastTurn: readonly Transition[];
}

export interface Guard {
  readonly label: string;
  readonly test: (camp: Camp) => boolean;
}

export interface StartEdge<I extends Item> {
  readonly to: StateOf<I>;
  readonly when?: readonly Guard[];
}

export interface GrowEdge<I extends Item> extends StartEdge<I> {
  readonly from: StateOf<I>;
}

export interface Machine<I extends Item> {
  readonly start: readonly StartEdge<I>[];
  readonly grow: readonly GrowEdge<I>[];
}

export type Ending = "gathering" | "burntGuitar" | "stranded" | "coldNight" | "goose" | "quiet";

const MISHAPS: { readonly [I in Item]: readonly StateOf<I>[] } = {
  tent: [],
  axe: ["idle"],
  shovel: ["strandedStream", "strandedWide"],
  matches: ["spent", "drowned"],
  berries: ["shrivelled", "chased", "guarding"],
  lights: ["dormant", "alone", "burnt"],
  moka: ["scorched", "stale"],
  guitar: ["sad", "burnt"],
};

const LOGS: Record<StateOf<"axe">, number> = {
  unplaced: 0,
  waiting: 0,
  idle: 0,
  log1: 1,
  log2: 2,
  log3: 3,
  log4: 4,
  log5: 5,
  log6: 6,
  log7: 7,
};

export function logsOf(camp: Camp): number {
  return LOGS[camp.items.axe];
}

function is<I extends Item>(item: I, ...states: StateOf<I>[]): (camp: Camp) => boolean {
  return (camp) => states.includes(camp.items[item]);
}

const fireBurning = is("matches", "lit", "litWithGuitar", "night", "large", "cooking", "feast");
const pondOrMore = is("shovel", "pond", "stream", "wide", "strandedStream", "strandedWide");
const friendHere = is("lights", "held", "strung", "everywhere");
const gooseHere = is("berries", "goose", "gooseBerries", "gooseByFire");
const gooseGuarding = is("berries", "guarding");
// The rain puts a fire out no earlier than the turn night would fall, so night falls on it too.
const night = is("matches", "night", "drowned", "large", "cooking", "feast");
const bridgeUp = is("shovel", "stream", "wide");
const gooseAbout = (camp: Camp) => gooseHere(camp) || gooseGuarding(camp);
const coffeeFresh = is("moka", "fresh");
const foodReady = is("matches", "feast");
const guitarPlayed = is("guitar", "sad", "heard", "shared", "gathering");

export const guards = {
  noTent: { label: "no tent yet", test: is("tent", "unplaced") },
  fireBurning: { label: "the fire is burning", test: fireBurning },
  fireLitWithGuitar: {
    label: "the fire was lit with the guitar",
    // A fire drowned with no logs to burn can only have been lit with the guitar.
    test: (camp) =>
      is("matches", "litWithGuitar")(camp) ||
      (is("matches", "drowned")(camp) && logsOf(camp) === 0),
  },
  night: { label: "it is night", test: night },
  fireLarge: { label: "the fire is large", test: is("matches", "large", "cooking", "feast") },
  foodReady: { label: "the food is ready", test: foodReady },
  pondOrMore: { label: "there is a pond", test: pondOrMore },
  // A hole dug on an earlier turn always fills this turn, and the rain is what fills it.
  raining: {
    label: "it is raining",
    test: (camp) => camp.items.shovel === "bowl" && camp.placed.includes("shovel"),
  },
  noPond: { label: "there is no pond", test: (camp) => !pondOrMore(camp) },
  // A river that cut the forest off has no fish, which is the only way the goose can miss them.
  riverWide: { label: "fish are running in the wide river", test: is("shovel", "wide") },
  // A pond with no big log to bridge it becomes the stream that cuts the path on this same press.
  forestReachable: {
    label: "the forest can be reached",
    test: (camp) =>
      !is("shovel", "strandedStream", "strandedWide")(camp) &&
      !(is("shovel", "pond")(camp) && logsOf(camp) < 4),
  },
  bridgeUp: { label: "the bridge is up", test: bridgeUp },
  // False from the turn the goose gives chase, so that trip brings back no log.
  bridgeFree: {
    label: "no goose bars the bridge",
    test: (camp) =>
      !gooseGuarding(camp) &&
      !(gooseHere(camp) && night(camp) && bridgeUp(camp) && !friendHere(camp)),
  },
  logsToFetch: {
    label: "there are logs still to fetch",
    test: is("axe", "log1", "log2", "log3", "log4", "log5", "log6"),
  },
  someLogs: { label: "there are logs", test: (camp) => logsOf(camp) >= 1 },
  somethingToBurn: {
    label: "there is something to burn",
    test: (camp) => logsOf(camp) >= 1 || guitarPlayed(camp),
  },
  threeLogs: { label: "there are three logs", test: (camp) => logsOf(camp) >= 3 },
  bigLog: { label: "there is a big log", test: (camp) => logsOf(camp) >= 4 },
  friendHere: { label: "the friend is here", test: friendHere },
  friendAway: { label: "the friend has not come", test: (camp) => !friendHere(camp) },
  lightsLit: { label: "the lights are lit", test: is("lights", "strung", "everywhere") },
  gooseHere: { label: "the goose is here", test: gooseHere },
  coffeeFresh: { label: "the coffee is fresh", test: coffeeFresh },
  coffeeOrFood: {
    label: "there is fresh coffee or food",
    test: (camp) => coffeeFresh(camp) || foodReady(camp),
  },
  crowdHere: { label: "the crowd is here", test: is("guitar", "gathering") },
  guitarPlayed: { label: "the guitar has been played", test: guitarPlayed },
  // The cat sits by any burning fire, so a fire is always an audience of one.
  someoneListening: {
    label: "someone is listening",
    test: (camp) => friendHere(camp) || gooseHere(camp) || fireBurning(camp),
  },
} satisfies Record<string, Guard>;

const g = guards;
const waitsForTent = { to: "waiting", when: [g.noTent] } as const;
// A goose in camp follows a lone camper over the bridge after dark and holds it against him.
const gooseGivesChase = [g.night, g.bridgeUp, g.friendAway, g.logsToFetch] as const;

export const MACHINES: { readonly [I in Item]: Machine<I> } = {
  tent: {
    start: [{ to: "pitched" }],
    grow: [
      { from: "pitched", to: "circle", when: [g.fireBurning] },
      { from: "circle", to: "twoTents", when: [g.friendHere] },
      { from: "twoTents", to: "full", when: [g.crowdHere] },
    ],
  },
  axe: {
    start: [waitsForTent, { to: "log1", when: [g.forestReachable] }, { to: "idle" }],
    grow: [
      { from: "log1", to: "log2", when: [g.forestReachable, g.bridgeFree] },
      { from: "log2", to: "log3", when: [g.forestReachable, g.bridgeFree] },
      { from: "log3", to: "log4", when: [g.forestReachable, g.bridgeFree] },
      { from: "log4", to: "log5", when: [g.forestReachable, g.bridgeFree] },
      { from: "log5", to: "log6", when: [g.forestReachable, g.bridgeFree] },
      { from: "log6", to: "log7", when: [g.forestReachable, g.bridgeFree] },
    ],
  },
  shovel: {
    start: [waitsForTent, { to: "bowl" }],
    grow: [
      { from: "bowl", to: "pond" },
      // The stream runs between the camp and the forest; one big log spans it.
      { from: "pond", to: "stream", when: [g.bigLog] },
      { from: "pond", to: "strandedStream" },
      { from: "stream", to: "wide" },
      { from: "strandedStream", to: "strandedWide" },
    ],
  },
  matches: {
    start: [
      waitsForTent,
      { to: "drowned", when: [g.raining, g.somethingToBurn] },
      { to: "lit", when: [g.someLogs] },
      { to: "litWithGuitar", when: [g.guitarPlayed] },
      { to: "spent" },
    ],
    grow: [
      { from: "lit", to: "drowned", when: [g.raining] },
      { from: "lit", to: "night" },
      { from: "litWithGuitar", to: "drowned", when: [g.raining] },
      { from: "litWithGuitar", to: "night" },
      // A fire that grows large on the rain's own turn is big enough to ride it out.
      { from: "night", to: "large", when: [g.threeLogs] },
      { from: "night", to: "drowned", when: [g.raining] },
      { from: "large", to: "cooking", when: [g.friendHere] },
      { from: "cooking", to: "feast" },
    ],
  },
  berries: {
    start: [waitsForTent, { to: "out" }],
    grow: [
      { from: "out", to: "goose", when: [g.pondOrMore] },
      { from: "out", to: "shrivelled" },
      { from: "goose", to: "guarding", when: gooseGivesChase },
      { from: "goose", to: "gooseBerries" },
      { from: "gooseBerries", to: "guarding", when: gooseGivesChase },
      // The cat comes with the fire, and only a fish from the river keeps it off the goose.
      { from: "gooseBerries", to: "gooseByFire", when: [g.fireBurning, g.riverWide] },
      { from: "gooseBerries", to: "chased", when: [g.fireBurning] },
    ],
  },
  lights: {
    start: [
      waitsForTent,
      // A large fire throws sparks, and only water close by keeps them off the string.
      { to: "burnt", when: [g.fireLarge, g.noPond] },
      { to: "held", when: [g.night, g.fireBurning] },
      { to: "dormant" },
    ],
    grow: [
      { from: "dormant", to: "alone", when: [g.night] },
      { from: "held", to: "strung" },
      { from: "strung", to: "everywhere" },
    ],
  },
  moka: {
    start: [
      waitsForTent,
      { to: "fresh", when: [g.fireBurning, g.pondOrMore] },
      { to: "scorched", when: [g.fireBurning] },
      { to: "unlit" },
    ],
    grow: [
      { from: "unlit", to: "fresh", when: [g.fireBurning, g.pondOrMore] },
      { from: "fresh", to: "shared", when: [g.crowdHere] },
      { from: "fresh", to: "stale" },
    ],
  },
  guitar: {
    start: [
      waitsForTent,
      {
        to: "gathering",
        when: [g.friendHere, g.gooseHere, g.coffeeFresh, g.lightsLit, g.foodReady],
      },
      { to: "shared", when: [g.friendHere, g.coffeeOrFood] },
      { to: "heard", when: [g.someoneListening] },
      { to: "sad" },
    ],
    grow: [
      { from: "sad", to: "burnt", when: [g.fireLitWithGuitar] },
      { from: "heard", to: "burnt", when: [g.fireLitWithGuitar] },
    ],
  },
};

export const MAX_LEVEL = Object.fromEntries(
  ITEMS.map((item) => [item, Math.max(...Object.values(LEVELS[item]))]),
) as Record<Item, number>;

export const emptyCamp: Camp = {
  placed: [],
  items: {
    tent: "unplaced",
    axe: "unplaced",
    shovel: "unplaced",
    matches: "unplaced",
    berries: "unplaced",
    lights: "unplaced",
    moka: "unplaced",
    guitar: "unplaced",
  },
  lastTurn: [],
};

function follow<I extends Item>(camp: Camp, item: I, edges: readonly StartEdge<I>[]): Transition[] {
  const from = camp.items[item];
  const edge = edges.find((candidate) => (candidate.when ?? []).every((guard) => guard.test(camp)));
  if (!edge || edge.to === from) return [];
  return [{ item, from, to: edge.to } as Transition];
}

export function start<I extends Item>(camp: Camp, item: I): Transition[] {
  const state: string = camp.items[item];
  if (state !== "unplaced" && state !== "waiting") return [];
  return follow(camp, item, MACHINES[item].start);
}

export function grow<I extends Item>(camp: Camp, item: I): Transition[] {
  const from = camp.items[item];
  return follow(
    camp,
    item,
    MACHINES[item].grow.filter((edge) => edge.from === from),
  );
}

export function apply(camp: Camp, transition: Transition): Camp {
  return { ...camp, items: { ...camp.items, [transition.item]: transition.to } };
}

export function press(camp: Camp, item: Item): Camp {
  if (camp.placed.includes(item) || isFinished(camp)) return camp;

  // Whatever was pressed before the tent starts the turn after the tent goes up.
  const tentWasUp = !guards.noTent.test(camp);
  const placing = start(camp, item);
  const placed = placing.reduce(apply, camp);
  const growing = camp.placed.flatMap((earlier) => {
    if (placed.items[earlier] !== "waiting") return grow(placed, earlier);
    return tentWasUp ? start(placed, earlier) : [];
  });

  return {
    ...growing.reduce(apply, placed),
    placed: [...camp.placed, item],
    lastTurn: [...placing, ...growing],
  };
}

export function play(order: readonly Item[]): Camp {
  return order.reduce(press, emptyCamp);
}

export function isFinished(camp: Camp): boolean {
  return camp.placed.length === ITEMS.length;
}

export function levelOf(camp: Camp, item: Item): number {
  const levels: Record<string, number> = LEVELS[item];
  return levels[camp.items[item]];
}

export function isMishap(camp: Camp, item: Item): boolean {
  const mishaps: readonly string[] = MISHAPS[item];
  return mishaps.includes(camp.items[item]);
}

export function isBest(camp: Camp): boolean {
  return ITEMS.every((item) => levelOf(camp, item) === MAX_LEVEL[item] && !isMishap(camp, item));
}

export function endingOf(camp: Camp): Ending {
  if (isBest(camp)) return "gathering";
  if (camp.items.guitar === "burnt") return "burntGuitar";
  if (!guards.forestReachable.test(camp)) return "stranded";
  if (!guards.fireBurning.test(camp)) return "coldNight";
  if (gooseAbout(camp) && !friendHere(camp)) return "goose";
  return "quiet";
}
