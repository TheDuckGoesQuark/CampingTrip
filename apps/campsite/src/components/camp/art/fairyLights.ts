import type { PixelGrid } from "./types";

// One sag of the string: the grid tiles left to right.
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
