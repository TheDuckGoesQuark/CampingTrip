import { describe, expect, it } from "vitest";

import { apply, type Camp, emptyCamp, type Item, ITEMS, play, press } from "../../engine/rules";
import { castOf } from "../cast";
import { HOMES, SCENE, SEATS, SPOTS } from "../layout";
import { claimsOf, type Compiled, looseEnds, stagingAt } from "./evaluate";
import { cinematicFor } from "./index";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights"];

/** Every camp a game can have as the friend walks in. */
function arrivals(): Camp[] {
  const found = new Map<string, Camp>();
  const visit = (camp: Camp) => {
    for (const item of ITEMS) {
      if (camp.placed.includes(item)) continue;
      const next = press(camp, item);
      let before = camp;
      for (const transition of next.lastTurn) {
        if (transition.item === "lights" && transition.to === "held") {
          found.set(JSON.stringify(before.items), before);
        }
        before = apply(before, transition);
      }
      visit(next);
    }
  };
  visit(emptyCamp);
  return [...found.values()];
}

const arrival = (before: Camp): Compiled =>
  cinematicFor(
    { item: "lights", from: before.items.lights, to: "held" },
    {
      before,
      after: apply(before, { item: "lights", from: "unplaced", to: "held" }),
      turnStart: before,
    },
  );

describe("the friend arriving", () => {
  const compiled = arrival(play(BEST.slice(0, -1)));
  const at = (time: number) => stagingAt(compiled, time);
  const pose = (id: string, time: number) => at(time).actors.find((actor) => actor.id === id);
  const clip = (matches: (step: Compiled["clips"][number]["step"]) => boolean) => {
    const found = compiled.clips.find(({ step }) => matches(step));
    if (!found) throw new Error("no such clip");
    return found;
  };
  const down = clip((step) => step.do === "show" && step.id === "seat1");
  const herWalks = compiled.clips.filter(
    ({ step }) => step.do === "walk" && step.actor === "friend",
  );
  const sits = herWalks[herWalks.length - 1];

  it("walks in from the right with a big log on her shoulder", () => {
    const entering = pose("friend", 300);
    expect(entering?.at.x).toBeGreaterThan(SCENE.width);
    expect(entering?.look).toMatchObject({ frame: expect.stringMatching(/^carryBig/) });
    expect(at(300).props.some((prop) => prop.id === "herLog")).toBe(false);
  });

  it("sets the log down where the right sitting log lies", () => {
    const lowering = clip((step) => step.do === "arc" && step.prop === "herLog");
    expect(lowering.to).toEqual(SPOTS.logRight);
    expect(pose("friend", lowering.start)?.look).toMatchObject({ frame: "stirA" });
    expect(at(down.start - 1).shown.has("seat1")).toBe(false);
    expect(at(down.start).shown.has("seat1")).toBe(true);
    expect(at(down.start).props.some((prop) => prop.id === "herLog")).toBe(false);
  });

  it("has the log down before she pitches her tent or sits", () => {
    const pitching = clip((step) => step.do === "raise");
    expect(down.start).toBeLessThan(pitching.start);
    expect(down.start).toBeLessThan(sits.start);
    expect(pose("friend", sits.end)).toMatchObject({ at: SEATS.right[0], seated: true });
  });

  it("brings the cat over to greet her once she is sitting", () => {
    const greeting = clip((step) => step.do === "animate" && step.animation === "greet");
    expect(greeting.start).toBeGreaterThan(sits.end);
    const cat = pose("cat", greeting.start + 300);
    expect(cat?.at).not.toEqual(HOMES.cat);
    expect(cat?.facing).toBe("right");
    expect(cat?.emote).toBe("emoteHeart");
    expect(pose("friend", greeting.start + 300)).toMatchObject({
      seated: true,
      expression: "smile",
    });
  });

  it("ends with the cat back on its spot, asleep", () => {
    expect(pose("cat", compiled.duration)).toMatchObject({
      at: HOMES.cat,
      look: { grid: "catAsleep" },
      acting: false,
    });
  });

  it("claims the cat and her seat", () => {
    expect(claimsOf(compiled).movers.has("cat")).toBe(true);
    expect(claimsOf(compiled).scenery.has("seat1")).toBe(true);
  });

  it("finds the cat by the fire and a seat to bring in every camp she can walk into", () => {
    for (const before of arrivals()) {
      const after = apply(before, { item: "lights", from: "unplaced", to: "held" });
      expect(castOf(before).some((member) => member.id === "cat")).toBe(true);
      expect(castOf(after).find((member) => member.id === "friend")).toMatchObject({
        at: SEATS.right[0],
        seated: true,
      });
      expect(looseEnds(arrival(before))).toEqual([]);
    }
  });
});
