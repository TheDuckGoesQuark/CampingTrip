import { describe, expect, it } from "vitest";

import { apply, type Item, play } from "../../engine/rules";
import { turnOf } from "../turn";
import { claimsOf, type Compiled, stagingAt } from "./evaluate";
import { cinematicFor } from "./index";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights"];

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

describe("the goose arriving", () => {
  const standing = beat(BEST, "berries");
  const seated = beat(["tent", "axe", "matches", "shovel", "lights", "berries", "moka"], "berries");
  const jordan = (compiled: Compiled, time: number) =>
    stagingAt(compiled, time).actors.find((pose) => pose.id === "jordan");

  it("claims the player, seated or standing", () => {
    for (const compiled of [seated, standing]) {
      expect(compiled.after.items.berries).toBe("goose");
      expect(claimsOf(compiled).movers.has("jordan")).toBe(true);
    }
    expect(jordan(seated, 0)?.seated).toBe(true);
    expect(jordan(standing, 0)?.seated).toBe(false);
  });

  it("has him step towards the goose and back home", () => {
    for (const compiled of [seated, standing]) {
      const [towards, back] = compiled.clips.filter(
        ({ step }) => step.do === "walk" && step.actor === "jordan",
      );
      const home = jordan(compiled, 0)?.at;
      expect(towards.to?.x).toBeGreaterThan(home?.x ?? Infinity);
      expect(jordan(compiled, towards.end)?.facing).toBe("right");
      expect(back.to).toEqual(home);
    }
  });

  it("startles him only once the goose is in sight", () => {
    const startled = seated.clips.find(
      ({ step }) => step.do === "animate" && step.animation === "startled",
    )!;
    const goose = stagingAt(seated, startled.start).actors.find((pose) => pose.id === "goose");
    expect(goose?.at.x).toBeLessThan(192);
  });

  it("waits for his log trip and his bridge on the turn the friend arrives", () => {
    const { beats } = turnOf(play(BEST));
    const of = (item: Item) => beats.find((candidate) => candidate.transition.item === item)!;
    expect(of("berries").startsAt).toBeGreaterThanOrEqual(of("axe").endsAt);
    expect(of("berries").startsAt).toBeGreaterThanOrEqual(of("shovel").endsAt);
  });

  it("stays short", () => {
    expect(seated.duration).toBeLessThan(3500);
  });
});

describe("setting the berries out", () => {
  const out = beat(["tent", "berries"], "berries");

  it("bends to put them down as the picture gains them", () => {
    const swapping = out.clips.find(({ step }) => step.do === "swap")!;
    const before = stagingAt(out, swapping.start - 1);
    expect(before.actors[0].look).toMatchObject({ frame: "pickUpA" });
    expect(before.props.map((prop) => prop.id)).toEqual(["punnet"]);
    expect(stagingAt(out, swapping.start).props).toEqual([]);
  });
});
