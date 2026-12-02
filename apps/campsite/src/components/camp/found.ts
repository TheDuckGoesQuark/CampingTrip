import type { Ending } from "./engine/rules";

const KEY = "camp-endings";

export const ALL_ENDINGS: readonly Ending[] = [
  "gathering",
  "burntGuitar",
  "stranded",
  "coldNight",
  "goose",
  "quiet",
];

/** The endings this browser has seen. Storage can be missing or refuse, and then there are none. */
export function readFound(storage: () => Storage = () => window.localStorage): Ending[] {
  try {
    const stored: unknown = JSON.parse(storage().getItem(KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return ALL_ENDINGS.filter((ending) => stored.includes(ending));
  } catch {
    return [];
  }
}

export function writeFound(
  found: readonly Ending[],
  storage: () => Storage = () => window.localStorage,
): void {
  try {
    storage().setItem(KEY, JSON.stringify(found));
  } catch {
    // Kept for this visit only.
  }
}
