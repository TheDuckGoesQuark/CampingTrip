// The people are PNG sheets, not palette grids. Three sheets share one row order for people:
// PEOPLE_SHEET holds whole-body frames, ACTIONS_SHEET the wider action frames of the three
// named people, FACES_SHEET small patches drawn over a head to change its expression.
export const PEOPLE_SHEET = "/images/camp/people.png";
export const ACTIONS_SHEET = "/images/camp/people-actions.png";
export const FACES_SHEET = "/images/camp/people-faces.png";

// Every figure is centred in its cell with its feet on the bottom row.
export const PERSON_CELL = { width: 32, height: 48 } as const;

export const PERSON_FRAMES = ["standing", "walkA", "walkB"] as const;

// A fourth column that only the jordan row fills: standing with a small guitar.
// JORDAN_ACTIONS.guitar is the full-size one.
export const JORDAN_GUITAR_FRAME = 3;

// Seated on a log: legs forward, feet still on the bottom row, everything above the hips
// lowered by SEATED_DROP. The seat needs its top SEAT_HEIGHT pixels above the feet,
// under the left half of the cell.
export const SEATED_FRAME = 4;
export const SEATED_DROP = 6;
export const SEAT_HEIGHT = 5;

// Standing with a mug in the far hand. Only MUG_ROWS fill this column.
export const MUG_FRAME = 5;

export const PERSON_ROWS = { jordan: 0, friend: 1, catFriend: 6 } as const;

export const CROWD_ROWS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] as const;

export const SEATED_ROWS = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
] as const;

export const MUG_ROWS = [0, 1, 9, 10, 13, 15, 17, 19] as const;

// An action cell is a person cell with a margin: the standing figure would sit at
// ACTION_INSET inside it, so both kinds of cell line up when drawn feet to feet, centred.
export const ACTION_CELL = { width: 48, height: 56 } as const;
export const ACTION_INSET = { x: 8, y: 8 } as const;

export const ACTION_ROWS = { jordan: 0, friend: 1, catFriend: 2 } as const;

// `head` is how far the head sits from where it is in the standing frame.
export type ActionFrame = { column: number; head: { x: number; y: number } };

export const JORDAN_ACTIONS = {
  carryLog: [
    { column: 0, head: { x: 0, y: 0 } },
    { column: 1, head: { x: 0, y: 0 } },
  ],
  setDown: [
    { column: 2, head: { x: 5, y: 3 } },
    { column: 3, head: { x: 7, y: 8 } },
  ],
  axe: [
    { column: 4, head: { x: 0, y: 0 } },
    { column: 5, head: { x: 2, y: 2 } },
  ],
  dig: [
    { column: 6, head: { x: 2, y: 2 } },
    { column: 7, head: { x: 0, y: 0 } },
  ],
  crouch: [
    { column: 8, head: { x: 1, y: 9 } },
    { column: 9, head: { x: 1, y: 9 } },
  ],
  guitar: [
    { column: 10, head: { x: 0, y: 0 } },
    { column: 11, head: { x: 0, y: 0 } },
  ],
  guitarSeated: [
    { column: 12, head: { x: 0, y: 6 } },
    { column: 13, head: { x: 0, y: 6 } },
  ],
  mug: [{ column: 14, head: { x: 0, y: 0 } }],
  wave: [
    { column: 15, head: { x: 0, y: 0 } },
    { column: 16, head: { x: 0, y: 0 } },
  ],
  startled: [{ column: 17, head: { x: -2, y: -1 } }],
  carryBig: [
    { column: 18, head: { x: 2, y: 2 } },
    { column: 19, head: { x: 2, y: 2 } },
  ],
  carryShovel: [
    { column: 20, head: { x: 0, y: 0 } },
    { column: 21, head: { x: 0, y: 0 } },
  ],
  pickUp: [
    { column: 22, head: { x: 5, y: 10 } },
    { column: 23, head: { x: 0, y: 0 } },
  ],
  carryAxe: [
    { column: 24, head: { x: 0, y: 0 } },
    { column: 25, head: { x: 0, y: 0 } },
  ],
  walkPack: [
    { column: 26, head: { x: 0, y: 0 } },
    { column: 27, head: { x: 0, y: 0 } },
  ],
  standPack: [{ column: 28, head: { x: 0, y: 0 } }],
  rummage: [
    { column: 29, head: { x: 2, y: 9 } },
    { column: 30, head: { x: 2, y: 10 } },
  ],
  liftOut: [{ column: 31, head: { x: 0, y: 0 } }],
} as const satisfies Record<string, readonly ActionFrame[]>;

// The second mug frame is the sip: the mug hides hair beside the face, never the face.
export const FRIEND_ACTIONS = {
  carryLights: [
    { column: 0, head: { x: 0, y: 0 } },
    { column: 1, head: { x: 0, y: 0 } },
  ],
  hangLights: [
    { column: 2, head: { x: 0, y: 0 } },
    { column: 3, head: { x: 0, y: 0 } },
  ],
  clap: [
    { column: 4, head: { x: 0, y: 0 } },
    { column: 5, head: { x: 0, y: 0 } },
  ],
  stir: [
    { column: 6, head: { x: 0, y: 8 } },
    { column: 7, head: { x: 0, y: 8 } },
  ],
  mug: [
    { column: 8, head: { x: 0, y: 0 } },
    { column: 9, head: { x: 0, y: 0 } },
  ],
  laugh: [{ column: 10, head: { x: -1, y: 0 } }],
  carryBig: [
    { column: 11, head: { x: 1, y: 1 } },
    { column: 12, head: { x: 1, y: 1 } },
  ],
} as const satisfies Record<string, readonly ActionFrame[]>;

// The seated pair keeps the SEATED_FRAME body and moves the near arm.
export const CAT_FRIEND_ACTIONS = {
  strokeCrouch: [
    { column: 0, head: { x: 0, y: 9 } },
    { column: 1, head: { x: 0, y: 9 } },
  ],
  strokeSeated: [
    { column: 2, head: { x: 0, y: 6 } },
    { column: 3, head: { x: 0, y: 6 } },
  ],
} as const satisfies Record<string, readonly ActionFrame[]>;

// One row per person, one column per expression. A patch holds only the pixels that differ
// from the neutral face, so drawing none of them is the neutral expression.
export const FACE_CELL = { width: 12, height: 12 } as const;

export const FACE_FRAMES = [
  "blink",
  "smile",
  "talkA",
  "talkB",
  "laughA",
  "laughB",
  "surprised",
] as const;

// The crowd rows fill these and leave the rest of their row empty.
export const CROWD_FACE_FRAMES = ["blink", "smile"] as const;

// Where a face patch goes inside a person cell, indexed by row. Add the frame's head offset
// (SEATED_DROP down for SEATED_FRAME), and ACTION_INSET when the body is an action cell.
export const FACE_OFFSETS: readonly { x: number; y: number }[] = [
  { x: 16, y: 11 },
  { x: 15, y: 11 },
  { x: 16, y: 13 },
  { x: 16, y: 13 },
  { x: 15, y: 13 },
  { x: 16, y: 13 },
  { x: 15, y: 12 },
  { x: 16, y: 14 },
  { x: 16, y: 13 },
  { x: 15, y: 12 },
  { x: 15, y: 12 },
  { x: 15, y: 13 },
  { x: 15, y: 13 },
  { x: 15, y: 12 },
  { x: 13, y: 13 },
  { x: 16, y: 13 },
  { x: 15, y: 13 },
  { x: 16, y: 14 },
  { x: 16, y: 14 },
  { x: 14, y: 13 },
];
