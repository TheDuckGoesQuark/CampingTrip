import {
  ACTION_CELL,
  ACTION_INSET,
  CROWD_FACE_FRAMES,
  FACE_CELL,
  FACE_FRAMES,
  FACE_OFFSETS,
  PERSON_CELL,
  PERSON_ROWS,
} from "../art/people";
import { type Camp, guards, ITEMS, logsOf, type StateOf } from "../engine/rules";
import { castOf, cellOf, holdsGuitar, type Look } from "./cast";
import {
  type ActorPose,
  type Claims,
  claimsOf,
  type Compiled,
  type PropPose,
  restingPose,
  type Staging,
  stagingAt,
} from "./cinematics/evaluate";
import { type GridName, sizeOf } from "./grids";
import { blinks, FRAME_MS, idleFace, idleLook, leapOf } from "./idle";
import {
  BRIDGE_LIFT,
  CUPS,
  FOREST_TILE,
  FRIEND_TENT_LEFT,
  LIGHTS,
  LIGHTS_TILE,
  PATH_X,
  type Point,
  POND,
  SCENE,
  SEATS,
  SPOTS,
  STREAM_TOP,
  TENT_BASE,
  TENT_LEFT,
  WATER_LEFT,
  WATER_TILE,
  WIDE_TOP,
} from "./layout";
import { bigLogsOf, smallLogsOf } from "./logs";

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
  | (Drawn & {
      kind: "person";
      sheet: "people" | "actions";
      row: number;
      frame: number;
      flipped?: boolean;
      /** A patch of the faces sheet drawn over the head, at this corner of the scene. */
      face?: { row: number; column: number; x: number; y: number };
    });

export interface Scene {
  /** Back to front. */
  readonly ops: readonly DrawOp[];
  /** From 0 in daylight to 1 at night. */
  readonly night: number;
  readonly glow: (Point & { radius: number }) | null;
}

/** A cinematic part-way through: `camp` passed with it is the camp before its transition. */
export interface Playing {
  readonly cinematic: Compiled;
  /** Milliseconds since it started. */
  readonly time: number;
}

const EMOTE_GAP = 1;
const ON_TOP = 1000;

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

const VOICES: Partial<Record<StateOf<"guitar">, number>> = { heard: 2, shared: 3, gathering: 4 };

const is = <T extends string>(state: T, ...states: T[]) => states.includes(state);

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
  return [
    ...column("pile0", left, Math.min(logs, 3)),
    ...column("pile1", right, Math.min(Math.max(logs - 3, 0), 3)),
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

function notes(camp: Camp, clock: number, player: Point): Standing[] {
  const beat = Math.floor(clock / FRAME_MS);
  const head = { x: player.x + 15, y: player.y - PERSON_CELL.height + 10 };
  const depth = ON_TOP;
  if (camp.items.guitar === "sad") {
    const fall = beat % 3;
    return [
      stand(
        "note0",
        "noteSad",
        { x: head.x + 2 + fall, y: head.y + 4 + fall * 3 },
        { lit: true, depth },
      ),
    ];
  }
  const tune: GridName[] = ["noteQuaver", "noteCrotchet", "noteBeamed", "noteQuaver"];
  const voices = VOICES[camp.items.guitar] ?? 0;
  return tune.slice(0, voices).map((grid, voice) => {
    const rise = (beat + voice * 2) % 4;
    const at = { x: head.x + voice * 9 + (rise % 2), y: head.y - rise * 3 - (voice % 2) * 4 };
    return stand(`note${voice}`, grid, at, { lit: true, depth });
  });
}

function things(camp: Camp, frame: number, clock: number): Standing[] {
  const { items } = camp;
  const flicker = frame === 0 ? "A" : "B";
  const lit = { lit: true };
  // Higher up the scene than the fire's base, and still in front of its flames.
  const onFire = { lit: true, depth: SPOTS.fire.y + 1 };
  const out: Standing[] = [];
  const burning = guards.fireBurning.test(camp);

  // The trees stand in front of anyone further up the scene than their feet: that is the forest's inside.
  const pathAt = Math.floor(PATH_X / FOREST_TILE);
  for (let tile = 0; tile * FOREST_TILE < SCENE.width; tile++) {
    const grid = tile === pathAt ? "forestEdgePath" : "forestEdge";
    const op: DrawOp = { kind: "grid", id: `forest${tile}`, grid, x: tile * FOREST_TILE, y: 0 };
    out.push({ op, depth: sizeOf(grid).height });
  }

  if (items.tent !== "unplaced") {
    const { height } = sizeOf("tent");
    const y = TENT_BASE - height;
    // The art's door is on its left, and this tent stands left of the fire.
    out.push({
      op: { kind: "grid", id: "tent", grid: "tent", x: TENT_LEFT, y, flipped: true },
      depth: TENT_BASE,
    });
    if (is(items.tent, "twoTents", "full") || guards.friendHere.test(camp)) {
      out.push({
        op: { kind: "grid", id: "tentFriend", grid: "tentFriend", x: FRIEND_TENT_LEFT, y },
        depth: TENT_BASE,
      });
    }
  }

  const bigLogs = bigLogsOf(camp);
  const smallLogs = smallLogsOf(camp);
  if (items.axe !== "unplaced") {
    out.push(
      smallLogs > 0
        ? stand("axe", "axeLeaning", SPOTS.axeLeaning)
        : stand("axe", "axeLying", SPOTS.axe),
    );
  }
  out.push(...woodPile(smallLogs));
  if (bigLogs.byPile) out.push(stand("bigLog", "sittingLogLeft", SPOTS.bigLog));

  if (items.shovel === "waiting") out.push(stand("shovel", "shovel", SPOTS.shovel));
  else if (items.shovel !== "unplaced") out.push(stand("shovel", "shovelStuck", SPOTS.shovel));

  if (items.matches === "waiting") out.push(stand("matches", "matchbox", SPOTS.fire));
  if (items.matches === "spent") out.push(stand("matches", "matchSpent", SPOTS.match));
  if (burning) {
    // Behind whoever sits on them: the seated frames bring their own legs forward.
    const behind = { depth: SEATS.left[0].y - 1 };
    if (bigLogs.leftSeat) out.push(stand("seat0", "sittingLogLeft", SPOTS.logLeft, behind));
    if (bigLogs.rightSeat) out.push(stand("seat1", "sittingLogRight", SPOTS.logRight, behind));
    if (!is(items.shovel, "unplaced", "waiting")) {
      out.push(
        stand("firePit", "fireRing", SPOTS.firePit, { depth: SPOTS.fire.y - 1 }),
        stand("firePitFront", "fireRingFront", SPOTS.firePit, {
          lit: true,
          depth: SPOTS.fire.y + 0.5,
        }),
      );
    }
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
  if (items.lights === "held") out.push(stand("lights", "fairyLightsCoil", SPOTS.coil));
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
  if (is(items.moka, "stale", "scorched", "fresh", "shared")) {
    const pot: GridName =
      items.moka === "stale"
        ? "mokaPotOnGrill"
        : `mokaPotOnGrill${items.moka === "scorched" ? "Scorched" : "Steam"}${flicker}`;
    out.push(stand("moka", pot, SPOTS.grill, onFire));
  }
  if (items.moka === "shared") {
    out.push(...CUPS.map((at, cup) => stand(`cup${cup}`, `coffeeCupSteam${flicker}`, at, lit)));
  }

  if (items.guitar === "waiting") out.push(stand("guitar", "guitar", SPOTS.guitar));
  if (items.guitar === "burnt") out.push(stand("guitar", "guitarBurnt", SPOTS.charredGuitar, lit));

  const leap = leapOf(camp, clock);
  if (leap) out.push(stand("fish", leap.grid, leap.at, { flipped: leap.leftward }));
  return out;
}

function byDepth(standing: readonly Standing[]): DrawOp[] {
  return standing
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => a.entry.depth - b.entry.depth || a.index - b.index)
    .map(({ entry }) => entry.op);
}

function faceOf(
  row: number,
  expression: string | undefined,
  inset: Point,
  cell: { x: number; y: number; width: number },
  flipped: boolean,
) {
  const named = row === PERSON_ROWS.jordan || row === PERSON_ROWS.friend;
  const frames: readonly string[] = named ? FACE_FRAMES : CROWD_FACE_FRAMES;
  const column = expression === undefined ? -1 : frames.indexOf(expression);
  if (column < 0) return undefined;
  const within = FACE_OFFSETS[row].x + inset.x;
  const x = cell.x + (flipped ? cell.width - within - FACE_CELL.width : within);
  return { row, column, x, y: cell.y + FACE_OFFSETS[row].y + inset.y };
}

function actorStanding(pose: ActorPose, clock: number, idle: boolean): Standing[] {
  const { id, at, nudge, member } = pose;
  const flipped = pose.facing === "left";
  const look = idle ? idleLook(member, clock) : pose.look;
  const feet = { x: at.x + nudge.x, y: at.y + nudge.y };
  let top: number;
  const out: Standing[] = [];
  if ("grid" in look) {
    out.push(stand(id, look.grid, feet, { flipped, depth: at.y }));
    top = feet.y - sizeOf(look.grid).height;
  } else {
    const cell = cellOf(look.row, look.frame) ?? cellOf(look.row, "standing");
    if (!cell) return [];
    const wide = cell.sheet === "actions";
    const size = wide ? ACTION_CELL : PERSON_CELL;
    const inset = wide ? ACTION_INSET : { x: 0, y: 0 };
    const x = Math.round(feet.x - size.width / 2);
    const y = feet.y - PERSON_CELL.height - inset.y;
    top = feet.y - PERSON_CELL.height + cell.head.y;
    const resting = idle ? idleFace(member, clock) : blinks(id, clock) ? "blink" : undefined;
    const expression = pose.expression ?? resting;
    const head = { x: inset.x + cell.head.x, y: inset.y + cell.head.y };
    const face = faceOf(look.row, expression, head, { x, y, width: size.width }, flipped);
    out.push({
      op: {
        kind: "person",
        id,
        sheet: cell.sheet,
        row: cell.row,
        frame: cell.column,
        x,
        y,
        flipped,
        face,
      },
      depth: at.y,
    });
  }
  if (pose.emote) {
    const above = { x: feet.x + (flipped ? -4 : 4), y: top - EMOTE_GAP };
    out.push(stand(`emote-${id}`, pose.emote, above, { lit: true, depth: ON_TOP }));
  }
  return out;
}

function propStanding(prop: PropPose): Standing {
  const at = { x: prop.at.x, y: prop.at.y - prop.lift };
  return stand(prop.id, prop.sprite, at, {
    lit: prop.lit,
    flipped: prop.flipped,
    depth: prop.depth,
  });
}

function glowOf(camp: Camp): Scene["glow"] {
  if (!guards.fireBurning.test(camp)) return null;
  return { ...SPOTS.glow, radius: guards.fireLarge.test(camp) ? 60 : 46 };
}

function nightOf(camp: Camp): number {
  return guards.night.test(camp) ? 1 : 0;
}

const isGuitar = (pose: ActorPose) => holdsGuitar(pose.look);

function castStanding(
  camp: Camp,
  actors: readonly ActorPose[],
  clock: number,
  idle: boolean,
): Standing[] {
  const player = actors.find((pose) => pose.id === "jordan");
  return [
    ...actors.flatMap((pose) => actorStanding(pose, clock, idle)),
    ...(player && isGuitar(player) ? notes(camp, clock, player.at) : []),
  ];
}

/** One beat's say over a layer of the picture: what it hides, blinks, shows early and raises. */
function staged<T extends { op: DrawOp }>(
  staging: Staging,
  shown: readonly T[],
  without: readonly T[],
  after: readonly T[],
): T[] {
  const old = new Set(without.map((entry) => entry.op.id));
  const kept = shown.filter(
    ({ op }) => !staging.hidden.has(op.id) && !(staging.blinkedOut && !old.has(op.id)),
  );
  const drawn = new Set(kept.map((entry) => entry.op.id));
  const early = after.filter(({ op }) => staging.shown.has(op.id) && !drawn.has(op.id));
  return [...kept, ...early].map((entry) => {
    const reveal = staging.raised.get(entry.op.id);
    if (reveal === undefined || entry.op.kind !== "grid") return entry;
    return { ...entry, op: { ...entry.op, reveal } };
  });
}

const wrap = (ops: readonly DrawOp[]) => ops.map((op) => ({ op }));

function idleScene(camp: Camp, clock: number, frame: number): Scene {
  const cast = castOf(camp).map(restingPose);
  const standing = [...things(camp, frame, clock), ...castStanding(camp, cast, clock, true)];
  return {
    ops: [...ground(camp, frame), ...byDepth(standing)],
    night: nightOf(camp),
    glow: glowOf(camp),
  };
}

interface Running {
  readonly staging: Staging;
  readonly claims: Claims;
  /** The items its transition sets, and what they were. */
  readonly sets: Partial<Camp["items"]>;
  readonly reverts: Partial<Camp["items"]>;
  readonly share: number;
  readonly dusk: number;
}

function itemsOf({ before, after }: Compiled, camp: Camp): Partial<Camp["items"]> {
  const changed = ITEMS.filter((item) => before.items[item] !== after.items[item]);
  return Object.fromEntries(changed.map((item) => [item, camp.items[item]]));
}

function running({ cinematic, time }: Playing): Running {
  const { before, after, duration } = cinematic;
  return {
    staging: stagingAt(cinematic, time),
    claims: claimsOf(cinematic),
    sets: itemsOf(cinematic, after),
    reverts: itemsOf(cinematic, before),
    share: duration === 0 ? 1 : time / duration,
    dusk: nightOf(after) - nightOf(before),
  };
}

const withItems = (camp: Camp, items: Partial<Camp["items"]>): Camp => ({
  ...camp,
  items: { ...camp.items, ...items },
});

const sameLook = (a: Look, b: Look | undefined) => JSON.stringify(a) === JSON.stringify(b);

/** A reaction laid over an actor someone else has the body of: it takes the body only if it is free. */
function reacted(pose: ActorPose, reaction: ActorPose, owned: boolean): ActorPose {
  const takesBody = !pose.acting && reaction.acting;
  return {
    ...pose,
    look: takesBody ? reaction.look : pose.look,
    acting: pose.acting || reaction.acting,
    facing: owned ? pose.facing : reaction.facing,
    nudge: { x: pose.nudge.x + reaction.nudge.x, y: pose.nudge.y + reaction.nudge.y },
    expression: pose.expression ?? reaction.expression,
    emote: pose.emote ?? reaction.emote,
  };
}

/**
 * The camp while cinematics play over it, any that are running at once claiming different
 * actors. `base` is the camp with every finished transition in it and none of the playing ones.
 */
export function sceneOfBeats(base: Camp, clock: number, playing: readonly Playing[]): Scene {
  const frame = Math.floor(clock / FRAME_MS) % 2;
  const beats = playing.filter(({ cinematic, time }) => time < cinematic.duration).map(running);
  const done = playing
    .filter(({ cinematic, time }) => time >= cinematic.duration)
    .reduce((camp, { cinematic }) => withItems(camp, itemsOf(cinematic, cinematic.after)), base);
  if (beats.length === 0) return idleScene(done, clock, frame);

  const shown = beats
    .filter((beat) => beat.staging.swapped)
    .reduce((camp, beat) => withItems(camp, beat.sets), done);

  const resting = new Map(castOf(shown).map((member) => [member.id, restingPose(member)]));
  const ids = new Set([
    ...resting.keys(),
    ...beats.flatMap((beat) => [...beat.claims.movers, ...beat.claims.reactors]),
  ]);
  const of = (beat: Running, id: string) => beat.staging.actors.find((pose) => pose.id === id);
  const poses = [...ids].flatMap((id) => {
    const owner = beats.find((beat) => beat.claims.movers.has(id));
    const body = owner ? of(owner, id) : resting.get(id);
    if (!body) return [];
    return beats
      .filter((beat) => beat.claims.reactors.has(id))
      .flatMap((beat) => of(beat, id) ?? [])
      .reduce((pose, reaction) => reacted(pose, reaction, owner !== undefined), body);
  });
  const cast = poses.flatMap((pose) =>
    actorStanding(pose, clock, !pose.acting && sameLook(pose.look, resting.get(pose.id)?.look)),
  );
  const player = poses.find((pose) => pose.id === "jordan");
  const tune = player && isGuitar(player) ? notes(shown, clock, player.at) : [];

  const layer = <T extends { op: DrawOp }>(of: (camp: Camp) => T[]): T[] =>
    beats.reduce(
      (picture, beat) =>
        staged(
          beat.staging,
          picture,
          of(withItems(shown, beat.reverts)),
          of(withItems(shown, beat.sets)),
        ),
      of(shown),
    );

  const standing = [
    ...layer((camp) => things(camp, frame, clock)),
    ...cast,
    ...tune,
    ...beats.flatMap((beat) => beat.staging.props.map(propStanding)),
  ];
  const floor = layer((camp) => wrap(ground(camp, frame))).map((entry) => entry.op);
  const night = beats.reduce((sum, beat) => sum + beat.dusk * beat.share, nightOf(done));
  return { ops: [...floor, ...byDepth(standing)], night, glow: glowOf(shown) };
}

/**
 * The camp as a list of things to draw at `clock`, which drives everything that idles. While
 * a cinematic plays, `camp` is the camp before its transition.
 */
export function sceneOf(camp: Camp, clock: number, playing?: Playing): Scene {
  if (!playing) return idleScene(camp, clock, Math.floor(clock / FRAME_MS) % 2);
  return sceneOfBeats(playing.cinematic.before, clock, [playing]);
}
