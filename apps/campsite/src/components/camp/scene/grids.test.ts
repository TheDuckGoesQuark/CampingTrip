import { describe, expect, it } from "vitest";

import { PALETTE, TRANSPARENT } from "../art/palette";
import { tent } from "../art/tent";
import { ART, firstKnown, gridOf, GRIDS, isKnown, sizeOf } from "./grids";
import { PLACEHOLDERS } from "./placeholders";

const allowed = new Set([...Object.keys(PALETTE), TRANSPARENT]);

describe("the sprite registry", () => {
  it("finds every grid the art folder exports, by its export name", () => {
    expect(gridOf("tent")).toBe(tent);
    expect(sizeOf("tent")).toEqual({ width: tent[0].length, height: tent.length });
    expect(Object.keys(ART)).toEqual(expect.arrayContaining(["catSitting", "iconMoka", "log"]));
  });

  it("leaves out what is not a grid", () => {
    expect(isKnown("PERSON_FRAMES")).toBe(false);
    expect(isKnown("PALETTE")).toBe(false);
  });

  it("prefers the art to a placeholder of the same name", () => {
    expect({ ...PLACEHOLDERS, ...ART }).toEqual(GRIDS);
    expect(Object.keys(GRIDS).indexOf("missing")).toBeLessThan(Object.keys(GRIDS).indexOf("tent"));
  });

  it("draws an unknown name as the missing marker rather than nothing", () => {
    expect(isKnown("noSuchSprite")).toBe(false);
    expect(gridOf("noSuchSprite")).toBe(PLACEHOLDERS.missing);
  });

  it("picks the first name that exists", () => {
    expect(firstKnown("noSuchSprite", "catSitting")).toBe("catSitting");
  });

  it("knows each ending's card, the card back and the scenery the scene draws by name", () => {
    const wanted = [
      "cardBack",
      "cardGathering",
      "cardBurntGuitar",
      "cardStranded",
      "cardColdNight",
      "cardGoose",
      "cardQuiet",
      "fireRing",
      "fireRingFront",
      "sittingLogLeft",
      "sittingLogRight",
      "axeLeaning",
      "axeLying",
      "mokaPotOnGrill",
    ];
    for (const name of wanted) expect(isKnown(name), name).toBe(true);
  });
});

describe.each(Object.entries(PLACEHOLDERS))("placeholder %s", (_name, grid) => {
  it("is rectangular and uses only palette keys", () => {
    expect(new Set(grid.map((row) => row.length)).size).toBe(1);
    expect([...new Set(grid.join(""))].filter((key) => !allowed.has(key))).toEqual([]);
  });
});
