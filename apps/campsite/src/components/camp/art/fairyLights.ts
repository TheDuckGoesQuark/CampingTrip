import type { PixelGrid } from "./types";

// One sag of the string: the lit, unlit and burnt grids tile left to right.
// cspell:disable (rows are palette keys, not words)

export const fairyLightsLit: PixelGrid = [
  "........................",
  "KK....................KK",
  "..KKKK............KKKK..",
  "...H..KKKKKKKKKKKK...H..",
  "..OcO....H.....H....rcr.",
  "..OyO...rcr...OcO...rRr.",
  "...O....rRr...OyO....r..",
  ".........r.....O........",
];

export const fairyLightsUnlit: PixelGrid = [
  "........................",
  "KK....................KK",
  "..KKKK............KKKK..",
  "...H..KKKKKKKKKKKK...H..",
  "..HhH....H.....H....HhH.",
  "..HhH...HhH...HhH...HhH.",
  "...H....HhH...HhH....H..",
  ".........H.....H........",
];

export const fairyLightsBurnt: PixelGrid = [
  "........................",
  "kk....................kk",
  "..kkkk............kkkk..",
  "...K..kkkkkkkkkkkk...K..",
  "..HpK....K.....K....KpK.",
  "..KpK...KpK....p....KpK.",
  "...K....KpK..........K..",
  ".........K..............",
];

export const fairyLightsDormant: PixelGrid = [
  "...kkkkk....",
  ".kKh..KHkk..",
  "kHK.KK..Khk.",
  "K.KhKHKK..Kk",
  "kK..KK.hKHk.",
  ".kkKKkkKkk..",
];

export const fairyLightsCoil: PixelGrid = [
  "..kkkkkk..",
  ".kKhKKOKk.",
  "kKKkkkkKKk",
  "kRk....khk",
  "kKk....kKk",
  "kKKkkkkKRk",
  ".kOKKhKKk.",
  "..kkkkkk..",
];

export const fairyLightsHangingLeft: PixelGrid = [
  "........................",
  "KK......................",
  "..KKKK..................",
  "...H..KKK...............",
  "..HhH....KKK............",
  "..HhH.....H.KK..........",
  "...H.....HhH..KK........",
  ".........HhH....KK......",
  "..........H.....H.K.....",
  "...............HhH.K....",
  "...............HhH..K...",
  "................H....K..",
  ".....................HK.",
  "....................HhHK",
  "....................HhH.",
  ".....................H..",
  "........................",
];

export const fairyLightsHangingRight: PixelGrid = [
  "........................",
  "......................KK",
  "..................KKKK..",
  "...............KKK..H...",
  "............KKK....HhH..",
  "..........KK.H.....HhH..",
  "........KK..HhH.....H...",
  "......KK....HhH.........",
  ".....K.H.....H..........",
  "....K.HhH...............",
  "...K..HhH...............",
  "..K....H................",
  ".KH.....................",
  "KHhH....................",
  ".HhH....................",
  "..H.....................",
  "........................",
];
