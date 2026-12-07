import { describe, expect, it } from "vitest";

import { emptyCamp, play } from "../../engine/rules";
import { looseEnds, stagingAt } from "./evaluate";
import { cinematicFor } from "./index";

describe("pitching the tent", () => {
  const after = play(["tent"]);
  const compiled = cinematicFor(after.lastTurn[0], {
    before: emptyCamp,
    after,
    turnStart: emptyCamp,
  });
  const raising = compiled.clips.find(({ step }) => step.do === "raise")!;

  it("is at the site within a few seconds of putting the pack down", () => {
    const packDown = compiled.clips.find(({ step }) => step.do === "show")!;
    expect(raising.start - packDown.start).toBeLessThan(2500);
  });

  it("works at the pegs with his hands the whole time the tent rises", () => {
    for (const share of [0.1, 0.3, 0.6, 0.9]) {
      const time = raising.start + (raising.end - raising.start) * share;
      expect(stagingAt(compiled, time).actors[0].look).toMatchObject({
        frame: expect.stringMatching(/^pickUp/),
      });
    }
  });

  it("puts his pack down by the site and takes the folded tent out of it", () => {
    const lifting = compiled.clips.find(
      ({ step }) => step.do === "animate" && step.animation === "liftOut",
    )!;
    const lifted = stagingAt(compiled, lifting.end - 1);
    expect(lifted.shown.has("backpack")).toBe(false);
    expect(lifted.props.map((prop) => prop.sprite)).toEqual(["backpackOpen", "tentPacked"]);
    expect(stagingAt(compiled, raising.start).shown.has("backpack")).toBe(true);
    expect(looseEnds(compiled)).toEqual([]);
  });

  it("never strolls", () => {
    for (const { step } of compiled.clips) {
      if (step.do === "walk") expect(step.pace).not.toBe("stroll");
    }
  });
});
