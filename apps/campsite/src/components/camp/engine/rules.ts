/**
 * The camp game's rules: a pure function from the buttons pressed so far to the
 * state of the camp. One press is one turn. On a turn the pressed item is
 * placed, then every item placed on an earlier turn grows by at most one level,
 * each judged against the camp as it stood after the placement.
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

export const MAX_LEVEL: Record<Item, number> = {
  tent: 4,
  axe: 4,
  shovel: 4,
  matches: 5,
  berries: 4,
  lights: 4,
  moka: 3,
  guitar: 4,
};

export type Fate =
  | "spent"
  | "burnt"
  | "shrivelled"
  | "dormant"
  | "alone"
  | "scorched"
  | "cold"
  | "sad";

export interface ItemState {
  /** 0 until the item is in someone's hands: a press before the tent only waits. */
  level: number;
  fate?: Fate;
}

export type CampEvent =
  | "jordanArrives"
  | "itemWaits"
  | "woodFetched"
  | "fireLit"
  | "matchesSpent"
  | "guitarBurnsAsFuel"
  | "catArrives"
  | "nightFalls"
  | "fireGrows"
  | "potOn"
  | "foodReady"
  | "riverDug"
  | "riverGrows"
  | "bridgeBuilt"
  | "forestCutOff"
  | "berriesOut"
  | "gooseArrives"
  | "gooseBringsBerries"
  | "gooseJoinsFire"
  | "berriesShrivel"
  | "lightsDormant"
  | "lightsBurn"
  | "lightsStrungAlone"
  | "friendArrives"
  | "lightsStrung"
  | "lightsEverywhere"
  | "mokaWaits"
  | "coffeeBrewed"
  | "coffeeScorched"
  | "coffeeCold"
  | "coffeeShared"
  | "songSad"
  | "songHeard"
  | "songShared"
  | "crowdArrives"
  | "circleForms"
  | "secondTent"
  | "campFull";

export interface Camp {
  placed: readonly Item[];
  items: Record<Item, ItemState>;
  jordanSince: number | null;
  /** Logs fetched in total. Nothing spends them: the count is the axe's progress. */
  wood: number;
  river: number;
  bridge: boolean;
  forestCutOff: boolean;
  night: boolean;
  cat: boolean;
  goose: boolean;
  friend: boolean;
  crowd: boolean;
  coffeeHotUntil: number | null;
  events: readonly CampEvent[];
}

export type Ending = "gathering" | "burntGuitar" | "stranded" | "coldNight" | "goose" | "quiet";

const POND = 2;
const STREAM = 3;
const BIG_LOG = 4;
const LIGHTS_LIT = 3;
const FIRE_LARGE = 3;
const FOOD_READY = 5;

export const emptyCamp: Camp = {
  placed: [],
  items: {
    tent: { level: 0 },
    axe: { level: 0 },
    shovel: { level: 0 },
    matches: { level: 0 },
    berries: { level: 0 },
    lights: { level: 0 },
    moka: { level: 0 },
    guitar: { level: 0 },
  },
  jordanSince: null,
  wood: 0,
  river: 0,
  bridge: false,
  forestCutOff: false,
  night: false,
  cat: false,
  goose: false,
  friend: false,
  crowd: false,
  coffeeHotUntil: null,
  events: [],
};

export function play(order: readonly Item[]): Camp {
  return order.reduce(press, emptyCamp);
}

export function isFinished(camp: Camp): boolean {
  return camp.placed.length === ITEMS.length;
}

export function press(camp: Camp, item: Item): Camp {
  if (camp.placed.includes(item) || isFinished(camp)) return camp;

  const turn = camp.placed.length + 1;
  const draft: Draft = {
    ...camp,
    placed: [...camp.placed, item],
    items: { ...camp.items },
    events: [],
  };

  const earlier = camp.placed;
  // Whatever was pressed before the tent starts the turn after the tent goes up.
  const picksUpWaiting = camp.jordanSince !== null;

  if (item === "tent" || camp.jordanSince !== null) {
    start(draft, item, turn);
  } else {
    draft.events.push("itemWaits");
  }

  const placed: Camp = freeze(draft);
  const next: Draft = { ...placed, items: { ...placed.items }, events: [...placed.events] };
  for (const other of earlier) {
    if (placed.items[other].level === 0) {
      if (picksUpWaiting) start(next, other, turn);
    } else {
      grow(placed, next, other, turn);
    }
  }
  return freeze(next);
}

export function isBest(camp: Camp): boolean {
  return ITEMS.every((item) => {
    const state = camp.items[item];
    return state.level === MAX_LEVEL[item] && state.fate === undefined;
  });
}

export function endingOf(camp: Camp): Ending {
  if (isBest(camp)) return "gathering";
  if (camp.items.guitar.fate === "burnt") return "burntGuitar";
  if (camp.forestCutOff) return "stranded";
  if (!isLit(camp)) return "coldNight";
  if (camp.goose && !camp.friend) return "goose";
  return "quiet";
}

type Draft = { -readonly [Key in keyof Camp]: Camp[Key] } & { events: CampEvent[] };

function freeze(draft: Draft): Camp {
  return draft;
}

function isLit(camp: Camp): boolean {
  const fire = camp.items.matches;
  return fire.level > 0 && fire.fate === undefined;
}

function set(draft: Draft, item: Item, level: number, fate?: Fate): void {
  draft.items[item] = fate ? { level, fate } : { level };
}

function start(draft: Draft, item: Item, turn: number): void {
  switch (item) {
    case "tent":
      draft.jordanSince = turn;
      set(draft, "tent", 1);
      draft.events.push("jordanArrives");
      return;
    case "axe":
      set(draft, "axe", 1);
      if (!draft.forestCutOff) {
        draft.wood = 1;
        draft.events.push("woodFetched");
      }
      return;
    case "shovel":
      draft.river = 1;
      set(draft, "shovel", 1);
      draft.events.push("riverDug");
      return;
    case "matches":
      startFire(draft);
      return;
    case "berries":
      set(draft, "berries", 1);
      draft.events.push("berriesOut");
      return;
    case "lights":
      startLights(draft);
      return;
    case "moka":
      startMoka(draft, turn);
      return;
    case "guitar":
      playGuitar(draft, turn);
      return;
  }
}

function startFire(draft: Draft): void {
  const guitar = draft.items.guitar;
  if (draft.wood === 0 && guitar.level > 0 && guitar.fate !== "burnt") {
    set(draft, "guitar", guitar.level, "burnt");
    draft.events.push("guitarBurnsAsFuel");
  } else if (draft.wood === 0) {
    set(draft, "matches", 1, "spent");
    draft.events.push("matchesSpent");
    return;
  }
  set(draft, "matches", 1);
  draft.cat = true;
  draft.events.push("fireLit", "catArrives");
}

function startLights(draft: Draft): void {
  if (!draft.night) {
    set(draft, "lights", 1, "dormant");
    draft.events.push("lightsDormant");
    return;
  }
  // A large fire throws sparks, and only water close by keeps them off the string.
  if (draft.items.matches.level >= FIRE_LARGE && draft.river < POND) {
    set(draft, "lights", 1, "burnt");
    draft.events.push("lightsBurn");
    return;
  }
  draft.friend = true;
  set(draft, "lights", 2);
  draft.events.push("friendArrives");
}

function startMoka(draft: Draft, turn: number): void {
  if (!isLit(draft)) {
    set(draft, "moka", 1);
    draft.events.push("mokaWaits");
  } else if (draft.river < POND) {
    set(draft, "moka", 1, "scorched");
    draft.events.push("coffeeScorched");
  } else {
    brew(draft, turn);
  }
}

function brew(draft: Draft, turn: number): void {
  set(draft, "moka", 2);
  draft.coffeeHotUntil = turn + 1;
  draft.events.push("coffeeBrewed");
}

function playGuitar(draft: Draft, turn: number): void {
  const coffeeHot = draft.coffeeHotUntil !== null && turn <= draft.coffeeHotUntil;
  const lightsLit = draft.items.lights.level >= LIGHTS_LIT;
  const foodReady = draft.items.matches.level >= FOOD_READY;

  if (draft.friend && draft.goose && coffeeHot && lightsLit && foodReady) {
    draft.crowd = true;
    set(draft, "guitar", 4);
    set(draft, "moka", 3);
    draft.events.push("crowdArrives", "coffeeShared");
  } else if (draft.friend && (coffeeHot || foodReady)) {
    set(draft, "guitar", 3);
    draft.events.push("songShared");
  } else if (draft.friend || draft.goose || draft.cat) {
    set(draft, "guitar", 2);
    draft.events.push("songHeard");
  } else {
    set(draft, "guitar", 1, "sad");
    draft.events.push("songSad");
  }
}

/** Reads `camp` and writes `next`, so the order items are visited in cannot matter. */
function grow(camp: Camp, next: Draft, item: Item, turn: number): void {
  const { level, fate } = camp.items[item];

  switch (item) {
    case "tent":
      if (level === 1 && isLit(camp)) {
        set(next, "tent", 2);
        next.events.push("circleForms");
      } else if (level === 2 && camp.friend) {
        set(next, "tent", 3);
        next.events.push("secondTent");
      } else if (level === 3 && camp.crowd) {
        set(next, "tent", 4);
        next.events.push("campFull");
      }
      return;

    case "axe": {
      if (camp.forestCutOff) return;
      const wood = camp.wood + 1;
      next.wood = wood;
      set(next, "axe", wood >= 7 ? 4 : wood >= BIG_LOG ? 3 : wood >= 2 ? 2 : 1);
      next.events.push("woodFetched");
      return;
    }

    case "shovel":
      if (level >= MAX_LEVEL.shovel) return;
      next.river = level + 1;
      set(next, "shovel", level + 1);
      next.events.push("riverGrows");
      if (level + 1 === STREAM) {
        // The stream runs between the camp and the forest; one big log spans it.
        if (camp.wood >= BIG_LOG) {
          next.bridge = true;
          next.events.push("bridgeBuilt");
        } else {
          next.forestCutOff = true;
          next.events.push("forestCutOff");
        }
      }
      return;

    case "matches":
      if (fate) return;
      if (level === 1) {
        set(next, "matches", 2);
        next.night = true;
        next.events.push("nightFalls");
      } else if (level === 2 && camp.wood >= 3) {
        set(next, "matches", 3);
        next.events.push("fireGrows");
      } else if (level === 3 && camp.friend) {
        set(next, "matches", 4);
        next.events.push("potOn");
      } else if (level === 4) {
        set(next, "matches", 5);
        next.events.push("foodReady");
      }
      return;

    case "berries":
      if (fate) return;
      if (level === 1 && camp.river >= POND) {
        next.goose = true;
        set(next, "berries", 2);
        next.events.push("gooseArrives");
      } else if (level === 1) {
        set(next, "berries", 1, "shrivelled");
        next.events.push("berriesShrivel");
      } else if (level === 2) {
        set(next, "berries", 3);
        next.events.push("gooseBringsBerries");
      } else if (level === 3 && isLit(camp)) {
        set(next, "berries", 4);
        next.events.push("gooseJoinsFire");
      }
      return;

    case "lights":
      if (fate === "dormant" && camp.night) {
        set(next, "lights", 2, "alone");
        next.events.push("lightsStrungAlone");
      } else if (!fate && level === 2) {
        set(next, "lights", 3);
        next.events.push("lightsStrung");
      } else if (!fate && level === 3) {
        set(next, "lights", 4);
        next.events.push("lightsEverywhere");
      }
      return;

    case "moka":
      if (fate || level === MAX_LEVEL.moka) return;
      if (level === 1 && isLit(camp) && camp.river >= POND) {
        brew(next, turn);
      } else if (level === 2 && camp.coffeeHotUntil !== null && turn > camp.coffeeHotUntil) {
        set(next, "moka", 2, "cold");
        next.events.push("coffeeCold");
      }
      return;

    case "guitar":
      return;
  }
}
