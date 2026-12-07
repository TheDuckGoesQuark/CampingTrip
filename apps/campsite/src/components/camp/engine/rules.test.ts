import { describe, expect, it } from "vitest";

import {
  apply,
  emptyCamp,
  endingOf,
  grow,
  guards,
  isBest,
  isFinished,
  isMishap,
  ITEMS,
  levelOf,
  LEVELS,
  logsOf,
  MACHINES,
  MAX_LEVEL,
  play,
  press,
  start,
  type Camp,
  type Ending,
  type Item,
  type Transition,
} from "./rules";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];

function* orders(items: readonly Item[]): Generator<Item[]> {
  if (items.length <= 1) {
    yield [...items];
    return;
  }
  for (const [index, first] of items.entries()) {
    for (const rest of orders(items.filter((_, other) => other !== index))) {
      yield [first, ...rest];
    }
  }
}

const isStart = (transition: Transition) =>
  transition.from === "unplaced" || transition.from === "waiting";

const edgeKey = (item: Item, from: string, to: string) => `${item}: ${from} to ${to}`;

const keyOf = (transition: Transition) =>
  edgeKey(transition.item, isStart(transition) ? "start" : transition.from, transition.to);

function everyOrder() {
  const best: Item[][] = [];
  const endings = new Map<Ending, number>();
  const statesReached = new Set<string>();
  const edgesTaken = new Set<string>();
  const turnsChangingAnItemTwice: Item[][] = [];
  const turnsNotStartingThePressedItem: Item[][] = [];
  const gooseChases: { order: Item[]; logsThen: number; end: Camp }[] = [];
  const rainsOnAFire: { order: Item[]; after: Camp }[] = [];
  const drowningsWithoutRain: Item[][] = [];
  const tripsAcrossARisingRiver: Item[][] = [];

  for (const order of orders(ITEMS)) {
    let camp = emptyCamp;
    let logsAtTheChase: number | undefined;
    for (const item of order) {
      const logsBefore = logsOf(camp);
      const fireBefore = guards.fireBurning.test(camp);
      camp = press(camp, item);
      const rained = camp.lastTurn.some((transition) => transition.to === "pond");
      if (rained && fireBefore) rainsOnAFire.push({ order, after: camp });
      if (!rained && camp.lastTurn.some((transition) => transition.to === "drowned")) {
        drowningsWithoutRain.push(order);
      }
      if (camp.lastTurn.some((transition) => transition.to === "guarding")) {
        logsAtTheChase = logsBefore;
      }
      const fetched = camp.lastTurn.some((t) => t.item === "axe" && t.to.startsWith("log"));
      const stranded = camp.lastTurn.some((t) => t.item === "shovel" && t.to === "strandedStream");
      if (fetched && stranded) tripsAcrossARisingRiver.push(order);
      const changed = camp.lastTurn.map((transition) => transition.item);
      if (new Set(changed).size !== changed.length) turnsChangingAnItemTwice.push(order);
      if (changed.filter((other) => other === item).length !== 1) {
        turnsNotStartingThePressedItem.push(order);
      }
      for (const transition of camp.lastTurn) {
        statesReached.add(`${transition.item}: ${transition.to}`);
        edgesTaken.add(keyOf(transition));
      }
    }
    if (isBest(camp)) best.push(order);
    if (logsAtTheChase !== undefined) {
      gooseChases.push({ order, logsThen: logsAtTheChase, end: camp });
    }
    const ending = endingOf(camp);
    endings.set(ending, (endings.get(ending) ?? 0) + 1);
  }
  return {
    best,
    endings,
    statesReached,
    edgesTaken,
    turnsChangingAnItemTwice,
    turnsNotStartingThePressedItem,
    gooseChases,
    rainsOnAFire,
    drowningsWithoutRain,
    tripsAcrossARisingRiver,
  };
}

const all = everyOrder();

describe("the best order", () => {
  it("takes every item to its top level", () => {
    const camp = play(BEST);
    for (const item of ITEMS) {
      expect(levelOf(camp, item), item).toBe(MAX_LEVEL[item]);
      expect(isMishap(camp, item), item).toBe(false);
    }
    expect(camp.items).toEqual({
      tent: "full",
      axe: "log7",
      shovel: "wide",
      matches: "feast",
      berries: "gooseByFire",
      lights: "everywhere",
      moka: "shared",
      guitar: "gathering",
    });
    expect(endingOf(camp)).toBe("gathering");
  });

  it("is the only one", () => {
    expect(all.best).toEqual([BEST]);
  });

  it("brings out the cat, the goose, the friend and the crowd", () => {
    const camp = play(BEST);
    expect(guards.fireBurning.test(camp)).toBe(true);
    expect(guards.gooseHere.test(camp)).toBe(true);
    expect(guards.friendHere.test(camp)).toBe(true);
    expect(guards.crowdHere.test(camp)).toBe(true);
  });
});

describe("a press", () => {
  it("does nothing the second time", () => {
    expect(play(["tent", "axe", "axe"])).toEqual(play(["tent", "axe"]));
  });

  it("does nothing once the game is finished", () => {
    const camp = play(BEST);
    expect(isFinished(camp)).toBe(true);
    expect(press(camp, "tent")).toBe(camp);
  });

  it("waits for the tent, and starts the turn after it goes up", () => {
    expect(play(["axe"]).items.axe).toBe("waiting");
    expect(play(["axe", "tent"]).items.axe).toBe("waiting");
    expect(play(["axe", "tent", "shovel"]).items.axe).toBe("log1");
  });

  it("judges everything that waited against the same camp", () => {
    const camp = play(["guitar", "matches", "tent", "shovel"]);
    expect(camp.items).toMatchObject({ guitar: "sad", matches: "spent" });
  });

  it("records the turn's transitions, the placement first", () => {
    expect(play(["tent", "axe", "matches"]).lastTurn).toEqual([
      { item: "matches", from: "unplaced", to: "lit" },
      { item: "tent", from: "pitched", to: "circle" },
      { item: "axe", from: "log1", to: "log2" },
    ]);
  });

  it("starts the pressed item exactly once", () => {
    expect(all.turnsNotStartingThePressedItem).toEqual([]);
  });

  it("never changes an item twice in a turn", () => {
    expect(all.turnsChangingAnItemTwice).toEqual([]);
  });
});

describe("the reducer", () => {
  it("offers a start only to an item not yet in use", () => {
    const camp = play(["tent", "axe"]);
    expect(start(camp, "axe")).toEqual([]);
    expect(start(camp, "shovel")).toEqual([{ item: "shovel", from: "unplaced", to: "bowl" }]);
  });

  it("offers no growth when no edge's guards pass", () => {
    expect(grow(play(["tent"]), "tent")).toEqual([]);
  });

  it("applies a transition to one item and leaves the rest", () => {
    const before = play(["tent", "axe"]);
    const after = apply(before, { item: "axe", from: "log1", to: "log2" });
    expect(after.items).toEqual({ ...before.items, axe: "log2" });
  });
});

describe("levels", () => {
  it("count logs in bands", () => {
    const camp = play(["tent", "axe", "berries", "moka", "lights"]);
    expect(logsOf(camp)).toBe(4);
    expect(levelOf(camp, "axe")).toBe(3);
  });

  it("stay at nought until an item is in use", () => {
    const camp = play(["axe"]);
    expect(levelOf(camp, "axe")).toBe(0);
    expect(levelOf(camp, "tent")).toBe(0);
  });
});

describe("mishaps", () => {
  const mishapAfter = (order: Item[], item: Item) => {
    const camp: Camp = play(order);
    expect(isMishap(camp, item), item).toBe(true);
    return camp;
  };

  it("spends the matches when there is nothing to burn", () => {
    const camp = mishapAfter(["tent", "matches", "axe"], "matches");
    expect(camp.items.matches).toBe("spent");
    expect(guards.night.test(camp)).toBe(false);
  });

  it("lets the rain put out a small fire", () => {
    const order: Item[] = ["tent", "guitar", "matches", "shovel", "axe"];
    expect(play(order.slice(0, -1)).items).toMatchObject({ matches: "night", shovel: "bowl" });
    const camp = mishapAfter(order, "matches");
    expect(camp.items).toMatchObject({ matches: "drowned", shovel: "pond" });
    expect(guards.fireBurning.test(camp)).toBe(false);
    expect(guards.night.test(camp)).toBe(true);
    expect(endingOf(play([...order, "berries", "lights", "moka"]))).toBe("burntGuitar");
  });

  it("drowns a fire that was lit only a turn before the rain", () => {
    const camp = mishapAfter(["shovel", "matches", "tent", "axe", "berries"], "matches");
    expect(camp.lastTurn).toContainEqual({ item: "matches", from: "lit", to: "drowned" });
    expect(guards.fireBurning.test(camp)).toBe(false);
  });

  it("brings no friend to a fire the rain has put out, so the lights go up alone", () => {
    const drowned = play(["tent", "guitar", "matches", "shovel", "axe", "lights"]);
    expect(drowned.items).toMatchObject({ matches: "drowned", lights: "dormant" });
    expect(press(drowned, "berries").items.lights).toBe("alone");
  });

  it("leaves a large fire burning through the rain", () => {
    const order: Item[] = ["tent", "axe", "matches", "berries", "shovel", "moka"];
    expect(play(order.slice(0, -1)).items.matches).toBe("large");
    const camp = play(order);
    expect(camp.items).toMatchObject({ matches: "large", shovel: "pond" });
    expect(guards.fireBurning.test(camp)).toBe(true);
  });

  it("leaves a fire burning that grows large on the turn the rain comes", () => {
    const camp = play(BEST.slice(0, 5));
    expect(camp.lastTurn).toContainEqual({ item: "matches", from: "night", to: "large" });
    expect(camp.lastTurn).toContainEqual({ item: "shovel", from: "bowl", to: "pond" });
  });

  it("puts out every fire the rain finds burning unless it is large by the end of that turn", () => {
    expect(all.rainsOnAFire).not.toEqual([]);
    for (const { order, after } of all.rainsOnAFire) {
      const outcome = guards.fireLarge.test(after) ? "large" : after.items.matches;
      expect(["large", "drowned"], order.join(" ")).toContain(outcome);
    }
    expect(all.drowningsWithoutRain).toEqual([]);
  });

  it("fetches no log on the press the river cuts the path", () => {
    expect(all.tripsAcrossARisingRiver).toEqual([]);
  });

  it("lights a fire after the rain that burns as any other", () => {
    const order: Item[] = ["tent", "axe", "shovel", "berries", "matches"];
    expect(play(order.slice(0, -1)).items.shovel).toBe("pond");
    expect(play(order).items.matches).toBe("lit");
    expect(play([...order, "lights", "moka"]).items.matches).toBe("large");
  });

  it("drowns a log fire lit on the turn the rain comes", () => {
    const camp = mishapAfter(["tent", "axe", "shovel", "matches"], "matches");
    expect(camp.lastTurn).toContainEqual({ item: "matches", from: "unplaced", to: "drowned" });
    expect(camp.lastTurn).toContainEqual({ item: "shovel", from: "bowl", to: "pond" });
  });

  it("drowns a guitar fire lit on the turn the rain comes, and the guitar still burns", () => {
    const camp = mishapAfter(["tent", "guitar", "shovel", "matches"], "matches");
    expect(camp.items).toMatchObject({ matches: "drowned", guitar: "burnt", shovel: "pond" });
  });

  it("spends the matches in the rain when there is nothing to burn", () => {
    expect(play(["tent", "shovel", "matches"]).items.matches).toBe("spent");
  });

  it("burns the guitar when it is the only fuel", () => {
    const camp = mishapAfter(["tent", "guitar", "matches"], "guitar");
    expect(camp.items).toMatchObject({ guitar: "burnt", matches: "litWithGuitar" });
  });

  it("burns the guitar a turn late when it was played the turn the fire caught", () => {
    const caught = play(["matches", "tent", "guitar"]);
    expect(caught.items).toMatchObject({ guitar: "sad", matches: "litWithGuitar" });
    expect(press(caught, "axe").items).toMatchObject({ guitar: "burnt", matches: "night" });
  });

  it("cuts the forest off when the stream arrives before a big log", () => {
    const stranded = mishapAfter(["tent", "shovel", "axe", "matches"], "shovel");
    expect(stranded.items.shovel).toBe("strandedStream");
    expect(guards.forestReachable.test(stranded)).toBe(false);
    expect(logsOf(play([...stranded.placed, "berries", "moka"]))).toBe(logsOf(stranded));
  });

  it("leaves the axe idle when it starts with the forest cut off", () => {
    const camp = mishapAfter(["tent", "shovel", "berries", "moka", "axe", "lights"], "axe");
    expect(camp.items.axe).toBe("idle");
    expect(logsOf(camp)).toBe(0);
  });

  it("bridges the stream with a big log", () => {
    const camp = play(["tent", "axe", "matches", "shovel", "berries", "lights"]);
    expect(camp.items.shovel).toBe("stream");
    expect(isMishap(camp, "shovel")).toBe(false);
  });

  it("shrivels berries left out with no pond", () => {
    const camp = mishapAfter(["tent", "berries", "shovel", "axe"], "berries");
    expect(camp.items.berries).toBe("shrivelled");
    expect(guards.gooseHere.test(camp)).toBe(false);
  });

  it("feeds the cat a fish from the wide river, and the goose settles by the fire", () => {
    const camp = play(BEST);
    expect(guards.riverWide.test(camp)).toBe(true);
    expect(camp.items.berries).toBe("gooseByFire");
    expect(isMishap(camp, "berries")).toBe(false);
    expect(guards.gooseHere.test(camp)).toBe(true);
  });

  it("has the cat chase the goose out of camp when the river has no fish", () => {
    const order: Item[] = ["tent", "axe", "shovel", "berries", "matches", "lights", "moka"];
    expect(play(order.slice(0, -1)).items.berries).toBe("gooseBerries");
    const camp = mishapAfter(order, "berries");
    expect(camp.items).toMatchObject({ berries: "chased", shovel: "strandedWide" });
    expect(guards.fireBurning.test(camp)).toBe(true);
    expect(guards.gooseHere.test(camp)).toBe(false);
    expect(levelOf(camp, "berries")).toBe(LEVELS.berries.gooseBerries);
  });

  it("leaves the goose with its berries when there is no fire, so no cat", () => {
    const camp = play(["tent", "shovel", "berries", "axe", "lights", "moka"]);
    expect(guards.fireBurning.test(camp)).toBe(false);
    expect(camp.items.berries).toBe("gooseBerries");
    expect(isMishap(camp, "berries")).toBe(false);
    expect(guards.gooseHere.test(camp)).toBe(true);
  });

  it("has the goose chase the camper out of the forest when he goes for a log alone after dark", () => {
    const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "moka", "guitar"];
    const before = play(order.slice(0, -1));
    expect(before.items).toMatchObject({ berries: "goose", shovel: "stream", axe: "log5" });
    expect(guards.night.test(before)).toBe(true);
    const camp = mishapAfter(order, "berries");
    expect(camp.items).toMatchObject({ berries: "guarding", axe: "log5" });
    expect(guards.gooseHere.test(camp)).toBe(false);
    expect(endingOf(press(camp, "lights"))).toBe("quiet");
  });

  it("keeps the bridge standing while the goose guards it", () => {
    const camp = play(["tent", "axe", "matches", "shovel", "berries", "moka", "guitar"]);
    expect(guards.bridgeUp.test(camp)).toBe(true);
    expect(guards.forestReachable.test(camp)).toBe(true);
    expect(guards.bridgeFree.test(camp)).toBe(false);
  });

  it("chases a goose that has eaten the berries just the same", () => {
    const order: Item[] = ["tent", "axe", "lights", "shovel", "berries", "matches", "moka"];
    expect(play(order).items.berries).toBe("gooseBerries");
    const camp = mishapAfter([...order, "guitar"], "berries");
    expect(camp.items.berries).toBe("guarding");
    expect(endingOf(camp)).toBe("goose");
  });

  it("leaves the goose in camp when the friend arrives the turn it would give chase", () => {
    const camp = play(["tent", "axe", "matches", "shovel", "berries", "moka", "lights"]);
    expect(camp.items).toMatchObject({ berries: "gooseBerries", axe: "log6" });
    expect(guards.bridgeFree.test(camp)).toBe(true);
  });

  it("fetches no log from the turn the goose gives chase", () => {
    expect(all.gooseChases).not.toEqual([]);
    for (const { order, logsThen, end } of all.gooseChases) {
      expect(logsOf(end), order.join(" ")).toBe(logsThen);
      expect(end.items.berries, order.join(" ")).toBe("guarding");
    }
  });

  it("leaves the lights on the ground by day, and nobody comes to help string them", () => {
    expect(mishapAfter(["tent", "lights"], "lights").items.lights).toBe("dormant");
    const order: Item[] = ["tent", "lights", "axe", "matches", "shovel", "berries"];
    const camp = mishapAfter(order, "lights");
    expect(camp.items.lights).toBe("alone");
    expect(guards.friendHere.test(camp)).toBe(false);
  });

  it("burns the lights beside a large fire with no water", () => {
    const order: Item[] = ["tent", "axe", "matches", "berries", "moka", "lights"];
    expect(mishapAfter(order, "lights").items.lights).toBe("burnt");
  });

  it("scorches the moka pot on a fire with no water", () => {
    expect(mishapAfter(["tent", "axe", "matches", "moka"], "moka").items.moka).toBe("scorched");
  });

  it("brews an unlit moka pot once there is fire and a pond", () => {
    const camp = play(["tent", "moka", "axe", "matches", "shovel", "berries"]);
    expect(camp.items).toMatchObject({ moka: "unlit", shovel: "pond" });
    expect(press(camp, "lights").items.moka).toBe("fresh");
  });

  it("lets the coffee go stale when the guitar comes a turn late", () => {
    const order: Item[] = [
      "tent",
      "axe",
      "matches",
      "shovel",
      "berries",
      "moka",
      "lights",
      "guitar",
    ];
    const camp = mishapAfter(order, "moka");
    expect(camp.items.moka).toBe("stale");
    expect(guards.crowdHere.test(camp)).toBe(false);
  });

  it("plays a sad song to an empty camp", () => {
    expect(mishapAfter(["tent", "guitar"], "guitar").items.guitar).toBe("sad");
  });
});

describe("the machines", () => {
  const startEdges = ITEMS.flatMap((item) =>
    MACHINES[item].start.map((edge) => edgeKey(item, "start", edge.to)),
  );
  const growEdges = ITEMS.flatMap((item) =>
    MACHINES[item].grow.map((edge) => edgeKey(item, edge.from, edge.to)),
  );
  const edges = [...startEdges, ...growEdges];

  it("have one edge at most between any two states", () => {
    expect(edges.length).toBe(new Set(edges).size);
  });

  it("have no state that no order reaches", () => {
    const states = ITEMS.flatMap((item) =>
      Object.keys(LEVELS[item])
        .filter((state) => state !== "unplaced")
        .map((state) => `${item}: ${state}`),
    );
    expect(states.filter((state) => !all.statesReached.has(state))).toEqual([]);
  });

  it("have no edge that no order takes", () => {
    expect(edges.filter((edge) => !all.edgesTaken.has(edge))).toEqual([]);
  });

  it("take no transition that is not an edge", () => {
    expect([...all.edgesTaken].filter((taken) => !edges.includes(taken))).toEqual([]);
  });
});

describe("endings", () => {
  it("can each be reached", () => {
    expect(new Set(all.endings.keys())).toEqual(
      new Set<Ending>(["gathering", "burntGuitar", "stranded", "coldNight", "goose", "quiet"]),
    );
  });

  it("give the gathering to one order alone", () => {
    expect(all.endings.get("gathering")).toBe(1);
  });

  it("count a goose on the bridge as company, so a chase by a burning fire ends with just the goose unless the friend comes", () => {
    for (const { order, end } of all.gooseChases) {
      const company: Ending = guards.friendHere.test(end) ? "quiet" : "goose";
      const expected: Ending = guards.fireBurning.test(end) ? company : "coldNight";
      expect(endingOf(end), order.join(" ")).toBe(expected);
    }
  });

  it("split every order between them in fixed numbers", () => {
    expect(Object.fromEntries(all.endings)).toEqual({
      gathering: 1,
      burntGuitar: 5358,
      stranded: 17754,
      coldNight: 12168,
      goose: 254,
      quiet: 4785,
    });
    expect(all.gooseChases).toHaveLength(24);
  });
});
