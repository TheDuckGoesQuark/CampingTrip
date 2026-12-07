import type { PixelGrid } from "../art/types";
import { PLACEHOLDERS } from "./placeholders";

const modules = import.meta.glob<Record<string, unknown>>(["../art/*.ts", "!../art/*.test.ts"], {
  eager: true,
});

function isGrid(value: unknown): value is PixelGrid {
  if (!Array.isArray(value) || value.length === 0) return false;
  const [first] = value as unknown[];
  return value.every((row) => typeof row === "string" && row.length === (first as string).length);
}

/** Every pixel grid any file in `art/` exports, by its export name. */
export const ART: Record<string, PixelGrid> = Object.fromEntries(
  Object.values(modules).flatMap((exports) =>
    Object.entries(exports).filter((entry): entry is [string, PixelGrid] => isGrid(entry[1])),
  ),
);

export const GRIDS: Record<string, PixelGrid> = { ...PLACEHOLDERS, ...ART };

export type GridName = string;

export function isKnown(name: GridName): boolean {
  return name in GRIDS;
}

export function gridOf(name: GridName): PixelGrid {
  return GRIDS[name] ?? PLACEHOLDERS.missing;
}

/** The first of these names that has a sprite: the art an author hopes for, then what exists. */
export function firstKnown(...names: GridName[]): GridName {
  return names.find(isKnown) ?? names[names.length - 1];
}

export function sizeOf(name: GridName): { width: number; height: number } {
  const grid = gridOf(name);
  return { width: grid[0].length, height: grid.length };
}
