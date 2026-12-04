import type { PixelGrid } from "./types";

// The steam and smoke frames are taller than the bare pot and share its baseline.
// The pot on the grill stands on the same baseline as the bare grill.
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

export const coffeeCup: PixelGrid = [
  ".kkkkk...",
  "kxbbbxk..",
  "kvnnndkk.",
  "kvnnndk.k",
  "kvnnndkk.",
  ".kkkkk...",
];

export const coffeeCups: PixelGrid = [
  ".kkkkk.............",
  "kxbbbxk......kkkkk.",
  "kvnnndkk....kxbbbxk",
  "kvnnndk.k..kkbrrrRk",
  "kvnnndkk..k.kbrrrRk",
  ".kkkkk.....kkbrrrRk",
  ".............kkkkk.",
];

export const mokaPotOnGrill: PixelGrid = [
  "....kk......",
  "...kxHk.....",
  "..kkxhHkk...",
  "...kxhHkk...",
  "...kkkkkk...",
  "...kxhHk....",
  "..kxxhHHk...",
  "..kxxhHHk...",
  ".kkkkkkkkkk.",
  "kHhHhHhHhHpk",
  "kkkkkkkkkkkk",
  ".kp......pk.",
  ".kk......kk.",
];

export const mokaPotOnGrillSteamA: PixelGrid = [
  "....x.......",
  "...x..x.....",
  "...x.x......",
  "....x.x.....",
  "....x.......",
  "....kk......",
  "...kxHk.....",
  "..kkxhHkk...",
  "...kxhHkk...",
  "...kkkkkk...",
  "...kxhHk....",
  "..kxxhHHk...",
  "..kxxhHHk...",
  ".kkkkkkkkkk.",
  "kHhHhHhHhHpk",
  "kkkkkkkkkkkk",
  ".kp......pk.",
  ".kk......kk.",
];

export const mokaPotOnGrillSteamB: PixelGrid = [
  ".....x......",
  "...x..x.....",
  "....x.x.....",
  "...x.x......",
  "....x.......",
  "....kk......",
  "...kxHk.....",
  "..kkxhHkk...",
  "...kxhHkk...",
  "...kkkkkk...",
  "...kxhHk....",
  "..kxxhHHk...",
  "..kxxhHHk...",
  ".kkkkkkkkkk.",
  "kHhHhHhHhHpk",
  "kkkkkkkkkkkk",
  ".kp......pk.",
  ".kk......kk.",
];

export const mokaPotOnGrillScorchedA: PixelGrid = [
  "....H.......",
  "...Hp.H.....",
  "....HpH.....",
  ".....Hp.....",
  ".....H......",
  "....kk......",
  "...kHKk.....",
  "..kkHpKkk...",
  "...kHpKkk...",
  "...kkkkkk...",
  "...kHpKk....",
  "..kHHpKKk...",
  "..kHHpKKk...",
  ".kkkkkkkkkk.",
  "kHhHhHhHhHpk",
  "kkkkkkkkkkkk",
  ".kp......pk.",
  ".kk......kk.",
];

export const mokaPotOnGrillScorchedB: PixelGrid = [
  "......H.....",
  "....H.pH....",
  "....pHH.....",
  "....Hp......",
  ".....H......",
  "....kk......",
  "...kHKk.....",
  "..kkHpKkk...",
  "...kHpKkk...",
  "...kkkkkk...",
  "...kHpKk....",
  "..kHHpKKk...",
  "..kHHpKKk...",
  ".kkkkkkkkkk.",
  "kHhHhHhHhHpk",
  "kkkkkkkkkkkk",
  ".kp......pk.",
  ".kk......kk.",
];

export const grill: PixelGrid = [
  ".kkkkkkkkkk.",
  "kHhHhHhHhHpk",
  "kkkkkkkkkkkk",
  ".kp......pk.",
  ".kk......kk.",
];

export const coffeeCupSteamA: PixelGrid = [
  "...x.....",
  "..x..x...",
  "..x...x..",
  "...x..x..",
  ".........",
  ".kkkkk...",
  "kxbbbxk..",
  "kvnnndkk.",
  "kvnnndk.k",
  "kvnnndkk.",
  ".kkkkk...",
];

export const coffeeCupSteamB: PixelGrid = [
  "..x......",
  "...x..x..",
  "...x.x...",
  "..x..x...",
  ".........",
  ".kkkkk...",
  "kxbbbxk..",
  "kvnnndkk.",
  "kvnnndk.k",
  "kvnnndkk.",
  ".kkkkk...",
];

export const coffeeCupHeld: PixelGrid = [".kkk...", "kxbxkk.", "kvndk.k", "kvndkk.", ".kkk..."];
