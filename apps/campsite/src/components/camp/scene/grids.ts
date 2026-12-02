import * as berries from "../art/berries";
import * as campfire from "../art/campfire";
import * as cat from "../art/cat";
import * as cookingPot from "../art/cookingPot";
import * as fairyLights from "../art/fairyLights";
import * as forest from "../art/forest";
import * as goose from "../art/goose";
import * as ground from "../art/ground";
import * as guitar from "../art/guitar";
import * as icons from "../art/icons";
import * as matches from "../art/matches";
import * as mokaPot from "../art/mokaPot";
import * as notes from "../art/notes";
import * as river from "../art/river";
import * as tent from "../art/tent";
import * as tools from "../art/tools";
import * as tree from "../art/tree";
import type { PixelGrid } from "../art/types";
import * as wood from "../art/wood";

export const GRIDS = {
  ...berries,
  ...campfire,
  ...cat,
  ...cookingPot,
  ...fairyLights,
  ...forest,
  ...goose,
  ...ground,
  ...guitar,
  ...icons,
  ...matches,
  ...mokaPot,
  ...notes,
  ...river,
  ...tent,
  ...tools,
  ...tree,
  ...wood,
} satisfies Record<string, PixelGrid>;

export type GridName = keyof typeof GRIDS;

export function sizeOf(name: GridName): { width: number; height: number } {
  const grid: PixelGrid = GRIDS[name];
  return { width: grid[0]?.length ?? 0, height: grid.length };
}
