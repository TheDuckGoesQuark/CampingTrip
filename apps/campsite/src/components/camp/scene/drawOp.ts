import type { GridName } from "./grids";

interface Drawn {
  readonly id: string;
  /** Art pixels: the top-left corner, or the centre of a patch. */
  readonly x: number;
  readonly y: number;
  /** How opaque it is drawn, where it is not wholly. */
  readonly alpha?: number;
}

/** A string of lit bulbs: how brightly they shine at this instant, and the row their light falls on. */
export interface Shine {
  readonly strength: number;
  readonly floor: number;
}

export type DrawOp =
  | (Drawn & { kind: "tiles"; grid: GridName; columns: number; rows: number; lit?: boolean })
  | (Drawn & { kind: "patch"; grid: GridName; radiusX: number; radiusY: number })
  | (Drawn & {
      kind: "grid";
      grid: GridName;
      flipped?: boolean;
      /** Drawn again over the dark, so it shines at night. */
      lit?: boolean;
      /** The share of its rows drawn, from the bottom up. */
      reveal?: number;
      /** Bulbs that glow at night, each at one of `BULBS`. */
      shine?: Shine;
    })
  | (Drawn & {
      kind: "person";
      sheet: "people" | "actions";
      row: number;
      frame: number;
      flipped?: boolean;
      /** A patch of the faces sheet drawn over the head, at this corner of the scene. */
      face?: { row: number; column: number; x: number; y: number };
    });
