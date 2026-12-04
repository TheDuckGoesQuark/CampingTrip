import type { Camp } from "../../engine/rules";
import { type ActorId, castOf, type Facing, type Look, looksOf, type Member } from "../cast";
import type { GridName } from "../grids";
import { edgeFor, type Point, SPOTS } from "../layout";
import { type Leaf, PACES, type Place, type Step } from "./steps";

export interface Clip {
  readonly step: Leaf;
  /** Milliseconds from the start of the cinematic. */
  readonly start: number;
  readonly end: number;
  readonly from?: Point;
  readonly to?: Point;
  readonly facing?: Facing;
}

export interface Compiled {
  readonly before: Camp;
  readonly after: Camp;
  /** In the order they start. */
  readonly clips: readonly Clip[];
  readonly duration: number;
}

export interface ActorPose {
  readonly id: ActorId;
  readonly member: Member;
  /** The middle of its feet, before any hop or shake. */
  readonly at: Point;
  /** How far a hop, shake, lean or bob has moved the drawing. */
  readonly nudge: Point;
  readonly facing: Facing;
  readonly look: Look;
  /** Whether a walk or an animation has its body at this instant. */
  readonly acting: boolean;
  readonly seated: boolean;
  readonly expression: string | null;
  readonly emote: string | null;
}

export interface PropPose {
  readonly id: string;
  readonly sprite: GridName;
  /** The middle of its bottom row on the ground. */
  readonly at: Point;
  readonly lift: number;
  readonly depth: number;
  readonly lit: boolean;
  readonly flipped: boolean;
}

export interface Staging {
  readonly swapped: boolean;
  /** Whatever the swap added is blinked out at this instant. */
  readonly blinkedOut: boolean;
  readonly actors: readonly ActorPose[];
  readonly props: readonly PropPose[];
  readonly hidden: ReadonlySet<string>;
  /** Ids of scenery drawn from the picture after the transition, swapped or not. */
  readonly shown: ReadonlySet<string>;
  /** The share of each rising thing drawn so far, from the ground up. */
  readonly raised: ReadonlyMap<string, number>;
  /** Scenery drawn with another sprite, centred where its own would be. */
  readonly redrawn: ReadonlyMap<string, { readonly sprite: GridName; readonly lit?: boolean }>;
  /** How far a `dusk` has brought the night, or null where the script has none. */
  readonly dusk: number | null;
  /** How hard it is raining, from 0 to 1. */
  readonly rain: number;
}

const WALK_FRAME_MS = 210;
const SHAKE_MS = 70;
const BOB_MS = 260;
const BLINK_MS = 90;
const BLINK_FOR_MS = 540;
const RAIN_EASE_MS = 500;
const HANDS: Record<"person" | "animal", Point> = {
  person: { x: 7, y: -17 },
  animal: { x: 7, y: -9 },
};

const isPoint = (place: Place): place is Point => typeof place === "object" && "x" in place;
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

function members(before: Camp, after: Camp): Map<ActorId, { was?: Member; home?: Member }> {
  const found = new Map<ActorId, { was?: Member; home?: Member }>();
  for (const was of castOf(before)) found.set(was.id, { was });
  for (const home of castOf(after)) found.set(home.id, { ...found.get(home.id), home });
  return found;
}

/**
 * Lays a script out in time. A walk's length depends on where its actor is when it starts, so
 * positions are followed through the script in the order it is written.
 */
export function compile(script: Step, before: Camp, after: Camp): Compiled {
  const cast = members(before, after);
  const where = new Map<string, Point>();
  const carriers = new Map<string, ActorId>();
  for (const [id, { was }] of cast) if (was) where.set(id, was.at);
  const clips: Clip[] = [];

  const whereIs = (id: string): Point | undefined => {
    const carrier = carriers.get(id);
    return (carrier ? where.get(carrier) : where.get(id)) ?? cast.get(id)?.home?.at;
  };

  const resolve = (place: Place, actor?: ActorId): Point => {
    if (isPoint(place)) return place;
    const own = actor ? cast.get(actor) : undefined;
    if (place === "home") return own?.home?.at ?? own?.was?.at ?? SPOTS.fire;
    if (place === "was") return own?.was?.at ?? own?.home?.at ?? SPOTS.fire;
    if (place === "offstage") {
      const here = actor === undefined ? undefined : where.get(actor);
      return edgeFor(here ?? own?.home?.at ?? SPOTS.fire);
    }
    if (typeof place === "string") return SPOTS[place];
    const { dx = 0, dy = 0 } = place;
    const base =
      "rest" in place
        ? (cast.get(place.rest)?.home?.at ?? cast.get(place.rest)?.was?.at)
        : whereIs(place.by);
    return { x: (base ?? SPOTS.fire).x + dx, y: (base ?? SPOTS.fire).y + dy };
  };

  const leaf = (step: Leaf, start: number): number => {
    const push = (ms: number, extra: Partial<Clip> = {}) => {
      clips.push({ step, start, end: start + ms, ...extra });
      return start + ms;
    };
    switch (step.do) {
      case "walk": {
        const to = resolve(step.to, step.actor);
        const from = where.get(step.actor) ?? edgeFor(to);
        where.set(step.actor, to);
        const ms = step.ms ?? Math.round((distance(from, to) / PACES[step.pace]) * 1000);
        return push(ms, { from, to });
      }
      case "enter": {
        const to = resolve(step.at, step.actor);
        where.set(step.actor, to);
        return push(0, { to });
      }
      case "exit":
        where.delete(step.actor);
        return push(0);
      case "face": {
        if (step.towards === "left" || step.towards === "right") {
          return push(0, { facing: step.towards });
        }
        const target = resolve(step.towards, step.actor);
        const from = where.get(step.actor) ?? target;
        return push(0, { facing: target.x < from.x ? "left" : "right" });
      }
      case "carry":
        carriers.set(step.prop, step.actor);
        return push(0);
      case "drop": {
        const carrier = carriers.get(step.prop);
        const held = carrier ? where.get(carrier) : where.get(step.prop);
        const to = step.at ? resolve(step.at, carrier) : (held ?? SPOTS.fire);
        carriers.delete(step.prop);
        where.set(step.prop, to);
        return push(0, { to });
      }
      case "spawn": {
        const to = resolve(step.at);
        where.set(step.prop, to);
        return push(0, { to });
      }
      case "arc": {
        const to = resolve(step.to);
        const from = whereIs(step.prop) ?? to;
        carriers.delete(step.prop);
        where.set(step.prop, to);
        return push(step.ms, { from, to });
      }
      case "remove":
        where.delete(step.prop);
        carriers.delete(step.prop);
        return push(0);
      case "swap":
      case "hide":
      case "show":
      case "redraw":
      case "express":
      case "aside":
        return push(0);
      default:
        return push(step.ms);
    }
  };

  const schedule = (step: Step, start: number): number => {
    if (step.do === "seq") return step.steps.reduce((at, next) => schedule(next, at), start);
    if (step.do === "par") {
      return Math.max(start, ...step.steps.map((next) => schedule(next, start)));
    }
    if (step.do === "stagger") {
      return Math.max(
        start,
        ...step.steps.map((next, index) => schedule(next, start + index * step.gap)),
      );
    }
    return leaf(step, start);
  };

  const duration = schedule(script, 0);
  const ordered = clips
    .map((clip, index) => ({ clip, index }))
    .sort((a, b) => a.clip.start - b.clip.start || a.index - b.index)
    .map(({ clip }) => clip);
  return { before, after, clips: ordered, duration };
}

const MOVES = new Set<Leaf["do"]>(["walk", "enter", "exit", "carry"]);

/** A hop, shake, lean or bob aimed at an id outside the cast moves the prop of that name. */
const nudgesProp = (step: Leaf, cast: ReadonlyMap<ActorId, unknown>): boolean =>
  "by" in step && !cast.has(step.actor);

/**
 * The actors a cinematic takes from where they rest: whoever it walks, brings on or off, or
 * hands a prop, and whoever its transition leaves resting somewhere new.
 */
export function moversOf(compiled: Compiled): Set<ActorId> {
  const movers = new Set<ActorId>();
  for (const { step } of compiled.clips) {
    if ("actor" in step && MOVES.has(step.do)) movers.add(step.actor);
  }
  for (const [id, { was, home }] of members(compiled.before, compiled.after)) {
    const stays = was && home && sameSpot(was.at, home.at) && was.seated === home.seated;
    if (!stays) movers.add(id);
  }
  return movers;
}

interface Acting {
  at: Point;
  facing: Facing;
  onstage: boolean;
  look: Look | null;
  nudge: Point;
  expression: string | null;
  emote: string | null;
  busy: boolean;
}

interface Placed {
  sprite: GridName;
  at: Point;
  lift: number;
  lit: boolean;
  carrier: ActorId | null;
  inFrame: boolean;
  /** The carrier's animation that draws it while `inFrame`. */
  frames: string;
  /** The row it is sorted by when it is not the one it stands on. */
  depth?: number;
}

const sameSpot = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

const lerp = (from: Point, to: Point, share: number): Point => ({
  x: Math.round(from.x + (to.x - from.x) * share),
  y: Math.round(from.y + (to.y - from.y) * share),
});

function frameAt<T>(frames: readonly T[], elapsed: number, frameMs: number, loop: boolean): T {
  const index = Math.floor(elapsed / frameMs);
  return frames[loop ? index % frames.length : Math.min(index, frames.length - 1)];
}

type Nudge = Extract<Leaf, { by: number }>;

function nudgeOf(step: Nudge, elapsed: number, share: number): Point {
  switch (step.do) {
    case "hop":
      return { x: 0, y: 0 - Math.round(4 * step.by * share * (1 - share)) };
    case "shake":
      return { x: Math.floor(elapsed / SHAKE_MS) % 2 ? step.by : -step.by, y: 0 };
    case "lean":
      return { x: Math.round(step.by * Math.sin(Math.PI * share)), y: 0 };
    case "bob":
      return { x: 0, y: Math.floor(elapsed / BOB_MS) % 2 ? step.by : 0 };
  }
}

/** Who and what is where, `time` milliseconds into a cinematic. Pure: the same time, the same staging. */
export function stagingAt(compiled: Compiled, time: number): Staging {
  const { before, after, clips } = compiled;
  const cast = members(before, after);
  const acting = new Map<ActorId, Acting>();
  const placed = new Map<string, Placed>();
  const hidden = new Set<string>();
  const shown = new Set<string>();
  const raised = new Map<string, number>();
  const redrawn = new Map<string, { sprite: GridName; lit?: boolean }>();
  const propNudges = new Map<string, Point>();
  const emptyHanded = new Set<ActorId>();
  let swappedAt: number | null = null;
  let blinks = false;
  let dusk: number | null = clips.some(({ step }) => step.do === "dusk") ? 0 : null;
  let rain = 0;

  const carryFramesOf = (id: ActorId) =>
    [...placed.values()].find((prop) => prop.carrier === id && prop.inFrame)?.frames;

  const actor = (id: ActorId): Acting => {
    const known = acting.get(id);
    if (known) return known;
    const was = cast.get(id)?.was;
    const fresh: Acting = {
      at: was?.at ?? SPOTS.fire,
      facing: was?.facing ?? "right",
      onstage: Boolean(was),
      look: null,
      nudge: { x: 0, y: 0 },
      expression: null,
      emote: null,
      busy: false,
    };
    acting.set(id, fresh);
    return fresh;
  };

  // Whoever the script moves at any point is the script's from the start, and waits in the wings.
  for (const { step } of clips) {
    if ("actor" in step && !nudgesProp(step, cast)) actor(step.actor);
  }

  for (const clip of clips) {
    if (clip.start > time) break;
    const { step } = clip;
    const elapsed = time - clip.start;
    const length = clip.end - clip.start;
    const share = length === 0 ? 1 : Math.min(elapsed / length, 1);
    const active = time < clip.end;

    switch (step.do) {
      case "walk": {
        const state = actor(step.actor);
        const from = clip.from ?? state.at;
        const to = clip.to ?? state.at;
        state.at = lerp(from, to, share);
        state.onstage = true;
        const home = cast.get(step.actor)?.home;
        if (to.x !== from.x) state.facing = to.x < from.x ? "left" : "right";
        if (!active) {
          if (home && sameSpot(to, home.at)) state.facing = home.facing;
          break;
        }
        state.busy = true;
        const member = cast.get(step.actor)?.home ?? cast.get(step.actor)?.was;
        const carryFrames = carryFramesOf(step.actor);
        const carried = member && carryFrames ? looksOf(member, carryFrames) : [];
        const frames = carried.length > 0 || !member ? carried : looksOf(member, "walk");
        if (frames.length > 0) state.look = frameAt(frames, elapsed, WALK_FRAME_MS, true);
        break;
      }
      case "enter":
        Object.assign(actor(step.actor), { at: clip.to, onstage: true });
        break;
      case "exit":
        actor(step.actor).onstage = false;
        break;
      case "face":
        actor(step.actor).facing = clip.facing ?? "right";
        break;
      case "animate": {
        if (!active) break;
        const state = actor(step.actor);
        const member = cast.get(step.actor)?.home ?? cast.get(step.actor)?.was;
        const frames = member ? looksOf(member, step.animation) : [];
        state.busy = true;
        if (frames.length > 0) state.look = frameAt(frames, elapsed, step.frameMs, step.loop);
        break;
      }
      case "express":
        actor(step.actor).expression = step.expression;
        break;
      case "aside":
        if (step.on) emptyHanded.add(step.actor);
        else emptyHanded.delete(step.actor);
        break;
      case "emote":
        if (active) actor(step.actor).emote = step.emote;
        break;
      case "hop":
      case "shake":
      case "lean":
      case "bob": {
        if (!active) break;
        const nudge = nudgeOf(step, elapsed, share);
        if (nudgesProp(step, cast)) {
          const so = propNudges.get(step.actor) ?? { x: 0, y: 0 };
          propNudges.set(step.actor, { x: so.x + nudge.x, y: so.y + nudge.y });
          break;
        }
        const state = actor(step.actor);
        state.nudge = { x: state.nudge.x + nudge.x, y: state.nudge.y + nudge.y };
        break;
      }
      case "carry": {
        const held = placed.get(step.prop);
        const sprite = step.sprite ?? held?.sprite ?? "missing";
        const at = held?.at ?? actor(step.actor).at;
        const { inFrame, frames } = step;
        placed.set(step.prop, {
          lit: false,
          ...held,
          sprite,
          at,
          lift: 0,
          carrier: step.actor,
          inFrame,
          frames,
        });
        break;
      }
      case "drop": {
        const held = placed.get(step.prop);
        if (held) {
          placed.set(step.prop, {
            ...held,
            at: clip.to ?? held.at,
            lift: 0,
            carrier: null,
            inFrame: false,
          });
        }
        break;
      }
      case "spawn":
        placed.set(step.prop, {
          sprite: step.sprite,
          at: clip.to ?? SPOTS.fire,
          lift: 0,
          lit: step.lit,
          carrier: null,
          inFrame: false,
          frames: "carry",
          depth: step.depth,
        });
        break;
      case "arc": {
        const held = placed.get(step.prop);
        if (!held) break;
        const at = lerp(clip.from ?? held.at, clip.to ?? held.at, share);
        const lift = Math.round(4 * step.height * share * (1 - share));
        placed.set(step.prop, { ...held, at, lift, carrier: null, inFrame: false });
        break;
      }
      case "remove":
        placed.delete(step.prop);
        break;
      case "swap":
        swappedAt = clip.start;
        blinks = step.blink;
        break;
      case "hide":
        hidden.add(step.id);
        shown.delete(step.id);
        break;
      case "show":
        shown.add(step.id);
        hidden.delete(step.id);
        break;
      case "raise":
        shown.add(step.id);
        hidden.delete(step.id);
        raised.set(step.id, share);
        break;
      case "redraw":
        if (step.sprite === null) redrawn.delete(step.id);
        else redrawn.set(step.id, { sprite: step.sprite, lit: step.lit });
        break;
      case "dusk":
        dusk = share;
        break;
      case "rain":
        if (active) rain = Math.min(1, elapsed / RAIN_EASE_MS, (length - elapsed) / RAIN_EASE_MS);
        break;
      case "wait":
        break;
    }
  }

  const swapped = swappedAt !== null;
  const sinceSwap = swappedAt === null ? 0 : time - swappedAt;
  const blinkedOut =
    swapped && blinks && sinceSwap < BLINK_FOR_MS && Math.floor(sinceSwap / BLINK_MS) % 2 === 1;

  const actors: ActorPose[] = [];
  for (const [id, { was, home }] of cast) {
    const resting = swapped ? home : was;
    const state = acting.get(id);
    if (!state) {
      if (resting) actors.push(restingPose(resting));
      continue;
    }
    if (!state.onstage) continue;
    const member = resting ?? home ?? was;
    if (!member) continue;
    const settled = !state.busy && sameSpot(state.at, member.at);
    const [standing] = member.row === undefined ? [] : looksOf(member, "stand");
    const carryFrames = carryFramesOf(id);
    const [holding] = carryFrames === undefined ? [] : looksOf(member, carryFrames);
    const [sitting] = member.seated ? looksOf(member, "sit") : [];
    const rest = emptyHanded.has(id) ? (sitting ?? standing ?? member.rest) : member.rest;
    const still = holding ?? (settled ? rest : (standing ?? rest));
    actors.push({
      id,
      member,
      at: state.at,
      nudge: state.nudge,
      facing: state.facing,
      look: state.look ?? still,
      acting: state.busy,
      seated: settled && !holding && member.seated,
      expression: state.expression,
      emote: state.emote,
    });
  }

  const poses = new Map(actors.map((pose) => [pose.id, pose]));
  const inTheFrames = (prop: Placed) => {
    const carrier = prop.inFrame && prop.carrier ? poses.get(prop.carrier) : undefined;
    return carrier !== undefined && looksOf(carrier.member, prop.frames).length > 0;
  };
  const drawn = [...placed].filter(([, prop]) => !inTheFrames(prop));
  const props: PropPose[] = drawn.map(([id, prop]) => {
    const carrier = prop.carrier ? poses.get(prop.carrier) : undefined;
    const nudge = propNudges.get(id) ?? { x: 0, y: 0 };
    if (!carrier) {
      return {
        id,
        sprite: prop.sprite,
        at: { x: prop.at.x + nudge.x, y: prop.at.y },
        lift: prop.lift - nudge.y,
        depth: prop.depth ?? prop.at.y,
        lit: prop.lit,
        flipped: false,
      };
    }
    const hands = HANDS[carrier.member.row === undefined ? "animal" : "person"];
    const left = carrier.facing === "left";
    return {
      id,
      sprite: prop.sprite,
      at: {
        x: carrier.at.x + carrier.nudge.x + nudge.x + (left ? -hands.x : hands.x),
        y: carrier.at.y,
      },
      lift: -hands.y - carrier.nudge.y - nudge.y,
      depth: carrier.at.y + 0.5,
      lit: prop.lit,
      flipped: left,
    };
  });

  return { swapped, blinkedOut, actors, props, hidden, shown, raised, redrawn, dusk, rain };
}

export function restingPose(member: Member): ActorPose {
  return {
    id: member.id,
    member,
    at: member.at,
    nudge: { x: 0, y: 0 },
    facing: member.facing,
    look: member.rest,
    acting: false,
    seated: member.seated,
    expression: null,
    emote: null,
  };
}

/**
 * What a script leaves out of place: an actor that ends away from where it rests, or a prop
 * still in the scene. Each is a jump on screen when the cinematic hands back to the idle camp.
 */
export function looseEnds(compiled: Compiled): string[] {
  const { actors, props, swapped, redrawn } = stagingAt(compiled, compiled.duration);
  const home = new Map(castOf(compiled.after).map((member) => [member.id, member]));
  const strays = actors
    .filter((pose) => !home.has(pose.id) || !sameSpot(pose.at, home.get(pose.id)?.at ?? pose.at))
    .map((pose) => `${pose.id} ends away from where it rests`);
  const turned = actors
    .filter((pose) => home.has(pose.id) && pose.facing !== home.get(pose.id)?.facing)
    .map((pose) => `${pose.id} ends facing the wrong way`);
  const missing = [...home.keys()]
    .filter((id) => !actors.some((pose) => pose.id === id))
    .map((id) => `${id} is not on stage at the end`);
  const left = props.map((prop) => `${prop.id} is never removed`);
  const restyled = [...redrawn.keys()].map((id) => `${id} is still redrawn`);
  return [
    ...strays,
    ...turned,
    ...missing,
    ...left,
    ...restyled,
    ...(swapped ? [] : ["the picture never swaps"]),
  ];
}
