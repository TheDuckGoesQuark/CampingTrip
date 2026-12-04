import { CROWD_ROWS } from "../art/people";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The scene in art pixels: a whole number of forest tiles wide. */
export const SCENE = { width: 192, height: 192 } as const;

/** The band of sky across the top: the ground starts below it, so every place on it is `SKY + y`. */
export const SKY = 24;

export const FOREST_TILE = 64;

/** Where the path leaves the forest, and where the bridge lands. */
export const PATH_X = 96;
export const FOREST_FOOT = SKY + 44;

export const STREAM_TOP = SKY + 48;
export const WIDE_TOP = SKY + 44;
/** Half a tile left of the edge, so one tile sits square under the path. */
export const WATER_LEFT = -16;
export const WATER_TILE = 32;
export const BRIDGE_LIFT = 2;
/** The course the water takes across the scene, a row of tiles from `WATER_LEFT`. */
export const COURSE_TILES = Math.ceil((SCENE.width - WATER_LEFT) / WATER_TILE);
export const POND: Point = { x: 150, y: SKY + 54 };
/** The first of the two course tiles the pond lies across once it has filled. */
export const POND_TILE = 4;
/** The top left of the pond as it lies in the course, over tiles `POND_TILE` and the next. */
export const POND_IN_THE_COURSE: Point = { x: WATER_LEFT + POND_TILE * WATER_TILE, y: SKY + 47 };

export const TENT_BASE = SKY + 112;
export const TENT_LEFT = 12;
export const FRIEND_TENT_LEFT = 124;

/** The middle of the wood pile's bottom row: what leans on it or lies by it is placed from here. */
const PILE: Point = { x: 26, y: SKY + 126 };

/** A standing thing is placed by the middle of its bottom row. */
export const SPOTS = {
  fire: { x: 96, y: SKY + 134 },
  firePit: { x: 96, y: SKY + 139 },
  glow: { x: 96, y: SKY + 130 },
  pot: { x: 96, y: SKY + 128 },
  grill: { x: 108, y: SKY + 136 },
  match: { x: 87, y: SKY + 141 },
  mokaCold: { x: 106, y: SKY + 148 },
  charredGuitar: { x: 86, y: SKY + 136 },
  guitar: { x: 46, y: SKY + 136 },
  axe: { x: 9, y: SKY + 126 },
  axeLeaning: { x: PILE.x - 13, y: PILE.y + 1 },
  pile: PILE,
  bigLog: { x: PILE.x + 4, y: PILE.y + 13 },
  shovel: { x: 183, y: SKY + 100 },
  berries: { x: 150, y: SKY + 126 },
  heap: { x: 84, y: SKY + 120 },
  coil: { x: 154, y: SKY + 150 },
  logLeft: { x: 64, y: SKY + 151 },
  logRight: { x: 128, y: SKY + 151 },
  forest: { x: PATH_X, y: FOREST_FOOT },
  forestPath: { x: PATH_X, y: SKY + 104 },
  tentDoor: { x: 48, y: SKY + 116 },
  byPile: { x: PILE.x + 20, y: PILE.y + 2 },
  /** Behind the tent's right shoulder: clear of the way to the forest and of anyone resting by the tent. */
  backpack: { x: 72, y: SKY + 86 },
} as const satisfies Record<string, Point>;

/** The brambles, by their feet: two at the forest's edge either side of the path, one by the camp. */
export const BUSHES = {
  bushForest0: { x: PATH_X - 24, y: SKY + 47 },
  bushForest1: { x: PATH_X + 24, y: SKY + 47 },
  bushNear: { x: 182, y: SKY + 82 },
} as const satisfies Record<string, Point>;

/**
 * Where each small log lies in the pile, in the order it fills: the middle of the log's bottom
 * row. `PILE_SLOTS[smallLogsOf(camp) - 1]` is the log the camp's latest trip added.
 */
export const PILE_SLOTS: readonly Point[] = [
  { x: PILE.x - 8, y: PILE.y },
  { x: PILE.x, y: PILE.y },
  { x: PILE.x + 8, y: PILE.y },
  { x: PILE.x - 4, y: PILE.y - 6 },
  { x: PILE.x + 4, y: PILE.y - 6 },
  { x: PILE.x, y: PILE.y - 11 },
];

/**
 * Where people sit, outermost first. A seated frame sits back of its middle, legs towards the fire.
 * The seat beside the player is a row behind his, so his guitar is drawn over her knees.
 */
export const SEATS = {
  left: [
    { x: 60, y: SKY + 146 },
    { x: 78, y: SKY + 145 },
  ],
  right: [
    { x: 132, y: SKY + 146 },
    { x: 110, y: SKY + 146 },
  ],
} as const;

export const CUPS: readonly Point[] = [
  { x: 40, y: SKY + 152 },
  { x: 152, y: SKY + 152 },
  { x: 82, y: SKY + 158 },
  { x: 112, y: SKY + 162 },
];

export const HOMES = {
  jordan: { x: 68, y: SKY + 134 },
  friend: { x: 124, y: SKY + 134 },
  cat: { x: 96, y: SKY + 160 },
  goose: { x: 170, y: SKY + 129 },
  gooseByFire: { x: 122, y: SKY + 164 },
  /** The camp end of the bridge, on the path. */
  gooseOnGuard: { x: PATH_X, y: SKY + 74 },
  /** Between the two on the right log, a row in front so neither's legs cover it. */
  catStroked: { x: 121, y: SKY + 149 },
} as const satisfies Record<string, Point>;

/**
 * Where he stands the guitar when he leaves it, from his feet: against the fire's edge when he
 * stands by it, which is where `charredGuitar` is, and by the end of his log when he sits.
 */
export const GUITAR_ASIDE = {
  standing: {
    dx: SPOTS.charredGuitar.x - HOMES.jordan.x,
    dy: SPOTS.charredGuitar.y - HOMES.jordan.y,
  },
  seated: { dx: 20, dy: 6 },
} as const;

export const LIGHTS_TILE = 24;
/** Each run of lights, with `floor` the row of ground its light falls on at night. */
export const LIGHTS = {
  tent: { x: 12, y: SKY + 84, tiles: 2, floor: TENT_BASE + 3 },
  between: { x: 36, y: SKY + 76, tiles: 5, floor: TENT_BASE + 4 },
  top: { x: 0, y: SKY + 63, tiles: 8, floor: SKY + 78 },
  bottom: { x: 0, y: SKY + 160, tiles: 8, floor: SKY + 166 },
} as const;

/** The middles of the bulbs in one tile of `fairyLightsLit`, from its top left. */
export const BULBS: readonly Point[] = [
  { x: 3, y: 5 },
  { x: 10, y: 6 },
  { x: 15, y: 6 },
  { x: 21, y: 5 },
];

/**
 * Where each of the crowd rests, in the order of `CROWD_ROWS`. Nobody stands behind the fire, where
 * the notes rise, or with their head in a string of lights or their feet over the wood pile, the
 * axe or a mug, and nobody stands in front of the logs, where they would hide who sits there.
 */
const CROWD_SLOTS: readonly (Point & { seated?: boolean; mug?: boolean })[] = [
  { x: 8, y: SKY + 170 },
  { x: 190, y: SKY + 164 },
  { ...SEATS.right[1], seated: true },
  { x: 176, y: SKY + 118 },
  { ...SEATS.right[0], seated: true },
  { x: 24, y: SKY + 170 },
  { x: 24, y: SKY + 118 },
  { x: 164, y: SKY + 131, mug: true },
  { x: 60, y: SKY + 128, mug: true },
  { x: 190, y: SKY + 128 },
  { x: 174, y: SKY + 166 },
  { x: 124, y: SKY + 128, mug: true },
  { x: 4, y: SKY + 124 },
  { x: 52, y: SKY + 131, mug: true },
  { x: 144, y: SKY + 128 },
  { x: 166, y: SKY + 154, mug: true },
  { x: 182, y: SKY + 142 },
  { x: 136, y: SKY + 131, mug: true },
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
