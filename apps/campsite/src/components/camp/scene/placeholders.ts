import type { PixelGrid } from "../art/types";

// cspell:disable (rows are palette keys, not words)

/**
 * Stand-ins for sprites the art does not have yet. Add one under the name the art will use,
 * and an export of that name from `art/` replaces it the moment it exists.
 */
export const PLACEHOLDERS: Record<string, PixelGrid> = {
  missing: ["rrrrr", "rxrxr", "rrxrr", "rxrxr", "rrrrr"],
  tentPacked: [
    "..kkkkkkkkkk..",
    ".kyOOkOOOkOOk.",
    "kyOOOkoOOkOOok",
    "kOooopkooopook",
    "kooookooookorK",
    ".krrrkrrrkrrk.",
    "..kkkkkkkkkk..",
  ],
  dirtClod: [".bb.", "bBwb", ".bb."],
  dustPuffA: ["..eA..", ".eAAe.", "eAeeAe", ".eeee."],
  dustPuffB: [".e..A.e", "e.Ae.e.", ".A...eA", "e.e.A.e", ".e...e."],
  raindrop: [".V.", "VvV", "VnV", ".V."],
};
