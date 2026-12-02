import { JORDAN_GUITAR_FRAME, PERSON_CELL, PERSON_ROWS } from "../art/people";
import { apply, type Camp, guards, logsOf, type StateOf } from "../engine/rules";
import { along, type Playing } from "./animation";
import { type GridName, sizeOf } from "./grids";
import {
  BRIDGE_LIFT,
  CROWD,
  FOREST_TILE,
  FRIEND_TENT_LEFT,
  HOMES,
  LIGHTS,
  LIGHTS_TILE,
  PATH_X,
  type Point,
  POND,
  SCENE,
  SPOTS,
  STREAM_TOP,
  TENT_BASE,
  TENT_LEFT,
  WATER_LEFT,
  WATER_TILE,
  WIDE_TOP,
} from "./layout";

interface Drawn {
  readonly id: string;
  /** Art pixels: the top-left corner, or the centre of a patch. */
  readonly x: number;
  readonly y: number;
}

export type DrawOp =
  | (Drawn & { kind: "tiles"; grid: GridName; columns: number; rows: number })
  | (Drawn & { kind: "patch"; grid: GridName; radiusX: number; radiusY: number })
  | (Drawn & {
      kind: "grid";
      grid: GridName;
      flipped?: boolean;
      /** Drawn again over the dark, so it shines at night. */
      lit?: boolean;
      /** The share of its rows drawn, from the bottom up. */
      reveal?: number;
    })
  | (Drawn & { kind: "person"; row: number; frame: number; flipped?: boolean });

export interface Scene {
  /** Back to front. */
  readonly ops: readonly DrawOp[];
  /** From 0 in daylight to 1 at night. */
  readonly night: number;
  readonly glow: (Point & { radius: number }) | null;
}

/** Milliseconds per frame of anything that flickers, shimmers or steams. */
export const FRAME_MS = 380;
const STEP_MS = 150;
const BLINK_MS = 90;
const BLINK_FOR_MS = 540;
const RAISED_BY = 0.6;

type Look = { grid: GridName } | { row: number; frame: number };

interface Member {
  readonly id: string;
  readonly at: Point;
  readonly flipped: boolean;
  readonly rest: Look;
  readonly walk: readonly [Look, Look];
}

interface Standing {
  readonly op: DrawOp;
  /** The row its feet are on: lower down the scene is nearer the viewer. */
  readonly depth: number;
}

function stand(
  id: string,
  grid: GridName,
  at: Point,
  { depth = at.y, ...extra }: { lit?: boolean; flipped?: boolean; depth?: number } = {},
): Standing {
  const { width, height } = sizeOf(grid);
  return {
    op: { kind: "grid", id, grid, x: Math.round(at.x - width / 2), y: at.y - height, ...extra },
    depth,
  };
}

function pose(member: Member, look: Look, at: Point, flipped: boolean): Standing {
  if ("grid" in look) return stand(member.id, look.grid, at, { flipped });
  const x = Math.round(at.x - PERSON_CELL.width / 2);
  const y = at.y - PERSON_CELL.height;
  return {
    op: { kind: "person", id: member.id, row: look.row, frame: look.frame, x, y, flipped },
    depth: at.y,
  };
}

function person(row: number): Pick<Member, "rest" | "walk"> {
  return {
    rest: { row, frame: 0 },
    walk: [
      { row, frame: 1 },
      { row, frame: 2 },
    ],
  };
}

const VOICES: Partial<Record<StateOf<"guitar">, number>> = { heard: 2, shared: 3, gathering: 4 };

const is = <T extends string>(state: T, ...states: T[]) => states.includes(state);

function playsGuitar(camp: Camp): boolean {
  return is(camp.items.guitar, "sad", "heard", "shared", "gathering");
}

/** Everyone in the camp, where they stand when nothing is happening. */
function castOf(camp: Camp): Member[] {
  const { items } = camp;
  const cast: Member[] = [];
  if (items.tent !== "unplaced") {
    const jordan = person(PERSON_ROWS.jordan);
    const rest = playsGuitar(camp) ? { row: PERSON_ROWS.jordan, frame: JORDAN_GUITAR_FRAME } : null;
    cast.push({
      id: "jordan",
      at: HOMES.jordan,
      flipped: false,
      ...jordan,
      rest: rest ?? jordan.rest,
    });
  }
  if (guards.friendHere.test(camp)) {
    cast.push({ id: "friend", at: HOMES.friend, flipped: true, ...person(PERSON_ROWS.friend) });
  }
  if (guards.fireBurning.test(camp)) {
    cast.push({
      id: "cat",
      at: HOMES.cat,
      flipped: false,
      rest: { grid: guards.night.test(camp) ? "catAsleep" : "catSitting" },
      walk: [{ grid: "catWalkA" }, { grid: "catWalkB" }],
    });
  }
  if (guards.gooseHere.test(camp)) {
    const fed = items.berries !== "goose";
    cast.push({
      id: "goose",
      at: items.berries === "gooseByFire" ? HOMES.gooseByFire : HOMES.goose,
      flipped: true,
      rest: { grid: fed ? "gooseBerries" : "goose" },
      walk: fed
        ? [{ grid: "gooseBerriesWalkA" }, { grid: "gooseBerriesWalkB" }]
        : [{ grid: "gooseWalkA" }, { grid: "gooseWalkB" }],
    });
  }
  if (guards.crowdHere.test(camp)) {
    for (const member of CROWD) {
      const flipped = member.at.x > SCENE.width / 2;
      cast.push({ id: member.id, at: member.at, flipped, ...person(member.row) });
    }
  }
  return cast;
}

function ground(camp: Camp, frame: number): DrawOp[] {
  const { items } = camp;
  const shimmer = frame === 0 ? "A" : "B";
  const ops: DrawOp[] = [
    { kind: "tiles", id: "grass", grid: "grass", x: 0, y: 0, columns: 12, rows: 12 },
  ];

  if (is(items.tent, "circle", "twoTents", "full")) {
    const full = items.tent === "full";
    ops.push({
      kind: "patch",
      id: "circle",
      grid: "earth",
      x: SPOTS.fire.x,
      y: SPOTS.fire.y + 4,
      radiusX: full ? 62 : 36,
      radiusY: full ? 30 : 16,
    });
  }

  const pathAt = Math.floor(PATH_X / FOREST_TILE);
  for (let tile = 0; tile * FOREST_TILE < SCENE.width; tile++) {
    const grid = tile === pathAt ? "forestEdgePath" : "forestEdge";
    ops.push({ kind: "grid", id: `forest${tile}`, grid, x: tile * FOREST_TILE, y: 0 });
  }

  if (items.shovel === "bowl" || items.shovel === "pond") {
    const grid = `river${items.shovel === "bowl" ? "Bowl" : "Pond"}${shimmer}` as const;
    const { width, height } = sizeOf(grid);
    const x = Math.round(POND.x - width / 2);
    ops.push({ kind: "grid", id: "water", grid, x, y: Math.round(POND.y - height / 2) });
  }
  const wide = is(items.shovel, "wide", "strandedWide");
  if (wide || is(items.shovel, "stream", "strandedStream")) {
    const top = wide ? WIDE_TOP : STREAM_TOP;
    const columns = Math.ceil((SCENE.width - WATER_LEFT) / WATER_TILE);
    const grid = `river${wide ? "Wide" : "Stream"}${shimmer}` as const;
    ops.push({ kind: "tiles", id: "water", grid, x: WATER_LEFT, y: top, columns, rows: 1 });
    if (guards.forestReachable.test(camp)) {
      const bridge = wide ? "bridgeWide" : "bridgeStream";
      const x = PATH_X - WATER_TILE / 2;
      ops.push({ kind: "grid", id: "bridge", grid: bridge, x, y: top - BRIDGE_LIFT });
    }
  }
  return ops;
}

function woodPile(logs: number): Standing[] {
  const { width } = sizeOf("log");
  const left = SPOTS.pile;
  const right = { x: left.x + width + 1, y: left.y };
  const column = (id: string, at: Point, count: number): Standing[] => {
    if (count >= 3) return [stand(id, "woodPile", at)];
    const upper = { x: at.x + 1, y: at.y - 4 };
    return [stand(`${id}a`, "log", at), stand(`${id}b`, "log", upper)].slice(0, count);
  };
  const top = { x: (left.x + right.x) / 2, y: left.y - 9 };
  return [
    ...column("pile0", left, Math.min(logs, 3)),
    ...column("pile1", right, Math.min(Math.max(logs - 3, 0), 3)),
    ...(logs > 6 ? [stand("pile2", "log", top)] : []),
  ];
}

function lightsOn(run: keyof typeof LIGHTS, grid: GridName, lit: boolean): Standing[] {
  const { x, y, tiles } = LIGHTS[run];
  const { height } = sizeOf(grid);
  return Array.from({ length: tiles }, (_, tile) => ({
    op: { kind: "grid", id: `lights-${run}${tile}`, grid, x: x + tile * LIGHTS_TILE, y, lit },
    depth: run === "bottom" ? y + height : TENT_BASE + 1,
  }));
}

function notes(camp: Camp, clock: number): Standing[] {
  const beat = Math.floor(clock / FRAME_MS);
  const head = { x: HOMES.jordan.x + 15, y: HOMES.jordan.y - PERSON_CELL.height + 10 };
  if (camp.items.guitar === "sad") {
    const fall = beat % 3;
    return [
      stand("note0", "noteSad", { x: head.x + 2 + fall, y: head.y + 4 + fall * 3 }, { lit: true }),
    ];
  }
  const tune: GridName[] = ["noteQuaver", "noteCrotchet", "noteBeamed", "noteQuaver"];
  const voices = VOICES[camp.items.guitar] ?? 0;
  return tune.slice(0, voices).map((grid, voice) => {
    const rise = (beat + voice * 2) % 4;
    const at = { x: head.x + voice * 9 + (rise % 2), y: head.y - rise * 3 - (voice % 2) * 4 };
    return stand(`note${voice}`, grid, at, { lit: true });
  });
}

/** Everything that stands on the ground, apart from whoever is walking. */
function things(camp: Camp, frame: number, clock: number): Standing[] {
  const { items } = camp;
  const flicker = frame === 0 ? "A" : "B";
  const lit = { lit: true };
  // Higher up the scene than the fire's base, and still in front of its flames.
  const onFire = { lit: true, depth: SPOTS.fire.y + 1 };
  const out: Standing[] = [];
  const burning = guards.fireBurning.test(camp);

  if (items.tent !== "unplaced") {
    const { height } = sizeOf("tent");
    const y = TENT_BASE - height;
    out.push({ op: { kind: "grid", id: "tent", grid: "tent", x: TENT_LEFT, y }, depth: TENT_BASE });
    if (is(items.tent, "twoTents", "full")) {
      out.push({
        op: { kind: "grid", id: "tentFriend", grid: "tentFriend", x: FRIEND_TENT_LEFT, y },
        depth: TENT_BASE,
      });
    }
    if (items.tent === "full") {
      out.push(stand("seat0", "stump", SPOTS.seatLeft), stand("seat1", "stump", SPOTS.seatRight));
    }
  }

  if (items.axe !== "unplaced") out.push(stand("axe", "axe", SPOTS.axe));
  out.push(...woodPile(logsOf(camp)));

  if (items.shovel === "waiting") out.push(stand("shovel", "shovel", SPOTS.shovel));
  else if (items.shovel !== "unplaced") out.push(stand("shovel", "shovelStuck", SPOTS.shovel));

  if (items.matches === "waiting") out.push(stand("matches", "matchbox", SPOTS.fire));
  if (items.matches === "spent") out.push(stand("matches", "matchSpent", SPOTS.match));
  if (burning) {
    const size = guards.fireLarge.test(camp) ? "Large" : "Small";
    out.push(stand("fire", `campfire${size}${flicker}`, SPOTS.fire, lit));
  } else if (logsOf(camp) > 0) {
    out.push(stand("fire", "campfireUnlit", SPOTS.fire));
  }
  if (items.matches === "cooking") out.push(stand("pot", "cookingPot", SPOTS.pot, onFire));
  if (items.matches === "feast")
    out.push(stand("pot", `cookingPotSteam${flicker}`, SPOTS.pot, onFire));

  if (is(items.berries, "waiting", "out", "goose"))
    out.push(stand("berries", "berries", SPOTS.berries));
  if (items.berries === "shrivelled") {
    out.push(stand("berries", "berriesShrivelled", SPOTS.berries));
  }

  if (is(items.lights, "waiting", "dormant")) {
    out.push(stand("lights", "fairyLightsDormant", SPOTS.heap));
  }
  if (items.lights === "alone") out.push(...lightsOn("tent", "fairyLightsLit", true));
  if (items.lights === "burnt") out.push(...lightsOn("tent", "fairyLightsBurnt", false));
  if (items.lights === "held") out.push(...lightsOn("between", "fairyLightsUnlit", false));
  if (is(items.lights, "strung", "everywhere")) {
    out.push(...lightsOn("between", "fairyLightsLit", true));
  }
  if (items.lights === "everywhere") {
    out.push(
      ...lightsOn("top", "fairyLightsLit", true),
      ...lightsOn("bottom", "fairyLightsLit", true),
    );
  }

  if (is(items.moka, "waiting", "unlit")) out.push(stand("moka", "mokaPot", SPOTS.mokaCold));
  if (items.moka === "stale") out.push(stand("moka", "mokaPot", SPOTS.mokaOnFire, onFire));
  if (items.moka === "scorched") {
    out.push(stand("moka", `mokaPotScorched${flicker}`, SPOTS.mokaOnFire, onFire));
  }
  if (is(items.moka, "fresh", "shared")) {
    out.push(stand("moka", `mokaPotSteam${flicker}`, SPOTS.mokaOnFire, onFire));
  }
  if (items.moka === "shared") {
    out.push(
      stand("cups0", "coffeeCups", SPOTS.cups),
      stand("cups1", "coffeeCups", SPOTS.moreCups),
    );
  }

  if (items.guitar === "waiting") out.push(stand("guitar", "guitar", SPOTS.guitar));
  if (items.guitar === "burnt") out.push(stand("guitar", "guitarBurnt", SPOTS.charredGuitar, lit));

  return [...out, ...notes(camp, clock)];
}

function byDepth(standing: readonly Standing[]): DrawOp[] {
  return standing
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => a.entry.depth - b.entry.depth || a.index - b.index)
    .map(({ entry }) => entry.op);
}

function standingOf(camp: Camp, frame: number, clock: number): Standing[] {
  return [
    ...things(camp, frame, clock),
    ...castOf(camp).map((member) => pose(member, member.rest, member.at, member.flipped)),
  ];
}

function glowOf(camp: Camp): Scene["glow"] {
  if (!guards.fireBurning.test(camp)) return null;
  return { ...SPOTS.glow, radius: guards.fireLarge.test(camp) ? 60 : 46 };
}

function nightOf(camp: Camp): number {
  return guards.night.test(camp) ? 1 : 0;
}

/**
 * The camp as a list of things to draw. While a transition plays, `camp` is the camp before
 * it, and the walkers, the flare and whatever is rising are drawn over that.
 */
export function sceneOf(camp: Camp, clock: number, playing?: Playing): Scene {
  const frame = Math.floor(clock / FRAME_MS) % 2;
  if (!playing) {
    const ops = [...ground(camp, frame), ...byDepth(standingOf(camp, frame, clock))];
    return { ops, night: nightOf(camp), glow: glowOf(camp) };
  }

  const { animation, progress, transition } = playing;
  const next = apply(camp, transition);
  const switched = progress >= animation.switchAt;
  const shown = switched ? next : camp;
  const elapsed = progress * animation.duration;
  const walkers = new Set(animation.walks.map((walk) => walk.actor));

  const sinceSwitch = (progress - animation.switchAt) * animation.duration;
  const blinkedOut =
    switched &&
    progress < 1 &&
    sinceSwitch < BLINK_FOR_MS &&
    Math.floor(sinceSwitch / BLINK_MS) % 2;
  const before = new Set(standingOf(camp, frame, clock).map((entry) => entry.op.id));
  const hidden = (id: string) =>
    walkers.has(id) ||
    (id.startsWith("note") && walkers.has("jordan")) ||
    (blinkedOut && id !== animation.raise && !before.has(id));

  const standing = standingOf(shown, frame, clock)
    .filter((entry) => !hidden(entry.op.id))
    .map((entry) =>
      entry.op.id === animation.raise && entry.op.kind === "grid"
        ? { ...entry, op: { ...entry.op, reveal: Math.min(progress / RAISED_BY, 1) } }
        : entry,
    );

  const cast = [...castOf(next), ...castOf(camp)];
  for (const walk of animation.walks) {
    const member = cast.find((candidate) => candidate.id === walk.actor);
    if (!member) continue;
    const at = along(walk.path, progress);
    const arrived = progress >= 1;
    const look = arrived ? member.rest : member.walk[Math.floor(elapsed / STEP_MS) % 2];
    standing.push(pose(member, look, at, arrived ? member.flipped : at.leftward));
  }

  if (animation.flare && !switched) {
    const flare = Math.floor(elapsed / STEP_MS) % 2 ? "matchFlareB" : "matchFlareA";
    standing.push(stand("flare", flare, SPOTS.fire, { lit: true }));
  }

  const dusk = nightOf(camp) + (nightOf(next) - nightOf(camp)) * progress;
  return {
    ops: [...ground(shown, frame), ...byDepth(standing)],
    night: dusk,
    glow: glowOf(shown),
  };
}
