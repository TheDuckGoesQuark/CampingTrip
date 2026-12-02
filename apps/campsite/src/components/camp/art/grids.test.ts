import { describe, expect, it } from "vitest";

import * as berries from "./berries";
import * as campfire from "./campfire";
import * as cat from "./cat";
import * as cookingPot from "./cookingPot";
import * as fairyLights from "./fairyLights";
import * as goose from "./goose";
import * as ground from "./ground";
import * as guitar from "./guitar";
import * as mokaPot from "./mokaPot";
import { PALETTE, TRANSPARENT } from "./palette";
import * as river from "./river";
import * as tent from "./tent";
import * as tree from "./tree";
import type { PixelGrid } from "./types";
import * as wood from "./wood";

const modules: Record<string, Record<string, PixelGrid>> = {
  berries,
  campfire,
  cat,
  cookingPot,
  fairyLights,
  goose,
  ground,
  guitar,
  mokaPot,
  river,
  tent,
  tree,
  wood,
};

const grids = Object.entries(modules).flatMap(([file, exports]) =>
  Object.entries(exports).map(([name, grid]) => [`${file}.${name}`, grid] as const),
);

const allowed = new Set([...Object.keys(PALETTE), TRANSPARENT]);

describe.each(grids)("%s", (_name, grid) => {
  it("is rectangular", () => {
    expect(grid.length).toBeGreaterThan(0);
    expect(new Set(grid.map((row) => row.length)).size).toBe(1);
  });

  it("uses only palette keys", () => {
    const unknown = [...new Set(grid.join(""))].filter((key) => !allowed.has(key));
    expect(unknown).toEqual([]);
  });
});
