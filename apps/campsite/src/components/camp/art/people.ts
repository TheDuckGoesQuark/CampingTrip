// The people are a PNG sheet, not palette grids: one row per person, one cell per frame.
export const PEOPLE_SHEET = "/images/camp/people.png";

// Every figure is centred in its cell with its feet on the bottom row.
export const PERSON_CELL = { width: 32, height: 48 } as const;

export const PERSON_FRAMES = ["standing", "walkA", "walkB"] as const;

// A fourth column that only the jordan row fills: standing with the guitar.
export const JORDAN_GUITAR_FRAME = 3;

export const PERSON_ROWS = { jordan: 0, friend: 1 } as const;

export const CROWD_ROWS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] as const;
