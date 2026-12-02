import { CROWD_ROWS } from "../art/people";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The scene in art pixels: a whole number of forest tiles wide. */
export const SCENE = { width: 192, height: 192 } as const;

export const FOREST_TILE = 64;

/** Where the path leaves the forest, and where the bridge lands. */
export const PATH_X = 96;
export const FOREST_FOOT = 44;

export const STREAM_TOP = 48;
export const WIDE_TOP = 44;
/** Half a tile left of the edge, so one tile sits square under the path. */
export const WATER_LEFT = -16;
export const WATER_TILE = 32;
export const BRIDGE_LIFT = 2;
export const POND: Point = { x: 150, y: 54 };

export const TENT_BASE = 112;
export const TENT_LEFT = 12;
export const FRIEND_TENT_LEFT = 124;

/** A standing thing is placed by the middle of its bottom row. */
export const SPOTS = {
  fire: { x: 96, y: 134 },
  glow: { x: 96, y: 130 },
  pot: { x: 96, y: 128 },
  match: { x: 80, y: 137 },
  mokaCold: { x: 111, y: 139 },
  mokaOnFire: { x: 105, y: 133 },
  cups: { x: 90, y: 146 },
  moreCups: { x: 106, y: 150 },
  charredGuitar: { x: 96, y: 140 },
  guitar: { x: 40, y: 132 },
  axe: { x: 6, y: 126 },
  pile: { x: 21, y: 126 },
  shovel: { x: 183, y: 100 },
  berries: { x: 150, y: 126 },
  heap: { x: 84, y: 120 },
  seatLeft: { x: 84, y: 166 },
  seatRight: { x: 110, y: 170 },
} as const satisfies Record<string, Point>;

export const HOMES = {
  jordan: { x: 62, y: 132 },
  friend: { x: 130, y: 132 },
  cat: { x: 76, y: 147 },
  goose: { x: 170, y: 129 },
  gooseByFire: { x: 122, y: 149 },
} as const satisfies Record<string, Point>;

export const LIGHTS_TILE = 24;
export const LIGHTS = {
  tent: { x: 12, y: 84, tiles: 2 },
  between: { x: 36, y: 76, tiles: 5 },
  top: { x: 0, y: 63, tiles: 8 },
  bottom: { x: 0, y: 183, tiles: 8 },
} as const;

const CROWD_SLOTS: readonly Point[] = [
  { x: 74, y: 122 },
  { x: 118, y: 122 },
  { x: 30, y: 164 },
  { x: 162, y: 164 },
  { x: 12, y: 166 },
  { x: 180, y: 166 },
  { x: 48, y: 168 },
  { x: 144, y: 168 },
  { x: 89, y: 120 },
  { x: 104, y: 120 },
  { x: 10, y: 189 },
  { x: 182, y: 189 },
  { x: 28, y: 190 },
  { x: 164, y: 190 },
  { x: 46, y: 189 },
  { x: 146, y: 189 },
  { x: 64, y: 190 },
  { x: 128, y: 190 },
];

/** Where each of the crowd stands: a horseshoe round the fire, open towards the viewer. */
export const CROWD = CROWD_ROWS.map((row, index) => ({
  id: `crowd${index}`,
  row,
  at: CROWD_SLOTS[index % CROWD_SLOTS.length],
}));

const OFF_LEFT = -20;
const OFF_RIGHT = SCENE.width + 20;

export function edgeFor(at: Point): Point {
  return { x: at.x < SCENE.width / 2 ? OFF_LEFT : OFF_RIGHT, y: at.y };
}

export const PATHS = {
  arrive: [{ x: OFF_LEFT, y: HOMES.jordan.y }, HOMES.jordan],
  forestAndBack: [
    HOMES.jordan,
    { x: PATH_X, y: 104 },
    { x: PATH_X, y: FOREST_FOOT },
    { x: PATH_X, y: 104 },
    HOMES.jordan,
  ],
  digAndBack: [HOMES.jordan, { x: 104, y: 74 }, { x: 150, y: 72 }, { x: 104, y: 74 }, HOMES.jordan],
  catArrives: [{ x: OFF_LEFT, y: HOMES.cat.y }, HOMES.cat],
  friendArrives: [{ x: OFF_RIGHT, y: HOMES.friend.y }, HOMES.friend],
  gooseArrives: [{ x: OFF_RIGHT, y: HOMES.goose.y }, HOMES.goose],
  gooseToFire: [HOMES.goose, { x: 150, y: HOMES.gooseByFire.y }, HOMES.gooseByFire],
} as const satisfies Record<string, readonly Point[]>;
