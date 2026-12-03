import { describe, expect, it } from "vitest";

import { apply, type Item, play } from "../../engine/rules";
import { HOMES, SEATS, SKY, SPOTS } from "../layout";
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
    expect(actor(lit, "cat", lit.duration)?.at).toEqual({ x: 96, y: SKY + 160 });
  });

  it("leaves him on his feet by a fire lit before he has a big log to sit on", () => {
    expect(actor(lit, "jordan", lit.duration)).toMatchObject({ at: HOMES.jordan, seated: false });
  });

  it("sits him down on the big log that lay by the pile", () => {
    const late = beat(["tent", "axe", "berries", "moka", "lights", "matches"], "matches");
    expect(actor(late, "jordan", late.duration)).toMatchObject({ at: SEATS.left[0], seated: true });
    expect(looseEnds(late)).toEqual([]);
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
    expect(kindling).toContain("guitarSetAside");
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

  it("makes more of the big log, carried with the frames drawn for one", () => {
    const carries = big.clips.map((clip) => clip.step).filter((step) => step.do === "carry");
    expect(carries.find((step) => step.prop === "carriedBigLog")).toMatchObject({
      sprite: "sittingLogLeft",
      inFrame: true,
      frames: "carryBig",
    });
    expect(big.duration).toBeGreaterThan(another.duration);
  });

  it("sits him on the big log when he brings it to a burning fire", () => {
    expect(actor(big, "jordan", 0)).toMatchObject({ at: HOMES.jordan, seated: false });
    expect(actor(big, "jordan", big.duration)).toMatchObject({ at: SEATS.left[0], seated: true });
  });
});

describe("the stream", () => {
  const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights"];
  const stream = beat(order, "shovel");

  it("takes the log he was sitting on, which stays in sight until he lifts it", () => {
    const lifted = clipOf(stream, "carry");
    const waiting = stagingAt(stream, swapOf(stream)).props.find((prop) => prop.id === "spare");
    expect(waiting).toMatchObject({ sprite: "sittingLogLeft", at: SPOTS.logLeft });
    expect(stagingAt(stream, lifted.start).props.some((prop) => prop.id === "spare")).toBe(false);
    expect(lifted.step).toMatchObject({ frames: "carryBig" });
    expect(actor(stream, "jordan", stream.duration)).toMatchObject({
      at: HOMES.jordan,
      seated: false,
    });
  });

  it("takes the log from by the wood pile when no fire burns", () => {
    const cold = beat(["tent", "axe", "berries", "moka", "shovel", "lights", "guitar"], "shovel");
    const waiting = stagingAt(cold, swapOf(cold)).props.find((prop) => prop.id === "spare");
    expect(waiting?.at).toEqual(SPOTS.bigLog);
    expect(looseEnds(cold)).toEqual([]);
  });

  it("sits him down again on the replacement once the river is wide", () => {
    const wide = beat([...order, "moka"], "shovel");
    expect(actor(wide, "jordan", 0)?.seated).toBe(false);
    expect(actor(wide, "jordan", wide.duration)).toMatchObject({
      at: SEATS.left[0],
      seated: true,
    });
  });

  it("runs before there is a bridge, which he lays from the bank", () => {
    const flowing = stagingAt(stream, swapOf(stream));
    expect(flowing.hidden.has("bridge")).toBe(true);
    const laid = clipOf(stream, "show");
    expect(laid.step).toMatchObject({ id: "bridge" });
    expect(actor(stream, "jordan", laid.start)?.at.y).toBeLessThan(SKY + 80);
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
    expect(actor(off, "cat", off.duration)?.at).toEqual({ x: 96, y: SKY + 160 });
  });
});

function compiledAnimation(compiled: Compiled, animation: string) {
  const clip = compiled.clips.find(
    ({ step }) => step.do === "animate" && step.animation === animation,
  );
  if (!clip) throw new Error(`no ${animation}`);
  return clip;
}
