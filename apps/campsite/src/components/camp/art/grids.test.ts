import { describe, expect, it } from "vitest";

import * as backpack from "./backpack";
import * as berries from "./berries";
import * as campfire from "./campfire";
import * as cards from "./cards";
import * as cat from "./cat";
import * as cookingPot from "./cookingPot";
import * as emotes from "./emotes";
import * as fairyLights from "./fairyLights";
import * as firePit from "./firePit";
import * as fish from "./fish";
import * as forest from "./forest";
import * as goose from "./goose";
import * as ground from "./ground";
import * as guitar from "./guitar";
import * as icons from "./icons";
import * as matches from "./matches";
import * as mokaPot from "./mokaPot";
import * as notes from "./notes";
import { PALETTE, TRANSPARENT } from "./palette";
import * as river from "./river";
import * as sky from "./sky";
import * as tent from "./tent";
import * as tools from "./tools";
import * as tree from "./tree";
import type { PixelGrid } from "./types";
import * as wood from "./wood";

const modules: Record<string, Record<string, PixelGrid>> = {
  backpack,
  berries,
  campfire,
  cards,
  cat,
  cookingPot,
  emotes,
  fairyLights,
  firePit,
  fish,
  forest,
  goose,
  ground,
  guitar,
  icons,
  matches,
  mokaPot,
  notes,
  river,
  sky,
  tent,
  tools,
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

describe("the cards", () => {
  it("are all one size", () => {
    const sizes = Object.values(cards).map((grid) => `${grid[0].length}x${grid.length}`);
    expect(new Set(sizes).size).toBe(1);
  });
});
