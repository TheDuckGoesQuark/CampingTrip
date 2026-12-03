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
  firePit: { x: 96, y: 139 },
  glow: { x: 96, y: 130 },
  pot: { x: 96, y: 128 },
  grill: { x: 108, y: 136 },
  match: { x: 87, y: 141 },
  mokaCold: { x: 106, y: 148 },
  charredGuitar: { x: 96, y: 140 },
  guitar: { x: 46, y: 136 },
  axe: { x: 9, y: 126 },
  axeLeaning: { x: 10, y: 127 },
  pile: { x: 21, y: 126 },
  bigLog: { x: 30, y: 139 },
  shovel: { x: 183, y: 100 },
  berries: { x: 150, y: 126 },
  heap: { x: 84, y: 120 },
  coil: { x: 154, y: 150 },
  logLeft: { x: 64, y: 151 },
  logRight: { x: 128, y: 151 },
  forest: { x: PATH_X, y: FOREST_FOOT },
  forestPath: { x: PATH_X, y: 104 },
  tentDoor: { x: 48, y: 116 },
  byPile: { x: 40, y: 128 },
} as const satisfies Record<string, Point>;

/** Where people sit, outermost first. A seated frame sits back of its middle, legs towards the fire. */
export const SEATS = {
  left: [
    { x: 60, y: 146 },
    { x: 78, y: 146 },
  ],
  right: [
    { x: 132, y: 146 },
    { x: 114, y: 146 },
  ],
} as const;

export const CUPS: readonly Point[] = [
  { x: 40, y: 152 },
  { x: 152, y: 152 },
  { x: 82, y: 158 },
  { x: 112, y: 162 },
];

export const HOMES = {
  jordan: { x: 68, y: 134 },
  friend: { x: 124, y: 134 },
  cat: { x: 96, y: 160 },
  goose: { x: 170, y: 129 },
  gooseByFire: { x: 122, y: 164 },
  friendStanding: { x: 156, y: 147 },
  catStroked: { x: 117, y: 147 },
} as const satisfies Record<string, Point>;

export const LIGHTS_TILE = 24;
export const LIGHTS = {
  tent: { x: 12, y: 84, tiles: 2 },
  between: { x: 36, y: 76, tiles: 5 },
  top: { x: 0, y: 63, tiles: 8 },
  bottom: { x: 0, y: 183, tiles: 8 },
} as const;

/**
 * Where each of the crowd rests, in the order of `CROWD_ROWS`. Nobody stands behind the fire, where
 * the notes rise, or with their head in a string of lights or their feet over the wood pile, the
 * axe or a mug: whatever is lit is drawn over everyone at night.
 */
const CROWD_SLOTS: readonly (Point & { seated?: boolean; mug?: boolean })[] = [
  { x: 28, y: 190 },
  { x: 155, y: 192 },
  // A row behind the player, whose guitar is then drawn over this one's knees and not under them.
  { x: 80, y: 145, seated: true },
  { x: 97, y: 192 },
  { ...SEATS.right[0], seated: true },
  { x: 20, y: 170 },
  { x: 10, y: 192 },
  { x: 164, y: 131, mug: true },
  { x: 60, y: 128, mug: true },
  { x: 46, y: 192 },
  { x: 174, y: 166 },
  { x: 124, y: 128, mug: true },
  { x: 189, y: 192 },
  { x: 64, y: 190, mug: true },
  { x: 144, y: 128 },
  { x: 172, y: 190, mug: true },
  { x: 182, y: 142 },
  { x: 138, y: 190, mug: true },
];

export const CROWD = CROWD_ROWS.map((row, index) => ({
  id: `crowd${index}`,
  row,
  ...CROWD_SLOTS[index % CROWD_SLOTS.length],
}));

export const OFF_LEFT = -20;
export const OFF_RIGHT = SCENE.width + 20;

/** The point just off the nearer side of the scene, level with `at`. */
export function edgeFor(at: Point): Point {
  return { x: at.x < SCENE.width / 2 ? OFF_LEFT : OFF_RIGHT, y: at.y };
}
