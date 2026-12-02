import type { PixelGrid } from "./types";

// The stream and wide grids tile left to right. A and B are the two shimmer frames.
// A bridge overlays one stream tile of its width, starting two rows above the tile.
// cspell:disable (rows are palette keys, not words)

export const riverBowlA: PixelGrid = [
  "......bbbb......",
  "..bbbbBBBBbbbb..",
  ".bBBBBddddBBBBb.",
  "bBddddnnnnddddBb",
  "bdnnnnvvvvnnnndb",
  ".bnnnnVVVvnnnnb.",
  "..bbbbnnnnbbbb..",
  "......bbbb......",
];

export const riverBowlB: PixelGrid = [
  "......bbbb......",
  "..bbbbBBBBbbbb..",
  ".bBBBBddddBBBBb.",
  "bBddddnnnnddddBb",
  "bdnnnnvvvvnnnndb",
  ".bnnnnvvVVVnnnb.",
  "..bbbbnnnnbbbb..",
  "......bbbb......",
];

export const riverPondA: PixelGrid = [
  "...........bbbbbb.............",
  ".......bbbbBBBBBBbbb..........",
  ".....bbBBBBddddddBBBbbb.......",
  "...bbBBddddnnnnnndddBBBbbb....",
  "..bBBddnnnnvvvvvvnnndddBBBbb..",
  "..bddnnvvvvvvvvvvVVVnnndddBBbb",
  ".bdnnvvvVxVVvvvvvvvvvvvnnnddBb",
  "..bnvvvvvvvvvvvvvvvvvvvvvvnndb",
  "..bnvvvvvvvvvvvvvvvvVxVvvvvvnb",
  "..bnvvVVvvvvVVVVVvvvvvvvvvnnb.",
  "...bnvvvvvvvvvvvvvvvvvvvvnbb..",
  "...bnvvvvvvvvvvvvvvvvVVVVb....",
  "....bnnnnnnnnVVVnnnnnbbbb.....",
  ".....bbbbbbbbbbbbbbbb.........",
  "..............................",
];

export const riverPondB: PixelGrid = [
  "...........bbbbbb.............",
  ".......bbbbBBBBBBbbb..........",
  ".....bbBBBBddddddBBBbbb.......",
  "...bbBBddddnnnnnndddBBBbbb....",
  "..bBBddnnnnvvvvvvnnndddBBBbb..",
  "..bddnnvvvvvvvvvvvxVVVndddBBbb",
  ".bdnnvvvvvVVVVvvvvvvvvvnnnddBb",
  "..bnvvvvvvvvvvvvvvvvvvvvvvnndb",
  "..bnvvvvvvvvvvvvvvvvvvVVVvvvnb",
  "..bnvvvvVVvvvxVVVVVvvvvvvvnnb.",
  "...bnvvvvvvvvvvvvvvvvvvvvnbb..",
  "...bnvvvvvvvvvvvvvvvvnnVVb....",
  "....bnnnnnnnnnnVVVnnnbbbb.....",
  ".....bbbbbbbbbbbbbbbb.........",
  "..............................",
];

export const riverStreamA: PixelGrid = [
  "............bbbbb............bb.",
  "bbbb.....bbbBBBBBbbbb...bbbbbBBb",
  "BBBBbbbbbBBBdddddBBBBbbbBBBBBddB",
  "ddddBBBBBdddnnnnnddddBBBdddddnnd",
  "nnnndddddnnnvvvvvnnnndddnnnnnvvn",
  "vvVxVVnnnvvvvvvvvvvvVxVVvvvvvvvv",
  "vvvvvvvvvvvvVVVvvvvvvvvvvvvvvvvv",
  "vvvvvvvVVvvnnnvvvvvvvvvvvvnVVVvv",
  "nnnvvvvnnnnbbbnnVVVvvvvnnnbbbbnn",
  "bbbnnnnbbbb...bbbbnnnnnbbb....bb",
  "...bbbb...........bbbbb.........",
];

export const riverStreamB: PixelGrid = [
  "............bbbbb............bb.",
  "bbbb.....bbbBBBBBbbbb...bbbbbBBb",
  "BBBBbbbbbBBBdddddBBBBbbbBBBBBddB",
  "ddddBBBBBdddnnnnnddddBBBdddddnnd",
  "nnnndddddnnnvvvvvnnnndddnnnnnvvn",
  "vvvvnVVVVvvvvvvvvvvvvnnVVVVvvvvv",
  "vvvvvvvvvvvvvvxVVVvvvvvvvvvvvvvv",
  "VvvvvvvvvvVVnnvvvvvvvvvvvvnnnxVV",
  "nnnvvvvnnnnbbbnnnnvVVVvnnnbbbbnn",
  "bbbnnnnbbbb...bbbbnnnnnbbb....bb",
  "...bbbb...........bbbbb.........",
];

export const riverWideA: PixelGrid = [
  "............bbbbb............bb.",
  "bbbb.....bbbBBBBBbbbb...bbbbbBBb",
  "BBBBbbbbbBBBdddddBBBBbbbBBBBBddB",
  "ddddBBBBBdddnnnnnddddBBBdddddnnd",
  "nnnndddddnnnvvvvvnnnndddnnnnnvvn",
  "vvvvnnnnnvvvvvvvvvvvvnnnvvvvvvvv",
  "vvVVxVVvvvvvvvvvvvvvvvVxVVvvvvvv",
  "vvvvvvvvvvvvvVVVVvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvVVVv",
  "vvvvvvVVVvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvVxVVVvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vVVvvvvvvvvvvvvvvvvvvvvvvVVVVvvv",
  "vvvvvvvvvVVVVnvvvvvvvvvvvvnnnnvv",
  "nnnvvvvnnnnbbbnnnnvVVVvnnnbbbbnn",
  "bbbnnnnbbbb...bbbbnnnnnbbb....bb",
  "...bbbb...........bbbbb.........",
];

export const riverWideB: PixelGrid = [
  "............bbbbb............bb.",
  "bbbb.....bbbBBBBBbbbb...bbbbbBBb",
  "BBBBbbbbbBBBdddddBBBBbbbBBBBBddB",
  "ddddBBBBBdddnnnnnddddBBBdddddnnd",
  "nnnndddddnnnvvvvvnnnndddnnnnnvvn",
  "vvvvnnnnnvvvvvvvvvvvvnnnvvvvvvvv",
  "vvvvvVVVVVvvvvvvvvvvvvvvvVVVVvvv",
  "vvvvvvvvvvvvvvvxVVVVvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "VVvvvvvvvvvvvvvvvvvvvvvvvvvvvxvV",
  "vvvvvvvvvVVVvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvVVVVVvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvVVvvvvvvvvvvvvvvvvvvvvvvVVVV",
  "vvvvvvvvvvxnVVVVvvvvvvvvvvnnnnvv",
  "nnnvvvvnnnnbbbnnnnvvvvVVVnbbbbnn",
  "bbbnnnnbbbb...bbbbnnnnnbbb....bb",
  "...bbbb...........bbbbb.........",
];

export const bridgeStream: PixelGrid = [
  "............kkkkkkkk............",
  "...........kBBWtBwBBk...........",
  "..........kbBBWtBwbBbk..........",
  ".........kkbBBWtBwbBbk..........",
  "........kWBbBwWWBwbBbk..........",
  "........kwbbBwWWBwbBbk..........",
  ".........kkbBwWtwwBBbkk.........",
  "..........kbBwWtwwBBbwBk........",
  "..........kbBBWtwwBBbBbk........",
  "..........kbBBWWBwBBbkk.........",
  "..........kbBBWWBwbBbk..........",
  "..........kbBBWWBwbBbk..........",
  "..........kBBBBBBBBBBk..........",
  "...........kktttWWWWk...........",
  ".............kkkkkkk............",
];

export const bridgeWide: PixelGrid = [
  "............kkkkkkkk............",
  "...........kBBWtBwBBk...........",
  "..........kbBBWtBwbBbk..........",
  ".........kkbBBWtBwbBbk..........",
  "........kWBbBwWtBwbBbk..........",
  "........kwbbBwWtwwbBbk..........",
  ".........kkbBBWWwwbBbk..........",
  "..........kbBBWWwwBBbk..........",
  "..........kbBBWWwwBBbk..........",
  "..........kbBBWWBwbBbk..........",
  "..........kbBBWtBwbBbk..........",
  "..........kbBwWtBwbBbk..........",
  "..........kbBwWtwwbBbk..........",
  "..........kbBwWtwwbBbkk.........",
  "..........kbBBWWwwBBbwBk........",
  "..........kbBBWWwwBBbBbk........",
  "..........kbBBWtBwbBbkk.........",
  "..........kbBwWtBwbBbk..........",
  "..........kbBwWtBwbBbk..........",
  "..........kBBBBBBBBBBk..........",
  "...........kktttWWWWk...........",
  ".............kkkkkkk............",
];
