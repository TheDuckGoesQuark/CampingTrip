/**
 * A simplified model of GROW Cube's pot, fire and forest. Every guard reads the
 * world as it stood before anyone moved, so the order the edges run in a turn
 * can never change the outcome.
 */

export const STATIONS = {
  pot: ["absent", "vase", "onFire", "tea", "smashed"],
  fire: ["absent", "small", "smoulder", "big"],
  forest: ["absent", "sprout", "bloom"],
} as const;

export type Train = keyof typeof STATIONS;
export type Station<T extends Train> = (typeof STATIONS)[T][number];
export type World = { readonly [T in Train]: Station<T> };

export const TRAINS = Object.keys(STATIONS) as Train[];

export const NAMES: { readonly [T in Train]: Record<Station<T>, string> } = {
  pot: {
    absent: "not placed",
    vase: "vase",
    onFire: "on the fire",
    tea: "brewing tea",
    smashed: "smashed",
  },
  fire: {
    absent: "not placed",
    small: "small",
    smoulder: "smouldering",
    big: "big",
  },
  forest: { absent: "not placed", sprout: "sprout", bloom: "in bloom" },
};

export const nameOf = (train: Train, station: string): string =>
  (NAMES[train] as Record<string, string>)[station];

export const DEAD_ENDS: { readonly [T in Train]: readonly Station<T>[] } = {
  pot: ["smashed"],
  fire: ["big"],
  forest: [],
};

export const isDeadEnd = (train: Train, station: string): boolean =>
  (DEAD_ENDS[train] as readonly string[]).includes(station);

export interface Guard {
  readonly reads: Train;
  readonly op: "===" | "!==";
  readonly station: string;
}

const is = <T extends Train>(reads: T, station: Station<T>): Guard => ({
  reads,
  op: "===",
  station,
});
const isNot = <T extends Train>(reads: T, station: Station<T>): Guard => ({
  reads,
  op: "!==",
  station,
});

export const holds = (guard: Guard, world: World): boolean =>
  (world[guard.reads] === guard.station) === (guard.op === "===");

export const expressionOf = (guard: Guard): string =>
  `${guard.reads} ${guard.op} "${guard.station}"`;

export interface Edge<T extends Train> {
  readonly from: Station<T>;
  readonly to: Station<T>;
  readonly when?: Guard;
}

/** Edges out of one station are tried in order; the first whose guard holds wins. */
export const TRACKS: { readonly [T in Train]: readonly Edge<T>[] } = {
  pot: [
    { from: "vase", to: "onFire", when: is("fire", "small") },
    { from: "vase", to: "smashed", when: is("fire", "big") },
    { from: "onFire", to: "tea", when: isNot("forest", "absent") },
  ],
  fire: [
    { from: "small", to: "smoulder", when: isNot("pot", "onFire") },
    { from: "smoulder", to: "big", when: isNot("pot", "onFire") },
  ],
  forest: [{ from: "sprout", to: "bloom" }],
};

export const edgesOf = (train: Train): readonly Edge<Train>[] => TRACKS[train];

export const emptyWorld: World = { pot: "absent", fire: "absent", forest: "absent" };

export const finalWorld: World = { pot: "tea", fire: "smoulder", forest: "bloom" };

export interface Move {
  readonly train: Train;
  readonly from: string;
  readonly to: string;
  readonly guard?: string;
}

export function nextMove(train: Train, world: World): Move | null {
  const at: string = world[train];
  const edge = edgesOf(train).find((e) => e.from === at && (!e.when || holds(e.when, world)));
  return edge
    ? { train, from: at, to: edge.to, guard: edge.when && expressionOf(edge.when) }
    : null;
}

export interface Turn {
  readonly item: Train;
  readonly arrived: World;
  readonly world: World;
  readonly moves: readonly Move[];
}

export function place(world: World, item: Train): Turn {
  const arrived = { ...world, [item]: STATIONS[item][1] } as World;
  const moves = TRAINS.flatMap((train) => nextMove(train, arrived) ?? []);
  const next = Object.assign({}, arrived, ...moves.map((m) => ({ [m.train]: m.to }))) as World;
  return { item, arrived, world: next, moves };
}

export function play(order: readonly Train[]): Turn[] {
  const turns: Turn[] = [];
  let world = emptyWorld;
  for (const item of order) {
    const turn = place(world, item);
    turns.push(turn);
    world = turn.world;
  }
  return turns;
}

export function legsOf(turn: Turn): Move[] {
  return [{ train: turn.item, from: "absent", to: turn.arrived[turn.item] }, ...turn.moves];
}
