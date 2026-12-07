import type { DrawOp } from "./drawOp";
import { type GridName, sizeOf } from "./grids";
import { type Point, SCENE, SKY } from "./layout";

const SUN: Point = { x: 150, y: 3 };
const MOON: Point = { x: 34, y: 4 };
/** Where each cloud starts, and how many milliseconds it takes to drift one art pixel. */
const CLOUDS: readonly { grid: GridName; x: number; y: number; msPerPixel: number }[] = [
  { grid: "cloudA", x: 40, y: 3, msPerPixel: 900 },
  { grid: "cloudB", x: 120, y: 11, msPerPixel: 1300 },
];
const STARS: readonly Point[] = [
  { x: 8, y: 3 },
  { x: 58, y: 10 },
  { x: 76, y: 3 },
  { x: 102, y: 14 },
  { x: 124, y: 5 },
  { x: 146, y: 12 },
  { x: 166, y: 4 },
  { x: 184, y: 15 },
];
const TWINKLE_MS = 700;
const RAIN_FRAME_MS = 130;
/** The rain is lit so it shows at night, and kept faint so it does not wash out the day. */
const RAIN_ALPHA = 0.6;
/** Milliseconds for the rain to fall one art pixel. */
const RAIN_MS_PER_PIXEL = 12;

const across = (grid: GridName) => Math.ceil(SCENE.width / sizeOf(grid).width);

/** A cloud's left edge at `clock`: it drifts right, and comes back in from the left once it is past. */
function drifted(start: number, width: number, msPerPixel: number, clock: number): number {
  const lap = SCENE.width + width;
  return ((((start + Math.floor(clock / msPerPixel)) % lap) + lap) % lap) - width;
}

/**
 * The sky band: a day sky that the night sky fades over as `night` goes from 0 to 1, the sun
 * setting behind the trees as the moon rises, and clouds the rain hides.
 */
export function skyOps(night: number, rain: number, clock: number): DrawOp[] {
  const day = 1 - night;
  const clear = 1 - rain;
  const ops: DrawOp[] = [
    { kind: "tiles", id: "sky", grid: "skyDay", x: 0, y: 0, columns: across("skyDay"), rows: 1 },
  ];
  if (night > 0) {
    ops.push({
      kind: "tiles",
      id: "skyNight",
      grid: "skyNight",
      x: 0,
      y: 0,
      columns: across("skyNight"),
      rows: 1,
      alpha: night,
    });
  }
  if (day * clear > 0) {
    const y = SUN.y + Math.round(night * SKY);
    ops.push({ kind: "grid", id: "sun", grid: "sun", x: SUN.x, y, alpha: day * clear });
  }
  if (night * clear > 0) {
    const beat = Math.floor(clock / TWINKLE_MS);
    STARS.forEach((star, index) => {
      const dim = (beat + index * 5) % 7 === 0 ? 0.35 : 1;
      const alpha = night * clear * dim;
      ops.push({ kind: "grid", id: `star${index}`, grid: "star", ...star, lit: true, alpha });
    });
    const y = MOON.y + Math.round(day * SKY);
    ops.push({
      kind: "grid",
      id: "moon",
      grid: "moon",
      x: MOON.x,
      y,
      lit: true,
      alpha: night * clear,
    });
  }
  if (day > 0) {
    CLOUDS.forEach(({ grid, x, y, msPerPixel }, index) => {
      const left = drifted(x, sizeOf(grid).width, msPerPixel, clock);
      ops.push({ kind: "grid", id: `cloud${index}`, grid, x: left, y, alpha: day });
    });
  }
  if (rain > 0) {
    ops.push({
      kind: "tiles",
      id: "rainCloud",
      grid: "rainCloud",
      x: 0,
      y: 0,
      columns: across("rainCloud"),
      rows: 1,
      alpha: rain,
    });
  }
  return ops;
}

/** Rain falling over the whole scene, in front of everything. */
export function rainOps(rain: number, clock: number): DrawOp[] {
  if (rain <= 0) return [];
  const grid = Math.floor(clock / RAIN_FRAME_MS) % 2 === 0 ? "rainA" : "rainB";
  const { height } = sizeOf(grid);
  const fallen = Math.floor(clock / RAIN_MS_PER_PIXEL) % height;
  return [
    {
      kind: "tiles",
      id: "rain",
      grid,
      x: 0,
      y: fallen - height,
      columns: across(grid),
      rows: Math.ceil(SCENE.height / height) + 1,
      alpha: RAIN_ALPHA * rain,
      lit: true,
    },
  ];
}
