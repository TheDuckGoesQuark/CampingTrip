import { describe, expect, it } from "vitest";

import { CROWD_ROWS } from "../art/people";
import { type Item, ITEMS, play, type Transition } from "../engine/rules";
import { advance, along, animationOf, lengthOf, playingOf, timelineOf } from "./animation";
import { CROWD, FOREST_FOOT, HOMES, SCENE } from "./layout";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];

describe("along", () => {
  const path = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ];

  it("starts and ends on the path's ends", () => {
    expect(along(path, 0)).toMatchObject({ x: 0, y: 0 });
    expect(along(path, 1)).toMatchObject({ x: 0, y: 10 });
  });

  it("measures by distance walked, not by leg", () => {
    expect(lengthOf(path)).toBe(30);
    expect(along(path, 0.5)).toMatchObject({ x: 10, y: 5 });
  });

  it("says when the walker is heading left", () => {
    expect(along(path, 0.1).leftward).toBe(false);
    expect(along(path, 0.9).leftward).toBe(true);
  });
});

describe("animationOf", () => {
  it("gives every transition of every opening a length and a switch inside it", () => {
    const transitions: Transition[] = ITEMS.flatMap((first) =>
      ITEMS.flatMap(
        (_, turns) =>
          play([first, ...BEST.filter((item) => item !== first)].slice(0, turns + 1)).lastTurn,
      ),
    );
    for (const transition of transitions) {
      const animation = animationOf(transition);
      expect(animation.duration).toBeGreaterThan(0);
      expect(animation.switchAt).toBeGreaterThanOrEqual(0);
      expect(animation.switchAt).toBeLessThanOrEqual(1);
      for (const walk of animation.walks) expect(walk.path.length).toBeGreaterThan(1);
    }
  });

  it("sends the player to the forest and home again for a log", () => {
    const { walks, switchAt } = animationOf({ item: "axe", from: "log1", to: "log2" });
    const [walk] = walks;
    expect(walk.actor).toBe("jordan");
    expect(walk.path[0]).toEqual(HOMES.jordan);
    expect(walk.path.at(-1)).toEqual(HOMES.jordan);
    expect(Math.min(...walk.path.map((point) => point.y))).toBe(FOREST_FOOT);
    expect(switchAt).toBeGreaterThan(0.5);
  });

  it("walks the friend in from off the edge", () => {
    const [walk] = animationOf({ item: "lights", from: "unplaced", to: "held" }).walks;
    expect(walk.actor).toBe("friend");
    expect(walk.path[0].x).toBeGreaterThan(SCENE.width);
    expect(walk.path.at(-1)).toEqual(HOMES.friend);
  });

  it("walks each of the crowd in from the nearer edge to their own place", () => {
    const { walks } = animationOf({ item: "guitar", from: "unplaced", to: "gathering" });
    expect(walks).toHaveLength(CROWD_ROWS.length);
    for (const [index, walk] of walks.entries()) {
      const start = walk.path[0];
      const end = walk.path.at(-1);
      expect(end).toEqual(CROWD[index].at);
      expect(start.x < 0 || start.x > SCENE.width).toBe(true);
      expect(start.x < 0).toBe(CROWD[index].at.x < SCENE.width / 2);
    }
  });

  it("holds still for a change nobody walks for", () => {
    expect(animationOf({ item: "moka", from: "fresh", to: "stale" }).walks).toEqual([]);
    expect(animationOf({ item: "axe", from: "unplaced", to: "waiting" }).walks).toEqual([]);
  });
});

describe("the timeline of a turn", () => {
  const camp = play(BEST.slice(0, 3));

  it("starts from the camp as the turn found it", () => {
    const timeline = timelineOf(camp, 1000);
    expect(timeline.base).toEqual(play(BEST.slice(0, 2)));
    expect(timeline.queue).toEqual(camp.lastTurn);
  });

  it("plays the turn's transitions one after another, in order", () => {
    const timeline = timelineOf(camp, 1000);
    const [first, second] = camp.lastTurn;
    expect(playingOf(timeline, 1000)).toMatchObject({ transition: first, progress: 0 });

    const next = advance(timeline, 1000 + animationOf(first).duration);
    expect(playingOf(next, 1000 + animationOf(first).duration)).toMatchObject({
      transition: second,
      progress: 0,
    });
  });

  it("ends on the camp the turn made, with nothing left to play", () => {
    const done = advance(timelineOf(camp, 0), 60_000);
    expect(done.queue).toEqual([]);
    expect(done.base.items).toEqual(camp.items);
    expect(playingOf(done, 60_000)).toBeUndefined();
  });
});
