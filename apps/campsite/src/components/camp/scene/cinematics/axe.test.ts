import { describe, expect, it } from "vitest";

import { apply, type Item, play, press } from "../../engine/rules";
import type { Look } from "../cast";
import { sizeOf } from "../grids";
import { HOMES, SEATS, SPOTS } from "../layout";
import { type Clip, type Compiled, looseEnds, stagingAt } from "./evaluate";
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
const firstMoveOf = (compiled: Compiled) =>
  compiled.clips.find((clip) => "actor" in clip.step && clip.step.actor === "jordan")!.start;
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

const FOREST_FOOT = sizeOf("forestEdgePath").height;

describe("the axe, pressed before there is a tent", () => {
  const compiled = axeOf(["axe"]);

  it("falls in from above its spot and comes to rest there before the picture swaps", () => {
    const falling = stagingAt(compiled, 0).props[0];
    expect(falling).toMatchObject({ sprite: "axeLying", at: { x: SPOTS.axe.x } });
    expect(falling.at.y).toBeLessThan(SPOTS.axe.y);
    const landed = stagingAt(compiled, swapOf(compiled) - 1);
    expect(landed.props).toMatchObject([{ sprite: "axeLying", at: SPOTS.axe, lift: 0 }]);
    expect(landed.swapped).toBe(false);
  });

  it("leaves nothing out of place", () => {
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe("fetching the first log", () => {
  const compiled = axeOf(["tent", "axe"]);
  const noticed = firstMoveOf(compiled);

  it("has the axe on the ground before he reacts", () => {
    expect(stagingAt(compiled, 0).props[0].at.y).toBeLessThan(SPOTS.axe.y);
    expect(jordanAt(compiled, noticed - 1)).toMatchObject({ at: HOMES.jordan, facing: "right" });
    expect(propAt(compiled, "axeOnTheGround", noticed - 1)).toMatchObject({
      sprite: "axeLying",
      at: SPOTS.axe,
      lift: 0,
    });
  });

  it("turns to it with a mark over his head before he walks", () => {
    const walking = walksOf(compiled)[0].start;
    expect(walking).toBeGreaterThan(noticed);
    expect(jordanAt(compiled, noticed + 100)).toMatchObject({
      at: HOMES.jordan,
      facing: "left",
      emote: "emoteExclaim",
    });
  });

  it("bends for it, and carries it on his shoulder from there", () => {
    const lifting = compiled.clips.find((clip) => clip.step.do === "carry")!.start;
    expect(frameOf(jordanAt(compiled, lifting - 300)?.look)).toBe("pickUpA");
    expect(propAt(compiled, "axeOnTheGround", lifting - 300)?.at).toEqual(SPOTS.axe);
    const carrying = stagingAt(compiled, lifting + 600);
    expect(frameOf(carrying.actors[0].look)).toMatch(/^carryAxe/);
    expect(carrying.props).toEqual([]);
    expect(carrying.hidden.has("axe")).toBe(true);
  });

  it("swings in sight of the forest, and the word comes up three times in three places", () => {
    const clunks = clunksOf(compiled);
    expect(clunks).toHaveLength(3);
    expect(new Set(clunks.map(({ at }) => `${at?.x},${at?.y}`)).size).toBe(3);
    for (const clunk of clunks) {
      expect(clunk.ms).toBeGreaterThanOrEqual(400);
      const swinging = jordanAt(compiled, clunk.from + 1);
      expect(frameOf(swinging?.look)).toBe("axeB");
      expect(swinging?.at.y).toBeGreaterThan(FOREST_FOOT);
    }
  });

  it("comes back with the log on his shoulder, and the pile grows once it is set down", () => {
    const swapping = swapOf(compiled);
    expect(frameOf(jordanAt(compiled, swapping - 2000)?.look)).toMatch(/^carryLog/);
    expect(frameOf(jordanAt(compiled, swapping - 1)?.look)).toBe("setDownB");
    expect(stagingAt(compiled, swapping - 1).swapped).toBe(false);
    expect(stagingAt(compiled, swapping).swapped).toBe(true);
  });

  it("leans the axe on the pile after the log is down", () => {
    const leaning = compiled.clips.find((clip) => clip.step.do === "show")!.start;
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

describe("fetching a later small log", () => {
  const second = axeOf(["tent", "axe", "berries"]);
  const fifth = axeOf(["tent", "axe", "berries", "lights", "moka", "shovel"]);

  it("carries it on his shoulder and never strolls", () => {
    for (const compiled of [second, fifth]) {
      expect(walksOf(compiled).map((clip) => clip.step.pace)).not.toContain("stroll");
      expect(frameOf(jordanAt(compiled, swapOf(compiled) - 1500)?.look)).toMatch(/^carryLog/);
      expect(clunksOf(compiled)).toEqual([]);
    }
  });

  it("is shorter than half the first trip", () => {
    const first = axeOf(["tent", "axe"]);
    expect(second.duration).toBeLessThan(first.duration / 2);
    expect(fifth.duration).toBeLessThan(first.duration / 2);
  });

  it("rolls the log onto the column of the pile that takes it", () => {
    const landing = (compiled: Compiled) =>
      propAt(compiled, "rolled", swapOf(compiled) - 1)?.at.x ?? 0;
    expect(landing(second)).toBeLessThan(SPOTS.pile.x + sizeOf("log").width / 2);
    expect(landing(fifth)).toBeGreaterThan(SPOTS.pile.x + sizeOf("log").width / 2);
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

  it("takes the axe from the pile and chops three times", () => {
    const chopping = clunksOf(compiled);
    expect(chopping).toHaveLength(3);
    const out = stagingAt(compiled, chopping[0].from - 800);
    expect(frameOf(out.actors.find((actor) => actor.id === "jordan")?.look)).toMatch(/^carryAxe/);
    expect(out.hidden.has("axe")).toBe(true);
  });

  it("strolls only while the big log is on his shoulder, with sweat on his brow", () => {
    const strolls = walksOf(compiled).filter((clip) => clip.step.pace === "stroll");
    expect(strolls.length).toBeGreaterThan(0);
    for (const stroll of strolls) {
      const midway = jordanAt(compiled, (stroll.start + stroll.end) / 2);
      expect(frameOf(midway?.look)).toMatch(/^carryBig/);
    }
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

  it("leans the axe back on the pile and ends where he rests", () => {
    const leaning = compiled.clips.find((clip) => clip.step.do === "show")!.start;
    expect(leaning).toBeGreaterThan(swapping);
    expect(stagingAt(compiled, leaning).hidden.has("axe")).toBe(false);
    expect(looseEnds(compiled)).toEqual([]);
    expect(jordanAt(compiled, compiled.duration)).toMatchObject({ at: home, seated });
  });
});

describe("the axe with no way across the water", () => {
  const compiled = axeOf(["tent", "shovel", "berries", "lights", "axe"]);

  it("has the axe on the ground before he reacts, and never chops", () => {
    const noticed = firstMoveOf(compiled);
    expect(propAt(compiled, "axeOnTheGround", noticed - 1)).toMatchObject({ at: SPOTS.axe });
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

  it("lays the axe back where it fell and goes home", () => {
    const laying = compiled.clips.find((clip) => clip.step.do === "show")!.start;
    expect(propAt(compiled, "axeGoingDown", laying - 1)).toMatchObject({
      sprite: "axeLying",
      at: SPOTS.axe,
    });
    expect(looseEnds(compiled)).toEqual([]);
    expect(jordanAt(compiled, compiled.duration)?.at).toEqual(HOMES.jordan);
  });
});
