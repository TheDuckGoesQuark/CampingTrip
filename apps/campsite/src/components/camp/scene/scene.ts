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
import { type Camp, guards, isFinished, type StateOf } from "../engine/rules";
import {
  campStarted,
  castOf,
  cellOf,
  fireInSight,
  holdsGuitar,
  IN_THE_COLD,
  leftInTheCold,
  type Look,
} from "./cast";
import {
  type ActorPose,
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
  BUSHES,
  COURSE_TILES,
  CUPS,
  FOREST_TILE,
  FRIEND_TENT_LEFT,
  LIGHTS,
  LIGHTS_TILE,
  PATH_X,
  type Point,
  POND,
  POND_IN_THE_COURSE,
  POND_TILE,
  SCENE,
  SEATS,
  SKY,
  SPOTS,
  STREAM_TOP,
  TENT_BASE,
  TENT_LEFT,
  WATER_LEFT,
  WATER_TILE,
  WIDE_TOP,
} from "./layout";
import { bigLogsOf, smallLogsOf } from "./logs";
import { rainOps, skyOps } from "./sky";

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

export interface Scene {
  /** Back to front. */
  readonly ops: readonly DrawOp[];
  /** From 0 in daylight to 1 at night. */
  readonly night: number;
  /** From 0 in the dry to 1 in the heaviest of the rain. */
  readonly rain: number;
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

/** The bowl of berries as each state of the berries leaves it, topped up once the goose has had some. */
const BOWLS: Partial<Record<StateOf<"berries">, GridName>> = {
  waiting: "berryBowl",
  out: "berryBowl",
  goose: "berryBowlLow",
  gooseBerries: "berryBowl",
  gooseByFire: "berryBowlLow",
  guarding: "berryBowlEmpty",
  chased: "berryBowlEmpty",
  shrivelled: "berriesShrivelled",
};

function ground(camp: Camp, frame: number): DrawOp[] {
  const { items } = camp;
  const shimmer = frame === 0 ? "A" : "B";
  const grass = sizeOf("grass");
  const ops: DrawOp[] = [
    {
      kind: "tiles",
      id: "grass",
      grid: "grass",
      x: 0,
      y: SKY,
      columns: Math.ceil(SCENE.width / grass.width),
      rows: Math.ceil((SCENE.height - SKY) / grass.height),
    },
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

  if (items.shovel === "bowl") {
    const { width, height } = sizeOf("holeDry");
    const x = Math.round(POND.x - width / 2);
    ops.push({ kind: "grid", id: "water", grid: "holeDry", x, y: Math.round(POND.y - height / 2) });
  }
  // The pond lies in a dry course the stream will take, each tile `water0` and up.
  if (items.shovel === "pond") {
    const pond = frame === 0 ? "pondToChannel" : "pondToChannelB";
    ops.push({ kind: "grid", id: "water", grid: pond, ...POND_IN_THE_COURSE });
    for (let tile = 0; tile < COURSE_TILES; tile++) {
      if (tile === POND_TILE || tile === POND_TILE + 1) continue;
      const x = WATER_LEFT + tile * WATER_TILE;
      ops.push({ kind: "grid", id: `water${tile}`, grid: "channelDry", x, y: STREAM_TOP });
    }
  }
  const wide = is(items.shovel, "wide", "strandedWide");
  if (wide || is(items.shovel, "stream", "strandedStream")) {
    const top = wide ? WIDE_TOP : STREAM_TOP;
    const grid = `river${wide ? "Wide" : "Stream"}${shimmer}` as const;
    for (let tile = 0; tile < COURSE_TILES; tile++) {
      const x = WATER_LEFT + tile * WATER_TILE;
      ops.push({ kind: "grid", id: `water${tile}`, grid, x, y: top });
    }
    if (guards.forestReachable.test(camp)) {
      const bridge = wide ? "bridgeWide" : "bridgeStream";
      const x = PATH_X - WATER_TILE / 2;
      ops.push({ kind: "grid", id: "bridge", grid: bridge, x, y: top - BRIDGE_LIFT });
    }
  }
  return ops;
}

/** How brightly a string's bulbs shine, beat by beat: each tile takes its own place in it. */
const FLICKER = [1, 0.82, 0.94, 0.76, 1, 0.88, 0.7, 0.96] as const;
const FLICKER_MS = 240;

function lightsOn(
  run: keyof typeof LIGHTS,
  grid: GridName,
  lit: boolean,
  clock: number,
): Standing[] {
  const { x, y, tiles, floor } = LIGHTS[run];
  const { height } = sizeOf(grid);
  const beat = Math.floor(clock / FLICKER_MS);
  return Array.from({ length: tiles }, (_, tile) => {
    const strength = FLICKER[(beat + tile * 3 + run.length) % FLICKER.length];
    const shine = lit ? { shine: { strength, floor } } : {};
    return {
      op: {
        kind: "grid",
        id: `lights-${run}${tile}`,
        grid,
        x: x + tile * LIGHTS_TILE,
        y,
        lit,
        ...shine,
      },
      depth: run === "bottom" ? y + height : TENT_BASE + 1,
    };
  });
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
  const burning = fireInSight(camp);
  const putOut = items.matches === "drowned" && !burning;

  // The trees stand in front of anyone further up the scene than their feet: that is the forest's inside.
  const pathAt = Math.floor(PATH_X / FOREST_TILE);
  for (let tile = 0; tile * FOREST_TILE < SCENE.width; tile++) {
    const grid = tile === pathAt ? "forestEdgePath" : tile === 2 ? "forestEdgeB" : "forestEdge";
    const op: DrawOp = { kind: "grid", id: `forest${tile}`, grid, x: tile * FOREST_TILE, y: SKY };
    out.push({ op, depth: SKY + sizeOf(grid).height });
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

  if (campStarted(camp)) out.push(stand("backpack", "backpack", SPOTS.backpack));

  const bigLogs = bigLogsOf(camp);
  const smallLogs = smallLogsOf(camp);
  if (items.axe !== "unplaced") {
    out.push(
      smallLogs > 0
        ? stand("axe", "axeLeaning", SPOTS.axeLeaning)
        : stand("axe", "axeLying", SPOTS.axe),
    );
  }
  if (smallLogs > 0) out.push(stand("pile", `woodPile${smallLogs}`, SPOTS.pile));
  if (bigLogs.byPile) out.push(stand("bigLog", "sittingLogLeft", SPOTS.bigLog));

  if (items.shovel === "waiting") out.push(stand("shovel", "shovel", SPOTS.shovel));
  else if (items.shovel !== "unplaced") out.push(stand("shovel", "shovelStuck", SPOTS.shovel));

  if (items.matches === "waiting") out.push(stand("matches", "matchbox", SPOTS.fire));
  if (items.matches === "spent") out.push(stand("matches", "matchSpent", SPOTS.match));
  if (burning || putOut) {
    // Behind whoever sits on them: the seated frames bring their own legs forward.
    const behind = { depth: SEATS.left[0].y - 1 };
    if (bigLogs.leftSeat) out.push(stand("seat0", "sittingLogLeft", SPOTS.logLeft, behind));
    if (bigLogs.rightSeat) out.push(stand("seat1", "sittingLogRight", SPOTS.logRight, behind));
    if (!is(items.shovel, "unplaced", "waiting")) {
      out.push(
        stand("firePit", "fireRing", SPOTS.firePit, { depth: SPOTS.fire.y - 1 }),
        stand("firePitFront", "fireRingFront", SPOTS.firePit, {
          lit: burning,
          depth: SPOTS.fire.y + 0.5,
        }),
      );
    }
    const size = guards.fireLarge.test(camp) ? "Large" : "Small";
    out.push(
      putOut
        ? stand("fire", "campfireOut", SPOTS.fire)
        : stand("fire", `campfire${size}${flicker}`, SPOTS.fire, lit),
    );
  }
  if (items.matches === "cooking") out.push(stand("pot", "cookingPot", SPOTS.pot, onFire));
  if (items.matches === "feast")
    out.push(stand("pot", `cookingPotSteam${flicker}`, SPOTS.pot, onFire));

  for (const [id, at] of Object.entries(BUSHES)) {
    const picked =
      id === "bushNear" &&
      is(items.berries, "gooseBerries", "gooseByFire", "chased") &&
      !guards.forestReachable.test(camp);
    out.push(stand(id, picked ? "berryBushPicked" : "berryBush", at));
  }
  const bowl = BOWLS[items.berries];
  if (bowl) out.push(stand("berries", bowl, SPOTS.berries));

  if (is(items.lights, "waiting", "dormant")) {
    out.push(stand("lights", "fairyLightsDormant", SPOTS.heap));
  }
  if (items.lights === "alone") out.push(...lightsOn("tent", "fairyLightsLit", true, clock));
  if (items.lights === "burnt") out.push(...lightsOn("tent", "fairyLightsBurnt", false, clock));
  if (items.lights === "held") out.push(stand("lights", "fairyLightsCoil", SPOTS.coil));
  if (is(items.lights, "strung", "everywhere")) {
    out.push(...lightsOn("between", "fairyLightsLit", true, clock));
  }
  if (items.lights === "everywhere") {
    out.push(
      ...lightsOn("top", "fairyLightsLit", true, clock),
      ...lightsOn("bottom", "fairyLightsLit", true, clock),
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
  if (leftInTheCold(camp) && guards.guitarPlayed.test(camp)) {
    out.push(stand("guitar", "guitar", IN_THE_COLD.guitar));
  }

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
  if (!fireInSight(camp)) return null;
  return { ...SPOTS.glow, radius: guards.fireLarge.test(camp) ? 60 : 46 };
}

/** Every game ends at night, whether or not a fire ever brought it. */
function nightOf(camp: Camp): number {
  return guards.night.test(camp) || isFinished(camp) ? 1 : 0;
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

/** Scenery drawn as another sprite, centred on where its own sprite sits. */
function redrawn(op: DrawOp, as: Staging["redrawn"]): DrawOp {
  const look = as.get(op.id);
  if (!look || op.kind !== "grid") return op;
  const was = sizeOf(op.grid);
  const now = sizeOf(look.sprite);
  return {
    ...op,
    grid: look.sprite,
    x: op.x + Math.floor((was.width - now.width) / 2),
    y: op.y + Math.floor((was.height - now.height) / 2),
    lit: look.lit ?? op.lit,
  };
}

/** One beat's say over a layer of the picture: what it hides, blinks, shows early, raises and redraws. */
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
    const op = redrawn(entry.op, staging.redrawn);
    const reveal = staging.raised.get(op.id);
    if (reveal === undefined || op.kind !== "grid")
      return op === entry.op ? entry : { ...entry, op };
    return { ...entry, op: { ...op, reveal } };
  });
}

const wrap = (ops: readonly DrawOp[]) => ops.map((op) => ({ op }));

function idleScene(camp: Camp, clock: number, frame: number): Scene {
  const cast = castOf(camp).map(restingPose);
  const standing = [...things(camp, frame, clock), ...castStanding(camp, cast, clock, true)];
  const night = nightOf(camp);
  return {
    ops: [...skyOps(night, 0, clock), ...ground(camp, frame), ...byDepth(standing)],
    night,
    rain: 0,
    glow: glowOf(camp),
  };
}

const sameLook = (a: Look, b: Look | undefined) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The camp as a list of things to draw at `clock`, which drives everything that idles. While
 * a cinematic plays, `camp` is the camp before its transition.
 */
export function sceneOf(camp: Camp, clock: number, playing?: Playing): Scene {
  const frame = Math.floor(clock / FRAME_MS) % 2;
  if (!playing) return idleScene(camp, clock, frame);
  const { cinematic, time } = playing;
  const { before, after, duration } = cinematic;
  if (time >= duration) return idleScene(after, clock, frame);

  const staging = stagingAt(cinematic, time);
  const shown = staging.swapped ? after : before;
  const resting = new Map(castOf(shown).map((member) => [member.id, member.rest]));
  const cast = staging.actors.flatMap((pose) =>
    actorStanding(pose, clock, !pose.acting && sameLook(pose.look, resting.get(pose.id))),
  );
  const player = staging.actors.find((pose) => pose.id === "jordan");
  const tune = player && isGuitar(player) ? notes(shown, clock, player.at) : [];
  const layer = <T extends { op: DrawOp }>(of: (camp: Camp) => T[]): T[] =>
    staged(staging, of(shown), of(before), of(after));

  const standing = [
    ...layer((picture) => things(picture, frame, clock)),
    ...cast,
    ...tune,
    ...staging.props.map(propStanding),
  ];
  const floor = layer((picture) => wrap(ground(picture, frame))).map((entry) => entry.op);
  const falling = staging.dusk ?? time / duration;
  const night = nightOf(before) + (nightOf(after) - nightOf(before)) * falling;
  const { rain } = staging;
  return {
    ops: [...skyOps(night, rain, clock), ...floor, ...byDepth(standing), ...rainOps(rain, clock)],
    night,
    rain,
    glow: glowOf(shown),
  };
}
