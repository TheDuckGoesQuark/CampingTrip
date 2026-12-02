import type { PixelGrid } from "./types";

// All four share a size, so each replaces the last in place.
// fireRingFront is the near stones alone, to paint over a fire standing in the ring.
// cspell:disable (rows are palette keys, not words)

export const firePitDugA: PixelGrid = [
  "................................",
  "................................",
  "................................",
  "...........kkkk.................",
  ".......kkkkbbbbkkkk.............",
  "......kbbbbbbbbbbbbk....kkk.....",
  ".....kbbbbbbBbbbbbbbk..kWwBk....",
  ".....kbbBbbbbbbbbBbbk.kWwwBBk...",
  "......kBwBBBwBBBwBBk..kkkkkkk...",
  "....kk.kkkkwBBBkkkk.............",
  "...kwBk....kkkk.................",
  "....kk..........................",
  "................................",
  "................................",
];

export const firePitDugB: PixelGrid = [
  "................................",
  ".........kkkkkkkkkkkkkk.........",
  "......kkkKKKKKKKKKKKKKKkkk......",
  ".....kKKKKKKKKKKKKKKKKKKKKk.....",
  "....kKKKKKKKKKKKKKKKKKKKKKKk....",
  "...kbbbBbbbbbbbbBbbbbbbbbBbbk...",
  "...kbbbbbbbbBbbbbbbbbBbbbbbbk...",
  "...kbbbbBbbbbbbbbBbbbbbbbbBbk...",
  "....kBBBwBBBwBBBwBBBwBBBwBBkkk..",
  ".kWwBkBwBBBwBBBwBBBwBBBwBBkWwBk.",
  "kWwwBBkkkBwBBBwBBBwBBBwkkkWwwBBk",
  "kkkkkkkkkkkkkkkkkkkkkkk..kkkkkkk",
  "......kwBk......................",
  ".......kk.......................",
];

export const fireRing: PixelGrid = [
  "............kkkk.kkk............",
  "........kkkkAeeSkAeSkkkkk.kk....",
  ".....kkkAeSkkkkkKkkkkAeeSkAek...",
  "....kAeSkkkKKKKKKKKKKkkkkkSsk...",
  "..kk.kkkKKKKKKKKKKKKKKKKKKkkkk..",
  ".kAekbbBbbbbbbbbBbbbbbbbbBbkAek.",
  ".kSkkkbbbbbbBbbbbbbbbBbbbbkkksk.",
  "..kAeSkbBbbbbbbbbBbbbbbbbkAeSk..",
  "..keSskkkkBBwBBBwBBBwBBBwkeSsk..",
  "...kkkkAeSkkkkkwkkkwBkkkkBkkk...",
  ".....kAeSskAAeSkAAekkAAeSk......",
  ".....keSsskeeSskeeSSkeeSsk......",
  "......kkkk.kkkkkSSsskkkkk.......",
  "................kkkk............",
];

export const fireRingFront: PixelGrid = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "...kkk....................kkk...",
  "..kAeSk..................kAeSk..",
  "..keSskkkk...............keSsk..",
  "...kkkkAeSkkkkk.kkk..kkkk.kkk...",
  ".....kAeSskAAeSkAAekkAAeSk......",
  ".....keSsskeeSskeeSSkeeSsk......",
  "......kkkk.kkkkkSSsskkkkk.......",
  "................kkkk............",
];
