import { describe, expect, it } from "vitest";

import { apply, type Item, play } from "../../engine/rules";
import { type Compiled, looseEnds, stagingAt } from "./evaluate";
import { cinematicFor } from "./index";

/** The cinematic for one item's transition on the last press of `order`. */
function beat(order: readonly Item[], item: Item): Compiled {
  const turnStart = play(order.slice(0, -1));
  let before = turnStart;
  for (const transition of play(order).lastTurn) {
    const after = apply(before, transition);
    if (transition.item === item) return cinematicFor(transition, { before, after, turnStart });
    before = after;
  }
  throw new Error(`${item} does not change on the last press of ${order.join()}`);
}

const clipOf = (compiled: Compiled, find: string, nth = 0) =>
  compiled.clips.filter((clip) => clip.step.do === find)[nth];
const swapOf = (compiled: Compiled) => clipOf(compiled, "swap").start;
const actor = (compiled: Compiled, id: string, time: number) =>
  stagingAt(compiled, time).actors.find((pose) => pose.id === id);

describe("lighting the fire", () => {
  const lit = beat(["tent", "axe", "matches"], "matches");

  it("catches while he is crouched beside it, and only then does the cat come", () => {
    const caught = swapOf(lit);
    expect(actor(lit, "jordan", caught - 1)?.look).toMatchObject({
      frame: expect.stringMatching(/^crouch/),
    });
    expect(actor(lit, "cat", caught)).toBeUndefined();
    expect(actor(lit, "cat", lit.duration)?.at).toEqual({ x: 96, y: 160 });
  });

  it("keeps the seats out of the picture until they have rolled in", () => {
    const caught = swapOf(lit);
    expect(stagingAt(lit, caught).hidden.has("seat0")).toBe(true);
    expect(stagingAt(lit, lit.duration).hidden.has("seat0")).toBe(false);
  });

  it("rings the fire with stones first when the shovel is in use", () => {
    const ringed = beat(["tent", "axe", "shovel", "matches"], "matches");
    const before = stagingAt(ringed, swapOf(ringed) - 1);
    expect(before.shown.has("firePit")).toBe(true);
    expect(ringed.duration).toBeGreaterThan(lit.duration);
  });

  it("has the guitar back in his hands by the end when the guitar lit it", () => {
    const withGuitar = beat(["tent", "guitar", "matches"], "matches");
    const kindling = stagingAt(withGuitar, swapOf(withGuitar)).props.map((prop) => prop.id);
    expect(kindling).toContain("kindling");
    expect(looseEnds(withGuitar)).toEqual([]);
  });
});

describe("fetching another log", () => {
  const best: Item[] = ["tent", "axe", "matches", "shovel", "berries"];
  const another = beat(best.slice(0, 3), "axe");
  const big = beat(best, "axe");

  it("grows the pile once he is back beside it", () => {
    expect(actor(another, "jordan", swapOf(another))?.at.x).toBeLessThan(64);
    expect(another.duration).toBeLessThan(6500);
  });

  it("makes more of the big log", () => {
    const carried = stagingAt(big, swapOf(big) - 1500).props.map((prop) => prop.sprite);
    expect(carried).toEqual(["sittingLogLeft"]);
    expect(big.duration).toBeGreaterThan(another.duration);
  });
});

describe("the stream", () => {
  const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights"];
  const stream = beat(order, "shovel");

  it("runs before there is a bridge, which he lays from the bank", () => {
    const flowing = stagingAt(stream, swapOf(stream));
    expect(flowing.hidden.has("bridge")).toBe(true);
    const laid = clipOf(stream, "show");
    expect(laid.step).toMatchObject({ id: "bridge" });
    expect(actor(stream, "jordan", laid.start)?.at.y).toBeLessThan(80);
    expect(stagingAt(stream, laid.start - 1).props.map((prop) => prop.sprite)).toEqual([
      "bridgeStreamLayC",
    ]);
  });
});

describe("the goose and the cat", () => {
  const fed: Item[] = ["tent", "axe", "matches", "shovel", "berries", "moka", "lights", "guitar"];
  const chased: Item[] = ["tent", "axe", "shovel", "berries", "matches", "lights", "moka"];

  it("brings the fish to the cat, which eats it", () => {
    const byFire = beat(fed, "berries");
    const eating = compiledAnimation(byFire, "eat");
    expect(stagingAt(byFire, eating.start).props.map((prop) => prop.sprite)).toEqual([
      "fishGround",
    ]);
    expect(stagingAt(byFire, eating.end).props).toEqual([]);
  });

  it("sees the goose off the stage, with the cat back where it rests", () => {
    const off = beat(chased, "berries");
    expect(actor(off, "goose", off.duration)).toBeUndefined();
    expect(actor(off, "cat", off.duration)?.at).toEqual({ x: 96, y: 160 });
  });
});

function compiledAnimation(compiled: Compiled, animation: string) {
  const clip = compiled.clips.find(
    ({ step }) => step.do === "animate" && step.animation === animation,
  );
  if (!clip) throw new Error(`no ${animation}`);
  return clip;
}
