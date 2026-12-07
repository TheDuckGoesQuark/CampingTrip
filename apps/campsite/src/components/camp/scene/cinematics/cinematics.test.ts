import { describe, expect, it } from "vitest";

import { apply, type Camp, emptyCamp, type Item, ITEMS, play, press } from "../../engine/rules";
import { CROWD_IDS } from "../cast";
import { isKnown } from "../grids";
import { SCENE } from "../layout";
import { defaultScript } from "./defaults";
import { compile, type Compiled, looseEnds, stagingAt } from "./evaluate";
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
      expect(compiled.duration).toBeLessThan(45_000);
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
    const unwritten = { item: "tent", from: "pitched", to: "unplaced" } as const;
    expect(written(unwritten, tent.moment)).toBeUndefined();
    expect(cinematicFor(unwritten, tent.moment).duration).toBeGreaterThan(0);
  });
});

describe("the default cinematic", () => {
  it("walks a newcomer in from the edge while the picture blinks in", () => {
    const before = play(["tent", "axe"]);
    const after = play(["tent", "axe", "matches"]);
    const lit = apply(before, after.lastTurn[0]);
    const compiled = compile(defaultScript(before, lit), before, lit);
    expect(stagingAt(compiled, 0).swapped).toBe(true);
    expect(stagingAt(compiled, 0).actors.map((actor) => actor.id)).toEqual(["jordan", "cat"]);
    const cat = stagingAt(compiled, 200).actors.find((actor) => actor.id === "cat");
    expect(Math.abs((cat?.at.x ?? 0) - SCENE.width / 2)).toBeGreaterThan(SCENE.width / 2);
    expect(cat?.look).toMatchObject({ grid: "catWalkA" });
  });

  it("brings the crowd in one after another", () => {
    const before = play(["tent", "axe", "matches", "shovel", "berries", "lights", "moka"]);
    const after = press(before, "guitar");
    const gathered = apply(before, after.lastTurn[0]);
    const compiled = compile(defaultScript(before, gathered), before, gathered);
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

describe("the friend arriving", () => {
  const before = play(["tent", "axe", "matches", "shovel", "berries"]);
  const after = press(before, "lights");
  const [held] = after.lastTurn;
  const compiled = cinematicFor(held, { before, after: apply(before, held), turnStart: before });
  const at = (time: number) => stagingAt(compiled, time);
  const friendAt = (time: number) => at(time).actors.find((actor) => actor.id === "friend");

  it("walks her in from the right before he has the lights out of his pack", () => {
    const entering = compiled.clips.find(
      (clip) => clip.step.do === "enter" && clip.step.actor === "friend",
    );
    const lifting = compiled.clips.find(
      (clip) => clip.step.do === "animate" && clip.step.animation === "liftOut",
    );
    const time = (entering?.start ?? 0) + 200;
    expect(friendAt(time)?.at.x).toBeGreaterThan(SCENE.width);
    expect(entering?.start).toBeLessThan(lifting?.end ?? 0);
  });

  it("raises her tent before the picture swaps, and leaves the coil to the scenery", () => {
    const raising = compiled.clips.find((clip) => clip.step.do === "raise");
    const swapping = compiled.clips.find((clip) => clip.step.do === "swap");
    expect(raising?.step).toMatchObject({ id: "tentFriend" });
    expect(swapping?.start).toBeGreaterThan(raising?.end ?? Infinity);
    expect(at(compiled.duration).props).toEqual([]);
  });

  it("has them talk in turn", () => {
    const bubbles = compiled.clips.filter(
      (clip) => clip.step.do === "emote" && clip.step.emote.startsWith("emoteSpeech"),
    );
    expect(bubbles.map((clip) => clip.step.do === "emote" && clip.step.actor)).toEqual([
      "jordan",
      "friend",
    ]);
    expect(bubbles[1].start).toBe(bubbles[0].end);
  });
});

describe("stringing the lights between the tents", () => {
  const before = play(["tent", "axe", "matches", "shovel", "berries", "lights"]);
  const after = press(before, "moka");
  const strung = after.lastTurn.find((transition) => transition.to === "strung");
  const camp = after.lastTurn.slice(0, after.lastTurn.indexOf(strung!)).reduce(apply, before);
  const compiled = cinematicFor(strung!, {
    before: camp,
    after: apply(camp, strung!),
    turnStart: before,
  });

  it("hangs every sag unlit before any of them comes on", () => {
    const swapping = compiled.clips.find((clip) => clip.step.do === "swap");
    const firstOn = compiled.clips.find((clip) => clip.step.do === "show");
    const hung = stagingAt(compiled, (firstOn?.start ?? 0) - 1);
    expect(hung.props.map((prop) => prop.sprite)).toEqual(Array(5).fill("fairyLightsUnlit"));
    expect(firstOn?.start).toBeLessThan(swapping?.start ?? 0);
    expect(stagingAt(compiled, swapping?.start ?? 0).props).toEqual([]);
  });
});
