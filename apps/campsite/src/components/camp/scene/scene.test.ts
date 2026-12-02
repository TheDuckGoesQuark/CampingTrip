import { describe, expect, it } from "vitest";

import { CROWD_ROWS, JORDAN_GUITAR_FRAME } from "../art/people";
import { type Camp, emptyCamp, type Item, ITEMS, play, press } from "../engine/rules";
import { animationOf, type Playing } from "./animation";
import { GRIDS } from "./grids";
import { FOREST_FOOT, HOMES, SCENE } from "./layout";
import { type DrawOp, sceneOf } from "./scene";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];

const after = (turns: number, order: Item[] = BEST) => play(order.slice(0, turns));
const ids = (ops: readonly DrawOp[]) => ops.map((op) => op.id);
const find = (ops: readonly DrawOp[], id: string) => ops.find((op) => op.id === id);
const gridOf = (ops: readonly DrawOp[], id: string) => {
  const op = find(ops, id);
  return op && op.kind !== "person" ? op.grid : undefined;
};

/** The first transition of a press, part-way through. */
function midTurn(before: Camp, item: Item, progress: number, index = 0): Playing {
  const transition = press(before, item).lastTurn[index];
  return { transition, animation: animationOf(transition), progress };
}

describe("sceneOf", () => {
  it("draws an empty clearing as grass and forest", () => {
    const scene = sceneOf(emptyCamp, 0);
    expect(ids(scene.ops)).toEqual(["grass", "forest0", "forest1", "forest2"]);
    expect(scene.night).toBe(0);
    expect(scene.glow).toBeNull();
  });

  it("puts up the tent and the player with it", () => {
    const { ops } = sceneOf(after(1), 0);
    expect(ids(ops)).toEqual(expect.arrayContaining(["tent", "jordan"]));
  });

  it("draws nearer things over further ones", () => {
    const order = ids(sceneOf(after(1), 0).ops);
    expect(order.indexOf("jordan")).toBeGreaterThan(order.indexOf("tent"));
    expect(order.indexOf("tent")).toBeGreaterThan(order.indexOf("forest2"));
  });

  it("leaves a pressed item lying in the grass until there is a tent", () => {
    const { ops } = sceneOf(play(["axe", "guitar"]), 0);
    expect(ids(ops)).toEqual(expect.arrayContaining(["axe", "guitar"]));
    expect(find(ops, "jordan")).toBeUndefined();
  });

  it("grows the wood pile with the log count", () => {
    const piles = (camp: Camp) => ids(sceneOf(camp, 0).ops).filter((id) => id.startsWith("pile"));
    expect(piles(after(2))).toEqual(["pile0a"]);
    expect(piles(after(3)).sort()).toEqual(["pile0a", "pile0b"]);
    expect(piles(after(4))).toEqual(["pile0"]);
    expect(piles(after(8))).toEqual(["pile2", "pile0", "pile1"]);
  });

  it("stacks an unlit fire once there are logs, and lights it with the matches", () => {
    expect(gridOf(sceneOf(after(2), 0).ops, "fire")).toBe("campfireUnlit");
    expect(gridOf(sceneOf(after(3), 0).ops, "fire")).toBe("campfireSmallA");
    expect(gridOf(sceneOf(after(8), 0).ops, "fire")).toBe("campfireLargeA");
  });

  it("flickers between a sprite's two frames as the clock runs", () => {
    const camp = after(3);
    expect(gridOf(sceneOf(camp, 0).ops, "fire")).toBe("campfireSmallA");
    expect(gridOf(sceneOf(camp, 400).ops, "fire")).toBe("campfireSmallB");
  });

  it("brings the cat with the fire, and puts it to sleep at night", () => {
    expect(gridOf(sceneOf(after(3), 0).ops, "cat")).toBe("catSitting");
    const night = sceneOf(after(4), 0);
    expect(gridOf(night.ops, "cat")).toBe("catAsleep");
    expect(night.night).toBe(1);
    expect(night.glow).not.toBeNull();
  });

  it("bridges the stream when there is a big log", () => {
    const { ops } = sceneOf(after(6), 0);
    expect(gridOf(ops, "water")).toBe("riverStreamA");
    expect(gridOf(ops, "bridge")).toBe("bridgeStream");
  });

  it("leaves the stream without a bridge when the forest is cut off", () => {
    const { ops } = sceneOf(play(["tent", "shovel", "berries", "lights", "moka"]), 0);
    expect(gridOf(ops, "water")).toBe("riverWideA");
    expect(find(ops, "bridge")).toBeUndefined();
  });

  it("draws the friend, her tent and the unlit lights when she arrives", () => {
    const { ops } = sceneOf(after(6), 0);
    expect(ids(ops)).toEqual(expect.arrayContaining(["friend", "tentFriend", "lights-between0"]));
    expect(gridOf(ops, "lights-between0")).toBe("fairyLightsUnlit");
  });

  it("marks what shines at night as lit", () => {
    const { ops } = sceneOf(after(8), 0);
    const lit = ops.filter((op) => op.kind === "grid" && op.lit).map((op) => op.id);
    expect(lit).toEqual(expect.arrayContaining(["fire", "pot", "moka", "lights-top0", "note0"]));
    expect(lit).not.toContain("tent");
  });

  it("puts the pot in front of the fire it sits on", () => {
    const order = ids(sceneOf(after(8), 0).ops);
    expect(order.indexOf("pot")).toBeGreaterThan(order.indexOf("fire"));
  });

  it("gathers the whole crowd, with the player holding the guitar", () => {
    const { ops } = sceneOf(after(8), 0);
    const crowd = ops.filter((op) => op.id.startsWith("crowd"));
    expect(crowd.map((op) => op.kind === "person" && op.row).sort()).toEqual(
      [...CROWD_ROWS].sort(),
    );
    expect(find(ops, "jordan")).toMatchObject({ frame: JORDAN_GUITAR_FRAME });
  });

  it("chars the guitar by the fire it was burnt on", () => {
    const { ops } = sceneOf(play(["tent", "guitar", "matches"]), 0);
    expect(gridOf(ops, "guitar")).toBe("guitarBurnt");
    expect(find(ops, "jordan")).toMatchObject({ frame: 0 });
  });

  it("draws every camp a game can reach from known sprites, inside the scene", () => {
    const orders = ITEMS.flatMap((_, shift) => {
      const turned = [...ITEMS.slice(shift), ...ITEMS.slice(0, shift)];
      return [turned, [...turned].reverse(), [...BEST.slice(0, shift), ...turned.slice(shift)]];
    });
    for (const order of orders) {
      for (let turns = 0; turns <= order.length; turns++) {
        for (const op of sceneOf(play(order.slice(0, turns)), 0).ops) {
          if (op.kind !== "person") expect(GRIDS).toHaveProperty(op.grid);
          expect(op.x).toBeLessThan(SCENE.width);
          expect(op.y).toBeLessThan(SCENE.height);
        }
      }
    }
  });
});

describe("sceneOf, while a transition plays", () => {
  it("walks the player to the forest and grows the pile only once he is back", () => {
    const before = after(1);
    const half = sceneOf(before, 0, midTurn(before, "axe", 0.5));
    expect(find(half.ops, "jordan")).toMatchObject({ x: 96 - 16, y: FOREST_FOOT - 48 });
    expect(find(half.ops, "pile0a")).toBeUndefined();

    const done = sceneOf(before, 0, midTurn(before, "axe", 1));
    expect(find(done.ops, "jordan")).toMatchObject({ x: HOMES.jordan.x - 16, frame: 0 });
    expect(find(done.ops, "pile0a")).toBeDefined();
  });

  it("uses the walk frames while moving, turned to face the way it goes", () => {
    const before = after(1);
    const out = find(sceneOf(before, 0, midTurn(before, "axe", 0.1)).ops, "jordan");
    const back = find(sceneOf(before, 0, midTurn(before, "axe", 0.9)).ops, "jordan");
    expect(out).toMatchObject({ kind: "person", flipped: false });
    expect(back).toMatchObject({ kind: "person", flipped: true });
    expect([1, 2]).toContain(out?.kind === "person" && out.frame);
  });

  it("raises the tent from the ground", () => {
    const early = find(sceneOf(emptyCamp, 0, midTurn(emptyCamp, "tent", 0.3)).ops, "tent");
    const late = find(sceneOf(emptyCamp, 0, midTurn(emptyCamp, "tent", 0.9)).ops, "tent");
    expect(early).toMatchObject({ reveal: 0.5 });
    expect(late).toMatchObject({ reveal: 1 });
  });

  it("burns a match at the fire before the fire catches", () => {
    const before = after(2);
    const striking = sceneOf(before, 0, midTurn(before, "matches", 0.1));
    expect(find(striking.ops, "flare")).toBeDefined();
    expect(gridOf(striking.ops, "fire")).toBe("campfireUnlit");

    const caught = sceneOf(before, 0, midTurn(before, "matches", 0.6));
    expect(find(caught.ops, "flare")).toBeUndefined();
    expect(gridOf(caught.ops, "fire")).toBe("campfireSmallA");
    expect(gridOf(caught.ops, "cat")).toMatch(/^catWalk/);
  });

  it("darkens gradually as night falls", () => {
    const before = after(3);
    const dusk = sceneOf(before, 0, midTurn(before, "shovel", 0.25, 2));
    expect(dusk.night).toBeCloseTo(0.25);
  });

  it("blinks in whatever a transition adds", () => {
    const before = after(4);
    const blink = (progress: number) =>
      find(sceneOf(before, 0, midTurn(before, "berries", progress)).ops, "berries");
    expect(blink(0.05)).toBeDefined();
    expect(blink(0.2)).toBeUndefined();
    expect(blink(0.95)).toBeDefined();
  });
});
