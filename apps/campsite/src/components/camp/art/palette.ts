export const TRANSPARENT = ".";

export const PALETTE = {
  k: "#0a0606", // outline
  K: "#2a1a1c", // soft black: cat fur, shadow
  b: "#4f302b", // bark shadow
  B: "#7a4740", // bark dark
  w: "#ab7258", // bark
  W: "#d28a5c", // wood
  t: "#f3c08b", // cut wood
  c: "#f1e1cb", // cream
  g: "#15373c", // foliage deepest
  G: "#27524c", // foliage dark
  m: "#4e6f3e", // foliage shade
  M: "#679846", // foliage
  l: "#91ad49", // grass
  L: "#d5e253", // foliage highlight
  s: "#6c5b54", // stone shadow
  S: "#a28e80", // stone
  e: "#b8aa89", // earth, stone light
  A: "#d3c2a5", // earth highlight
  d: "#245b64", // water deep
  n: "#3e83b0", // water shade
  v: "#58abfc", // water
  V: "#c1dbfc", // water shimmer
  x: "#f9ebe9", // white
  r: "#ba464e", // red
  R: "#f88276", // salmon
  o: "#ef6a35", // orange
  O: "#f8af4a", // amber
  y: "#fad480", // pale yellow
  h: "#b7a0af", // grey light
  H: "#635960", // grey
  p: "#3f2e3a", // grey dark
} as const;

export type PaletteKey = keyof typeof PALETTE;
