import type { PixelGrid } from "./types";

// cspell:disable (rows are palette keys, not words)

export const berries: PixelGrid = [
  "...kk...",
  "..kRrk..",
  ".kkrrkk.",
  "kRrkkRrk",
  "krrkkrrk",
  ".kkMMkk.",
];

export const berriesShrivelled: PixelGrid = [
  "........",
  "........",
  "...kk...",
  ".kkbBkk.",
  "kBbkkbBk",
  ".kkmmkk.",
];

export const berryBush: PixelGrid = [
  "........kkkk........",
  "....kk.kLLLLk.kkk...",
  "...kBBkLMMMMLkBBBk..",
  "..kBkkBMMMmmmMkkBk..",
  ".kBkLLMMMmhpMmLLkBk.",
  ".kBLMMMMmmppmGmMMBk.",
  ".kBGGhpGGGGGGGGGGk..",
  ".kLMMppMhpMMMRrMMLk.",
  "kLMMGMMMppMMmrrGmmMk",
  "kMMmMMMMMMMhpmmmmMmk",
  "kMmRrMRrMMMppmGhpmGk",
  "kmmrrmrrMmmmmGGppGGk",
  ".kmGGmMmGmmMGGGGGGk.",
  "..kkkkkkkkkkkkkkkk..",
];

export const berryBushPicked: PixelGrid = [
  "........kkkk........",
  "....kk.kLLLLk.kkk...",
  "...kBBkLMMMMLkBBBk..",
  "..kBkkBMMMmmmMkkBk..",
  ".kBkLLMMMmmmMmLLkBk.",
  ".kBLMMMMmmMmmGmMMBk.",
  ".kBGGGGGGGGGGGGGGk..",
  ".kLMMGMMMGMMMRrMMLk.",
  "kLMMGMMMGMMMmrrGmmMk",
  "kMMmMMMMMMMmMmmmmMmk",
  "kMmmMMmmMMMmmmGhpmGk",
  "kmmMmmmmMmmmmGGppGGk",
  ".kmGGmMmGmmMGGGGGGk.",
  "..kkkkkkkkkkkkkkkk..",
];

export const berryBowl: PixelGrid = [
  "...kk.kkkk..",
  "..khpkRrLMk.",
  "..kpKkrpMmk.",
  ".kRrkhpkRrk.",
  "kWrpbpKbrBWk",
  "kwWWWWWWWWBk",
  ".kwWWWWWwBk.",
  "..kkkkkkkk..",
];

export const berryBowlLow: PixelGrid = [
  "............",
  "............",
  "...kk.kk....",
  ".kkRrkhpkkk.",
  "kWbrpbpKbBWk",
  "kwWWWWWWWWBk",
  ".kwWWWWWwBk.",
  "..kkkkkkkk..",
];

export const berryBowlEmpty: PixelGrid = [
  "............",
  "............",
  "............",
  ".kkkkkkkkkk.",
  "kWbbbbbbbBWk",
  "kwWWWWWWWWBk",
  ".kwWWWWWwBk.",
  "..kkkkkkkk..",
];

export const berriesInHand: PixelGrid = [".kkkk.", "kRrhpk", "krrppk", ".kkkk."];
