import { describe, expect, it } from "vitest";

import { apply, type Item, play, press } from "../../engine/rules";
import type { Look } from "../cast";
import { sizeOf } from "../grids";
import { HOMES, PILE_SLOTS, SEATS, SKY, SPOTS } from "../layout";
import { type Clip, type Compiled, looseEnds, stagingAt } from "./evaluate";
import { GUITAR_SET_ASIDE } from "./guitarAside";
import { cinematicFor } from "./index";

/** The axe's cinematic in the last turn of `order`. */
function axeOf(order: Item[]): Compiled {
  const turnStart = play(order.slice(0, -1));
  let before = turnStart;
  for (const transition of press(turnStart, order[order.length - 1]).lastTurn) {
    const after = apply(before, transition);
    if (transition.item === "axe") return cinematicFor(transition, { before, after, turnStart });
    before = after;
  }
  throw new Error("no axe transition in that turn");
}

const frameOf = (look: Look | undefined) => (look && "frame" in look ? look.frame : look?.grid);
const jordanAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).actors.find((actor) => actor.id === "jordan");
const propAt = (compiled: Compiled, id: string, time: number) =>
  stagingAt(compiled, time).props.find((prop) => prop.id === id);
const swapOf = (compiled: Compiled) =>
  compiled.clips.find((clip) => clip.step.do === "swap")!.start;
const shownAt = (compiled: Compiled, id: string) =>
  compiled.clips.find(({ step }) => step.do === "show" && step.id === id)!.start;
const animationOf = (compiled: Compiled, name: string) =>
  compiled.clips.find(({ step }) => step.do === "animate" && step.animation === name);
const shoulderedAt = (compiled: Compiled) =>
  compiled.clips.find(
    ({ step }) => step.do === "carry" && step.prop === "axeInHand" && step.frames === "carryAxe",
  )!.start;
const walksOf = (compiled: Compiled) =>
  compiled.clips.filter((clip): clip is Clip & { step: { do: "walk" } } => clip.step.do === "walk");

/** Each time the word comes up: where, and for how long. */
function clunksOf(compiled: Compiled) {
  const gone = compiled.clips.filter(({ step }) => step.do === "remove" && step.prop === "clunk");
  return gone.map((removal, index) => {
    const since = index === 0 ? 0 : gone[index - 1].start;
    const shown = compiled.clips.find(
      ({ step, start }) => step.do === "spawn" && step.prop === "clunk" && start >= since,
    )!;
    return { at: shown.to, from: shown.start, ms: removal.start - shown.start };
  });
}

const FOREST_FOOT = SKY + sizeOf("forestEdgePath").height;

describe("the axe, pressed before there is a tent", () => {
  const compiled = axeOf(["axe"]);

  it("walks in from the left with the pack on his back", () => {
    expect(jordanAt(compiled, 0)?.at.x).toBeLessThan(0);
    expect(frameOf(jordanAt(compiled, 300)?.look)).toMatch(/^walkPack/);
    expect(stagingAt(compiled, 300).shown.has("backpack")).toBe(false);
  });

  it("rummages in the open pack and lifts the axe out of it", () => {
    const rummaging = animationOf(compiled, "rummage")!;
    const midway = stagingAt(compiled, (rummaging.start + rummaging.end) / 2);
    expect(frameOf(midway.actors[0].look)).toMatch(/^rummage/);
    expect(midway.props).toMatchObject([{ sprite: "backpackOpen", at: SPOTS.backpack }]);
    const lifting = animationOf(compiled, "liftOut")!;
    expect(propAt(compiled, "axeInHand", lifting.end - 1)).toMatchObject({ sprite: "axe" });
  });

  it("lays it down where the picture has it", () => {
    const laid = shownAt(compiled, "axe");
    expect(propAt(compiled, "axeGoingDown", laid - 1)).toMatchObject({
      sprite: "axeLying",
      at: SPOTS.axe,
    });
  });

  it("leaves nothing out of place", () => {
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe("fetching the first log", () => {
  const compiled = axeOf(["tent", "axe"]);

  it("lifts the axe out of the pack, and carries it on his shoulder from there", () => {
    const shouldered = shoulderedAt(compiled);
    expect(animationOf(compiled, "liftOut")!.end).toBeLessThanOrEqual(shouldered);
    const carrying = stagingAt(compiled, shouldered + 600);
    expect(frameOf(carrying.actors[0].look)).toMatch(/^carryAxe/);
    expect(carrying.props).toEqual([]);
    expect(carrying.hidden.has("axe")).toBe(true);
  });

  it("is out of sight in the forest while the word comes up three times in three places", () => {
    const clunks = clunksOf(compiled);
    expect(clunks).toHaveLength(3);
    expect(new Set(clunks.map(({ at }) => `${at?.x},${at?.y}`)).size).toBe(3);
    for (const clunk of clunks) {
      expect(clunk.ms).toBeGreaterThanOrEqual(300);
      expect(clunk.at?.y).toBeLessThan(FOREST_FOOT);
      const inside = jordanAt(compiled, clunk.from + 1);
      expect(inside?.acting).toBe(false);
      expect(inside?.at.y).toBeLessThan(FOREST_FOOT);
    }
  });

  it("goes in with the axe on his shoulder and comes out with only the log", () => {
    const [first] = clunksOf(compiled);
    const swapping = swapOf(compiled);
    expect(frameOf(jordanAt(compiled, first.from - 300)?.look)).toMatch(/^carryAxe/);
    for (const time of [swapping - 2000, swapping - 1000, swapping - 1]) {
      expect(stagingAt(compiled, time).props).toEqual([]);
    }
    expect(frameOf(jordanAt(compiled, swapping - 1500)?.look)).toMatch(/^carryLog/);
  });

  it("bends to the pile, and the log is the pile's as his hands come down", () => {
    const swapping = swapOf(compiled);
    const bending = jordanAt(compiled, swapping - 1);
    expect(frameOf(bending?.look)).toBe("setDownB");
    expect(bending?.facing).toBe("left");
    expect(bending!.at.x - PILE_SLOTS[0].x).toBeGreaterThan(0);
    expect(bending!.at.x - PILE_SLOTS[0].x).toBeLessThan(16);
    expect(stagingAt(compiled, swapping - 1).swapped).toBe(false);
    expect(stagingAt(compiled, swapping).swapped).toBe(true);
    expect(stagingAt(compiled, swapping).props).toEqual([]);
  });

  it("leans the axe on the pile after the log is down", () => {
    const leaning = shownAt(compiled, "axe");
    expect(leaning).toBeGreaterThan(swapOf(compiled));
    expect(stagingAt(compiled, leaning - 1).hidden.has("axe")).toBe(true);
    expect(propAt(compiled, "axeGoingDown", leaning - 1)).toMatchObject({
      sprite: "axeLeaning",
      at: SPOTS.axeLeaning,
    });
    expect(frameOf(jordanAt(compiled, leaning - 1)?.look)).toBe("pickUpA");
    expect(stagingAt(compiled, leaning).props).toEqual([]);
    expect(stagingAt(compiled, leaning).hidden.has("axe")).toBe(false);
  });

  it("ends with him at home", () => {
    expect(looseEnds(compiled)).toEqual([]);
    expect(jordanAt(compiled, compiled.duration)?.at).toEqual(HOMES.jordan);
  });
});

describe("fetching the first log with the axe already on the ground", () => {
  const compiled = axeOf(["axe", "tent", "berries"]);

  it("picks it up from where it lies and never goes to the pack", () => {
    expect(animationOf(compiled, "rummage")).toBeUndefined();
    const shouldered = shoulderedAt(compiled);
    expect(propAt(compiled, "axeOnTheGround", shouldered - 300)?.at.x).toBe(SPOTS.axe.x);
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe("fetching a later small log", () => {
  const second = axeOf(["tent", "axe", "berries"]);
  const seventh = axeOf(["tent", "axe", "matches", "shovel", "berries", "lights", "moka"]);

  it("carries it in his arms, never strolls, and the word comes up twice while he is hidden", () => {
    for (const compiled of [second, seventh]) {
      expect(walksOf(compiled).map((clip) => clip.step.pace)).not.toContain("stroll");
      expect(frameOf(jordanAt(compiled, swapOf(compiled) - 1500)?.look)).toMatch(/^carryLog/);
      const clunks = clunksOf(compiled);
      expect(clunks).toHaveLength(2);
      for (const clunk of clunks) {
        expect(jordanAt(compiled, clunk.from + 1)?.at.y).toBeLessThan(FOREST_FOOT);
      }
    }
  });

  it("takes the axe from the pile to go in, and leans it back before he goes home", () => {
    for (const compiled of [second, seventh]) {
      const [first] = clunksOf(compiled);
      expect(stagingAt(compiled, first.from).hidden.has("axe")).toBe(true);
      expect(frameOf(jordanAt(compiled, first.from - 300)?.look)).toMatch(/^carryAxe/);
      const leaning = shownAt(compiled, "axe");
      expect(leaning).toBeGreaterThan(swapOf(compiled));
      expect(leaning).toBeLessThan(walksOf(compiled).at(-1)!.start);
    }
  });

  it("draws nothing over the log in his arms", () => {
    for (const compiled of [second, seventh]) {
      const lifting = compiled.clips.find(
        ({ step }) => step.do === "carry" && step.prop === "newLog",
      )!.start;
      for (let time = lifting; time < swapOf(compiled); time += 200) {
        expect(stagingAt(compiled, time).props).toEqual([]);
      }
    }
  });

  it("is brisk", () => {
    expect(second.duration).toBeLessThan(7200);
    expect(seventh.duration).toBeLessThan(7200);
  });

  it("has no log on the ground at any time: the pile takes it from his hands", () => {
    for (const compiled of [second, seventh]) {
      const loose = compiled.clips.filter(
        ({ step }) => step.do === "spawn" && step.sprite === "log",
      );
      expect(loose).toEqual([]);
      expect(stagingAt(compiled, swapOf(compiled)).props).toEqual([]);
    }
  });
});

describe.each([
  {
    name: "by a burning fire",
    order: ["tent", "axe", "matches", "berries", "lights"] as Item[],
    lands: SPOTS.logLeft,
    home: SEATS.left[0],
    seated: true,
  },
  {
    name: "with no fire",
    order: ["tent", "axe", "shovel", "berries", "lights"] as Item[],
    lands: SPOTS.bigLog,
    home: HOMES.jordan,
    seated: false,
  },
])("fetching the big log $name", ({ order, lands, home, seated }) => {
  const compiled = axeOf(order);
  const swapping = swapOf(compiled);

  it("takes the axe with him, and the word comes up three times while he is hidden", () => {
    const clunks = clunksOf(compiled);
    expect(clunks).toHaveLength(3);
    for (const clunk of clunks) {
      const inside = stagingAt(compiled, clunk.from + 1);
      expect(inside.actors.find((actor) => actor.id === "jordan")?.at.y).toBeLessThan(FOREST_FOOT);
      expect(inside.hidden.has("axe")).toBe(true);
    }
    expect(shownAt(compiled, "axe")).toBeGreaterThan(swapping);
  });

  it("is over in under eleven seconds", () => {
    expect(compiled.duration).toBeLessThan(11_000);
  });

  it("carries the big log on his shoulder with sweat on his brow", () => {
    const sweating = compiled.clips.find(
      ({ step }) => step.do === "emote" && step.emote === "emoteSweat",
    )!;
    expect(frameOf(jordanAt(compiled, sweating.start + 1)?.look)).toMatch(/^carryBig/);
  });

  it("sets it down where the picture has it, and the prop goes as the picture swaps", () => {
    expect(propAt(compiled, "bigLogGoingDown", swapping - 1)).toMatchObject({
      sprite: "sittingLogLeft",
      at: lands,
      lift: 0,
    });
    expect(propAt(compiled, "bigLogGoingDown", swapping)).toBeUndefined();
  });

  it("draws nothing over him while the log is on his shoulder", () => {
    const lifting = compiled.clips.find(
      ({ step }) => step.do === "carry" && step.prop === "carriedBigLog",
    )!.start;
    for (let time = lifting; time < swapping - 700; time += 250) {
      expect(stagingAt(compiled, time).props).toEqual([]);
    }
  });

  it("ends where he rests", () => {
    expect(looseEnds(compiled)).toEqual([]);
    expect(jordanAt(compiled, compiled.duration)).toMatchObject({ at: home, seated });
  });
});

describe("fetching a log while he holds the guitar", () => {
  const compiled = axeOf(["guitar", "tent", "axe", "berries"]);
  const guitarAt = (time: number) => propAt(compiled, GUITAR_SET_ASIDE, time);

  it("has the guitar standing by the fire from before he leaves until he is back", () => {
    const leaving = walksOf(compiled)[0].start;
    const returning = walksOf(compiled).at(-1)!.start;
    expect(guitarAt(leaving)).toMatchObject({ sprite: "guitar" });
    expect(guitarAt(swapOf(compiled))).toEqual(guitarAt(leaving));
    expect(guitarAt(returning)).toBeUndefined();
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe("the axe with no way across the water", () => {
  const compiled = axeOf(["tent", "shovel", "berries", "lights", "axe"]);

  it("lifts the axe out of the pack, and never chops", () => {
    expect(animationOf(compiled, "rummage")).toBeDefined();
    expect(clunksOf(compiled)).toEqual([]);
  });

  it("stops short of the water with the axe on his shoulder", () => {
    const puzzled = compiled.clips.find(
      ({ step }) => step.do === "emote" && step.emote === "emoteQuestion",
    )!;
    const stopped = jordanAt(compiled, puzzled.start);
    expect(frameOf(stopped?.look)).toMatch(/^carryAxe/);
    expect(stopped?.at.y).toBeGreaterThan(FOREST_FOOT + 20);
  });

  it("lays the axe on the ground where the picture has it and goes home", () => {
    const laying = shownAt(compiled, "axe");
    expect(propAt(compiled, "axeGoingDown", laying - 1)).toMatchObject({
      sprite: "axeLying",
      at: SPOTS.axe,
    });
    expect(looseEnds(compiled)).toEqual([]);
    expect(jordanAt(compiled, compiled.duration)?.at).toEqual(HOMES.jordan);
  });
});
