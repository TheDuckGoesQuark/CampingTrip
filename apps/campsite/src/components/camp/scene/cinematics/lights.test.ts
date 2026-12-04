import { describe, expect, it } from "vitest";

import {
  apply,
  type Camp,
  emptyCamp,
  guards,
  type Item,
  ITEMS,
  play,
  press,
} from "../../engine/rules";
import { castOf } from "../cast";
import { sizeOf } from "../grids";
import { HOMES, LIGHTS, SEATS, SKY, SPOTS } from "../layout";
import { type Compiled, looseEnds, moversOf, stagingAt } from "./evaluate";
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

describe("the friend arriving where the forest is cut off", () => {
  const before = arrivals().find((camp) => !guards.forestReachable.test(camp))!;
  const compiled = arrival(before);
  const pose = (id: string, time: number) =>
    stagingAt(compiled, time).actors.find((actor) => actor.id === id);

  it("pitches her tent and stays standing by it, with no log to fetch", () => {
    expect(guards.forestReachable.test(before)).toBe(false);
    const steps = compiled.clips.map(({ step }) => step);
    expect(steps.some((step) => step.do === "raise")).toBe(true);
    expect(steps.some((step) => step.do === "carry" && step.prop === "herLog")).toBe(false);
    expect(steps.some((step) => step.do === "show" && step.id === "seat1")).toBe(false);
    expect(pose("friend", compiled.duration)).toMatchObject({ at: HOMES.friend, seated: false });
  });

  it("still has the cat say hello", () => {
    const greeting = compiled.clips.find(
      ({ step }) => step.do === "animate" && step.animation === "greet",
    )!;
    expect(pose("cat", greeting.start + 300)?.emote).toBe("emoteHeart");
    expect(looseEnds(compiled)).toEqual([]);
  });
});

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

  it("walks in from the right with nothing in her hands", () => {
    const entering = compiled.clips.find(
      ({ step }) => step.do === "enter" && step.actor === "friend",
    )!;
    const walking = pose("friend", entering.start + 300);
    expect(walking?.look).toMatchObject({ frame: expect.stringMatching(/^walk/) });
    expect(at(entering.start + 300).props.some((prop) => prop.id === "herLog")).toBe(false);
  });

  it("finds him with the coil just out of his pack", () => {
    const lifting = clip((step) => step.do === "animate" && step.animation === "liftOut");
    const entering = clip((step) => step.do === "enter" && step.actor === "friend");
    expect(lifting.start).toBeLessThan(entering.start + 1500);
    expect(at(lifting.end).props.find((prop) => prop.id === "coil")?.sprite).toBe(
      "fairyLightsCoil",
    );
  });

  it("pitches her tent before she goes for her log", () => {
    const pitching = clip((step) => step.do === "raise");
    const shouldered = clip((step) => step.do === "carry" && step.prop === "herLog");
    expect(pitching.end).toBeLessThanOrEqual(shouldered.start);
  });

  it("fetches the log from the forest, out of sight among the trees", () => {
    const shouldered = clip((step) => step.do === "carry" && step.prop === "herLog");
    expect(pose("friend", shouldered.start)?.at.y).toBeLessThan(
      SKY + sizeOf("forestEdgePath").height,
    );
    const homeward = herWalks.find((walking) => walking.start > shouldered.start)!;
    expect(pose("friend", homeward.start + 100)?.look).toMatchObject({
      frame: expect.stringMatching(/^carryBig/),
    });
  });

  it("sets the log down where the right sitting log lies, then sits on it", () => {
    const lowering = clip((step) => step.do === "arc" && step.prop === "herLog");
    expect(lowering.to).toEqual(SPOTS.logRight);
    expect(pose("friend", lowering.start)?.look).toMatchObject({ frame: "stirA" });
    expect(at(down.start - 1).shown.has("seat1")).toBe(false);
    expect(at(down.start).shown.has("seat1")).toBe(true);
    expect(at(down.start).props.some((prop) => prop.id === "herLog")).toBe(false);
    expect(down.start).toBeLessThanOrEqual(sits.start);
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

  it("moves the cat", () => {
    expect(moversOf(compiled).has("cat")).toBe(true);
  });

  it("finds the cat by the fire in every camp she can walk into, and a seat where the forest is in reach", () => {
    for (const before of arrivals()) {
      const after = apply(before, { item: "lights", from: "unplaced", to: "held" });
      expect(castOf(before).some((member) => member.id === "cat")).toBe(true);
      const reach = guards.forestReachable.test(after);
      expect(castOf(after).find((member) => member.id === "friend")).toMatchObject({
        at: reach ? SEATS.right[0] : HOMES.friend,
        seated: reach,
      });
      expect(looseEnds(arrival(before))).toEqual([]);
    }
  });
});

describe("the lights going round the camp", () => {
  const compiled = cinematicFor(
    { item: "lights", from: "strung", to: "everywhere" },
    (() => {
      const camp = play([...BEST, "moka", "guitar"]);
      let before = play([...BEST, "moka"]);
      for (const transition of camp.lastTurn) {
        if (transition.item === "lights") break;
        before = apply(before, transition);
      }
      const after = apply(before, { item: "lights", from: "strung", to: "everywhere" });
      return { before, after, turnStart: before };
    })(),
  );
  const bottom = compiled.clips.filter(
    ({ step }) => step.do === "show" && step.id.startsWith("lights-bottom"),
  );

  it("keeps both of them behind the bottom string while it goes up", () => {
    expect(bottom.length).toBeGreaterThan(0);
    for (const { start } of bottom) {
      const { actors } = stagingAt(compiled, start);
      for (const actor of actors.filter(({ id }) => id === "jordan" || id === "friend")) {
        expect(actor.at.y, actor.id).toBeLessThan(LIGHTS.bottom.y);
      }
    }
  });

  it("holds an end of it at each side, clear of the middle", () => {
    const during = stagingAt(compiled, bottom[bottom.length - 1].start);
    for (const id of ["jordan", "friend"]) {
      const x = during.actors.find((actor) => actor.id === id)?.at.x ?? 96;
      expect(Math.abs(x - 96), id).toBeGreaterThan(70);
    }
    expect(looseEnds(compiled)).toEqual([]);
  });
});
