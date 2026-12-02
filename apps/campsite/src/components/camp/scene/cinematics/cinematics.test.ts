import { describe, expect, it } from "vitest";

import { apply, type Camp, emptyCamp, type Item, ITEMS, play, press } from "../../engine/rules";
import { CROWD_IDS } from "../cast";
import { isKnown, sizeOf } from "../grids";
import { SCENE, SPOTS } from "../layout";
import { type Compiled, looseEnds, stagingAt } from "./evaluate";
import { cinematicFor, CINEMATICS, written } from "./index";

/** Every cinematic a game can play, once each: found by pressing every order of the buttons. */
function reachable(): Map<string, Compiled> {
  const seen = new Map<string, Compiled>();
  const visit = (camp: Camp) => {
    for (const item of ITEMS) {
      if (camp.placed.includes(item)) continue;
      const next = press(camp, item);
      let before = camp;
      for (const transition of next.lastTurn) {
        const after = apply(before, transition);
        const key = JSON.stringify([before.items, transition.to]);
        if (!seen.has(key)) {
          seen.set(key, cinematicFor(transition, { before, after, turnStart: camp }));
        }
        before = after;
      }
      visit(next);
    }
  };
  visit(emptyCamp);
  return seen;
}

const everything = reachable();

describe("every cinematic a game can reach", () => {
  it("ends with everyone where they rest, no prop left over and the picture swapped", () => {
    const loose = [...everything].flatMap(([key, compiled]) =>
      looseEnds(compiled).map((end) => `${key}: ${end}`),
    );
    expect(loose).toEqual([]);
  });

  it("has a length, and draws only sprites the registry knows", () => {
    for (const compiled of everything.values()) {
      expect(compiled.duration).toBeGreaterThan(0);
      expect(compiled.duration).toBeLessThan(30_000);
      for (const clip of compiled.clips) {
        const { step } = clip;
        if (step.do === "spawn") expect(isKnown(step.sprite), step.sprite).toBe(true);
        if (step.do === "carry" && step.sprite)
          expect(isKnown(step.sprite), step.sprite).toBe(true);
        if (step.do === "emote") expect(isKnown(step.emote), step.emote).toBe(true);
      }
    }
  });
});

describe("choosing a cinematic", () => {
  const moment = (before: Camp, item: Item) => {
    const [transition] = press(before, item).lastTurn;
    return { transition, moment: { before, after: apply(before, transition), turnStart: before } };
  };

  it("keys each written cinematic by an item and a state of that item", () => {
    const keys = CINEMATICS.filter((cinematic) => !cinematic.when).map(
      (cinematic) => `${cinematic.item}:${cinematic.to}`,
    );
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("finds the written one, and falls back to the default where there is none", () => {
    const tent = moment(emptyCamp, "tent");
    expect(written(tent.transition, tent.moment)?.item).toBe("tent");
    const early = moment(emptyCamp, "axe");
    expect(written(early.transition, early.moment)).toBeUndefined();
    expect(cinematicFor(early.transition, early.moment).duration).toBeGreaterThan(0);
  });
});

describe("the default cinematic", () => {
  it("walks a newcomer in from the edge while the picture blinks in", () => {
    const before = play(["tent", "axe"]);
    const after = play(["tent", "axe", "matches"]);
    const lit = after.lastTurn[0];
    const compiled = cinematicFor(lit, { before, after: apply(before, lit), turnStart: before });
    expect(stagingAt(compiled, 0).swapped).toBe(true);
    expect(stagingAt(compiled, 0).actors.map((actor) => actor.id)).toEqual(["jordan"]);
    const cat = stagingAt(compiled, 200).actors.find((actor) => actor.id === "cat");
    expect(Math.abs((cat?.at.x ?? 0) - SCENE.width / 2)).toBeGreaterThan(SCENE.width / 2);
    expect(cat?.look).toMatchObject({ grid: "catWalkA" });
  });

  it("brings the crowd in one after another", () => {
    const before = play(["tent", "axe", "matches", "shovel", "berries", "lights", "moka"]);
    const after = press(before, "guitar");
    const [gathering] = after.lastTurn;
    const compiled = cinematicFor(gathering, {
      before,
      after: apply(before, gathering),
      turnStart: before,
    });
    const starts = compiled.clips
      .filter((clip) => clip.step.do === "walk" && CROWD_IDS.includes(clip.step.actor))
      .map((clip) => clip.start);
    expect(new Set(starts).size).toBe(starts.length);
  });
});

describe("pitching the tent", () => {
  const before = emptyCamp;
  const after = play(["tent"]);
  const compiled = cinematicFor(after.lastTurn[0], { before, after, turnStart: before });
  const at = (time: number) => stagingAt(compiled, time);

  it("walks the player in from the left before any tent stands", () => {
    expect(at(0).actors[0].at.x).toBeLessThan(0);
    expect(at(0).shown.has("tent")).toBe(false);
    expect(at(1000).actors[0].facing).toBe("right");
  });

  it("raises the tent while the player works at it, and swaps once it is up", () => {
    const raising = compiled.clips.find((clip) => clip.step.do === "raise");
    const swapping = compiled.clips.find((clip) => clip.step.do === "swap");
    expect(raising && swapping && swapping.start).toBe(raising?.end);
    const half = at(((raising?.start ?? 0) + (raising?.end ?? 0)) / 2);
    expect(half.raised.get("tent")).toBeCloseTo(0.5);
    expect(half.actors[0].facing).toBe("left");
  });

  it("takes its time", () => {
    expect(compiled.duration).toBeGreaterThan(6000);
  });
});

describe("fetching the first log", () => {
  const before = play(["tent"]);
  const after = play(["tent", "axe"]);
  const compiled = cinematicFor(after.lastTurn[0], { before, after, turnStart: before });
  const at = (time: number) => stagingAt(compiled, time);
  const clip = (find: (typeof compiled.clips)[number]["step"]["do"], nth = 0) =>
    compiled.clips.filter((candidate) => candidate.step.do === find)[nth];

  it("goes out with the axe in hand, in among the trees where the forest hides him", () => {
    const chopping = clip("spawn");
    const out = at(chopping.start - 2000);
    expect(out.props.map((prop) => prop.sprite)).toEqual(["axe"]);
    expect(out.hidden.has("axe")).toBe(true);
    const inside = at(chopping.start).actors[0];
    expect(inside.at.y).toBeLessThan(sizeOf("forestEdgePath").height);
  });

  it("comes back with the log on his shoulder, and the pile only grows once it is set down", () => {
    const setting = clip("animate");
    const carrying = at(setting.start - 2000);
    expect(carrying.actors[0].look).toMatchObject({ frame: expect.stringMatching(/^carryLog/) });
    expect(carrying.props.map((prop) => prop.sprite)).toEqual(["axe"]);
    expect(carrying.swapped).toBe(false);
    expect(at(setting.end - 1).actors[0].look).toMatchObject({ frame: "setDownB" });
    expect(at(setting.end - 1).swapped).toBe(false);
    expect(at(setting.end).swapped).toBe(true);
  });

  it("puts the axe down by the pile last", () => {
    const down = clip("arc");
    expect(down.to).toEqual(SPOTS.axe);
    expect(at(down.end).props).toEqual([]);
    expect(at(down.end).hidden.has("axe")).toBe(false);
  });
});
