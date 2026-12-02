import { apply, type Camp, play, type Transition } from "../engine/rules";
import { CROWD, edgeFor, PATHS, type Point } from "./layout";

export interface Walk {
  readonly actor: string;
  readonly path: readonly Point[];
}

export interface Animation {
  /** Milliseconds. */
  readonly duration: number;
  /** The share of the animation after which the camp is drawn as the transition leaves it. */
  readonly switchAt: number;
  readonly walks: readonly Walk[];
  /** The id of a drawn thing that rises from the ground as the animation plays. */
  readonly raise?: string;
  /** A match burns at the fire until the switch. */
  readonly flare?: boolean;
}

export interface Playing {
  readonly transition: Transition;
  readonly animation: Animation;
  /** From 0 to 1. */
  readonly progress: number;
}

/** Art pixels per millisecond. */
const WALK_SPEED = 0.11;
const HOLD_MS = 700;

export function lengthOf(path: readonly Point[]): number {
  return path
    .slice(1)
    .reduce(
      (total, point, index) => total + Math.hypot(point.x - path[index].x, point.y - path[index].y),
      0,
    );
}

/** The point a share of the way along a path, and whether it is heading left there. */
export function along(path: readonly Point[], share: number): Point & { leftward: boolean } {
  let remaining = Math.min(Math.max(share, 0), 1) * lengthOf(path);
  for (let index = 1; index < path.length; index++) {
    const from = path[index - 1];
    const to = path[index];
    const leg = Math.hypot(to.x - from.x, to.y - from.y);
    if (remaining <= leg || index === path.length - 1) {
      const part = leg === 0 ? 1 : Math.min(remaining / leg, 1);
      return {
        x: Math.round(from.x + (to.x - from.x) * part),
        y: Math.round(from.y + (to.y - from.y) * part),
        leftward: to.x < from.x,
      };
    }
    remaining -= leg;
  }
  return { ...path[0], leftward: false };
}

function hold(extra: Partial<Animation> = {}): Animation {
  return { duration: HOLD_MS, switchAt: 0, walks: [], ...extra };
}

function walking(walks: readonly Walk[], extra: Partial<Animation> = {}): Animation {
  const longest = Math.max(...walks.map((walk) => lengthOf(walk.path)));
  return { duration: Math.max(HOLD_MS, longest / WALK_SPEED), switchAt: 0, walks, ...extra };
}

/** How one transition plays: who walks where, and when the camp changes under them. */
export function animationOf(transition: Transition): Animation {
  const { item, to } = transition;
  if (to === "waiting") return hold();

  switch (item) {
    case "tent":
      if (to === "pitched") {
        return walking([{ actor: "jordan", path: PATHS.arrive }], { raise: "tent" });
      }
      return to === "twoTents" ? hold({ raise: "tentFriend" }) : hold();
    case "axe":
      if (to === "idle") return hold();
      return walking([{ actor: "jordan", path: PATHS.forestAndBack }], { switchAt: 0.95 });
    case "shovel":
      if (to !== "bowl") return hold();
      return walking([{ actor: "jordan", path: PATHS.digAndBack }], { switchAt: 0.5 });
    case "matches":
      if (to === "spent") return hold({ duration: HOLD_MS * 2, switchAt: 0.7, flare: true });
      if (to === "lit" || to === "litWithGuitar") {
        return walking([{ actor: "cat", path: PATHS.catArrives }], { switchAt: 0.4, flare: true });
      }
      return to === "night" ? hold({ duration: HOLD_MS * 2 }) : hold();
    case "berries":
      if (to === "goose") return walking([{ actor: "goose", path: PATHS.gooseArrives }]);
      if (to === "gooseByFire") return walking([{ actor: "goose", path: PATHS.gooseToFire }]);
      return hold();
    case "lights":
      if (to === "held") return walking([{ actor: "friend", path: PATHS.friendArrives }]);
      return hold();
    case "moka":
      return hold();
    case "guitar":
      if (to !== "gathering") return hold();
      return walking(
        CROWD.map((member) => ({ actor: member.id, path: [edgeFor(member.at), member.at] })),
      );
  }
}

/** A turn part-way through being shown: the camp so far, and the transitions still to play. */
export interface Timeline {
  readonly base: Camp;
  readonly queue: readonly Transition[];
  readonly startedAt: number;
}

export function timelineOf(camp: Camp, now: number): Timeline {
  return { base: play(camp.placed.slice(0, -1)), queue: camp.lastTurn, startedAt: now };
}

export function advance(timeline: Timeline, now: number): Timeline {
  let { base, queue, startedAt } = timeline;
  while (queue.length > 0) {
    const { duration } = animationOf(queue[0]);
    if (now - startedAt < duration) break;
    base = apply(base, queue[0]);
    queue = queue.slice(1);
    startedAt += duration;
  }
  return { base, queue, startedAt };
}

export function playingOf(timeline: Timeline, now: number): Playing | undefined {
  const transition = timeline.queue[0];
  if (!transition) return undefined;
  const animation = animationOf(transition);
  const progress = Math.min(Math.max((now - timeline.startedAt) / animation.duration, 0), 1);
  return { transition, animation, progress };
}
