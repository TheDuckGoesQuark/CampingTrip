import type { PixelGrid } from "../art/types";

// cspell:disable (rows are palette keys, not words)

/**
 * Stand-ins for sprites the art does not have yet. Add one under the name the art will use,
 * and an export of that name from `art/` replaces it the moment it exists.
 */
export const PLACEHOLDERS: Record<string, PixelGrid> = {
  missing: ["rrrrr", "rxrxr", "rrxrr", "rxrxr", "rrrrr"],
  axeLeaning: [
    "...kkkkk.",
    "..kxhhHHk",
    "..kxhhHk.",
    "...kkWwk.",
    "...kWwk..",
    "...kWwk..",
    "..kWwk...",
    "..kWwk...",
    ".kWwk....",
    ".kWwk....",
    "kWBk.....",
    "kkk......",
  ],
  axeLying: [
    ".kkk..........",
    "kxhHkkkkkkkkk.",
    "kxhHWWWWWWWwBk",
    "kxhHkkkkkkkkk.",
    ".kkk..........",
  ],
};
