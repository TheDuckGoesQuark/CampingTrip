import type { PixelGrid } from "./types";

// The steam and smoke frames are taller than the bare pot and share its baseline.
// cspell:disable (rows are palette keys, not words)

export const mokaPot: PixelGrid = [
  "..kk...",
  ".kxHk..",
  "kkxhHkk",
  ".kxhHkk",
  ".kkkkkk",
  ".kxhHk.",
  "kxxhHHk",
  "kxxhHHk",
  "kkkkkkk",
];

export const mokaPotSteamA: PixelGrid = [
  "..x....",
  ".x..x..",
  ".x.x...",
  "..x.x..",
  "..x....",
  "..kk...",
  ".kxHk..",
  "kkxhHkk",
  ".kxhHkk",
  ".kkkkkk",
  ".kxhHk.",
  "kxxhHHk",
  "kxxhHHk",
  "kkkkkkk",
];

export const mokaPotSteamB: PixelGrid = [
  "...x...",
  ".x..x..",
  "..x.x..",
  ".x.x...",
  "..x....",
  "..kk...",
  ".kxHk..",
  "kkxhHkk",
  ".kxhHkk",
  ".kkkkkk",
  ".kxhHk.",
  "kxxhHHk",
  "kxxhHHk",
  "kkkkkkk",
];

export const mokaPotScorchedA: PixelGrid = [
  "..H....",
  ".Hp.H..",
  "..HpH..",
  "...Hp..",
  "...H...",
  "..kk...",
  ".kHKk..",
  "kkHpKkk",
  ".kHpKkk",
  ".kkkkkk",
  ".kHpKk.",
  "kHHpKKk",
  "kHHpKKk",
  "kkkkkkk",
];

export const mokaPotScorchedB: PixelGrid = [
  "....H..",
  "..H.pH.",
  "..pHH..",
  "..Hp...",
  "...H...",
  "..kk...",
  ".kHKk..",
  "kkHpKkk",
  ".kHpKkk",
  ".kkkkkk",
  ".kHpKk.",
  "kHHpKKk",
  "kHHpKKk",
  "kkkkkkk",
];

export const coffeeCup: PixelGrid = ["kbbk.", "kxxkk", "kxxk.", ".kk.."];

export const coffeeCups: PixelGrid = ["kbbk..kbbk.", "kxxkk.kxxkk", "kxxk..kxxk.", ".kk....kk.."];
