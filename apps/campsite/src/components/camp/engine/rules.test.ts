import { describe, expect, it } from "vitest";

import { endingOf, isBest, ITEMS, MAX_LEVEL, play, type Ending, type Item } from "./rules";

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

describe("the best order", () => {
  it("takes every item to its top level", () => {
    const camp = play(BEST);
    for (const item of ITEMS) {
      expect(camp.items[item], item).toEqual({ level: MAX_LEVEL[item] });
    }
    expect(endingOf(camp)).toBe("gathering");
  });

  it("is the only one", () => {
    const best = [...orders(ITEMS)].filter((order) => isBest(play(order)));
    expect(best).toEqual([BEST]);
  });

  it("brings out the cat, the goose, the friend and the crowd", () => {
    expect(play(BEST)).toMatchObject({ cat: true, goose: true, friend: true, crowd: true });
  });
});

describe("a press", () => {
  it("does nothing the second time", () => {
    expect(play(["tent", "axe", "axe"])).toEqual(play(["tent", "axe"]));
  });

  it("waits for the tent, and starts the turn after it goes up", () => {
    const waiting = play(["axe"]);
    expect(waiting.items.axe.level).toBe(0);
    expect(play(["axe", "tent"]).wood).toBe(0);
    expect(play(["axe", "tent", "shovel"]).wood).toBe(1);
  });
});

describe("mishaps", () => {
  it("spends the matches when there is no wood", () => {
    const camp = play(["tent", "matches", "axe"]);
    expect(camp.items.matches).toEqual({ level: 1, fate: "spent" });
    expect(camp.night).toBe(false);
  });

  it("burns the guitar when it is the only fuel", () => {
    const camp = play(["tent", "guitar", "matches"]);
    expect(camp.items.guitar.fate).toBe("burnt");
    expect(camp.items.matches).toEqual({ level: 1 });
  });

  it("cuts the forest off when the stream arrives before a big log", () => {
    const stranded = play(["tent", "shovel", "axe", "matches"]);
    expect(stranded).toMatchObject({ forestCutOff: true, bridge: false });
    expect(play([...stranded.placed, "berries", "moka"]).wood).toBe(stranded.wood);
  });

  it("bridges the stream with a big log", () => {
    const camp = play(["tent", "axe", "matches", "shovel", "berries", "lights"]);
    expect(camp).toMatchObject({ forestCutOff: false, bridge: true });
  });

  it("shrivels berries left out with no pond", () => {
    const camp = play(["tent", "berries", "shovel", "axe"]);
    expect(camp.items.berries).toEqual({ level: 1, fate: "shrivelled" });
    expect(camp.goose).toBe(false);
  });

  it("leaves the lights on the ground by day, and nobody comes to help string them", () => {
    expect(play(["tent", "lights"]).items.lights.fate).toBe("dormant");
    const camp = play(["tent", "lights", "axe", "matches", "shovel", "berries"]);
    expect(camp.items.lights).toEqual({ level: 2, fate: "alone" });
    expect(camp.friend).toBe(false);
  });

  it("burns the lights beside a large fire with no water", () => {
    const camp = play(["tent", "axe", "matches", "berries", "moka", "lights"]);
    expect(camp.items.lights.fate).toBe("burnt");
  });

  it("scorches the moka pot on a fire with no water", () => {
    expect(play(["tent", "axe", "matches", "moka"]).items.moka.fate).toBe("scorched");
  });

  it("lets the coffee go cold when the guitar comes a turn late", () => {
    const camp = play(["tent", "axe", "matches", "shovel", "berries", "moka", "lights", "guitar"]);
    expect(camp.items.moka).toEqual({ level: 2, fate: "cold" });
    expect(camp.crowd).toBe(false);
  });

  it("plays a sad song to an empty camp", () => {
    expect(play(["tent", "guitar"]).items.guitar).toEqual({ level: 1, fate: "sad" });
  });
});

describe("endings", () => {
  it("can each be reached", () => {
    const reached = new Set<Ending>();
    for (const order of orders(ITEMS)) reached.add(endingOf(play(order)));
    expect(reached).toEqual(
      new Set<Ending>(["gathering", "burntGuitar", "stranded", "coldNight", "goose", "quiet"]),
    );
  });
});
