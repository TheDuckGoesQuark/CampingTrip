import { describe, expect, it } from "vitest";

import { type Item, play } from "../engine/rules";
import { castOf } from "./cast";
import { blinks, FRAME_MS, idleLook, leapOf } from "./idle";
import { SCENE, WIDE_TOP } from "./layout";
import { type DrawOp, sceneOf } from "./scene";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];
const after = (turns: number) => play(BEST.slice(0, turns));
const every = (ms: number, until: number) =>
  Array.from({ length: Math.ceil(until / ms) }, (_, tick) => tick * ms);
const FISH_GAP = 5000;
const gridOf = (ops: readonly DrawOp[], id: string) => {
  const op = ops.find((candidate) => candidate.id === id);
  return op && op.kind !== "person" ? op.grid : undefined;
};

describe("blinking", () => {
  it("shuts an actor's eyes briefly, and mostly leaves them open", () => {
    const shut = every(10, 30_000).filter((clock) => blinks("jordan", clock));
    expect(shut.length).toBeGreaterThan(0);
    expect(shut.length).toBeLessThan(300);
  });

  it("gives each actor its own beat", () => {
    const beat = (id: string) =>
      every(10, 30_000)
        .filter((clock) => blinks(id, clock))
        .join();
    expect(new Set(["jordan", "friend", "crowd0", "crowd1"].map(beat)).size).toBe(4);
  });

  it("marks a blinking person in the scene", () => {
    const camp = after(1);
    const marked = every(10, 30_000).filter((clock) => {
      const op = sceneOf(camp, clock).ops.find((candidate) => candidate.id === "jordan");
      return op?.kind === "person" && op.face?.column === 0;
    });
    expect(marked).toEqual(every(10, 30_000).filter((clock) => blinks("jordan", clock)));
  });
});

describe("the cat at rest", () => {
  const cat = (turns: number) => castOf(after(turns)).find((member) => member.id === "cat")!;

  it("flicks its tail and blinks while it sits", () => {
    const looks = new Set(
      every(20, 20_000).map((clock) => JSON.stringify(idleLook(cat(3), clock))),
    );
    expect([...looks].sort()).toEqual(
      ["catSitBlink", "catSitTailB", "catSitting"].map((grid) => JSON.stringify({ grid })),
    );
  });

  it("is the same at the same instant", () => {
    expect(idleLook(cat(3), 4321)).toEqual(idleLook(cat(3), 4321));
  });

  it("breathes slowly in its sleep at night", () => {
    const asleep = cat(4);
    const looks = every(100, 5000).map((clock) => JSON.stringify(idleLook(asleep, clock)));
    expect(new Set(looks)).toEqual(
      new Set(["catAsleep", "catAsleepB"].map((grid) => JSON.stringify({ grid }))),
    );
    const changes = looks.filter((look, index) => index > 0 && look !== looks[index - 1]);
    expect(changes.length).toBeLessThan(6);
  });

  it("is drawn that way in the idle scene", () => {
    const grids = new Set(
      every(20, 20_000).map((clock) => gridOf(sceneOf(after(3), clock).ops, "cat")),
    );
    expect(grids.has("catSitTailB")).toBe(true);
  });

  it("strums the guitar while the player rests with it", () => {
    const frames = new Set(
      every(100, 2000).map((clock) => {
        const op = sceneOf(after(8), clock).ops.find((candidate) => candidate.id === "jordan");
        return op?.kind === "person" && op.frame;
      }),
    );
    expect(frames.size).toBe(2);
  });

  it("has the goose look about now and then until it is fed", () => {
    const camp = play(["tent", "shovel", "berries", "axe"]);
    expect(camp.items.berries).toBe("goose");
    const grids = new Set(
      every(100, 8000).map((clock) => gridOf(sceneOf(camp, clock).ops, "goose")),
    );
    expect(grids).toEqual(new Set(["goose", "gooseIdleB"]));
  });
});

describe("fire and water", () => {
  it("flickers the fire between its two frames", () => {
    expect(gridOf(sceneOf(after(3), 0).ops, "fire")).toBe("campfireSmallA");
    expect(gridOf(sceneOf(after(3), FRAME_MS).ops, "fire")).toBe("campfireSmallB");
    expect(gridOf(sceneOf(after(3), FRAME_MS * 2).ops, "fire")).toBe("campfireSmallA");
  });

  it("shimmers the water", () => {
    expect(gridOf(sceneOf(after(5), 0).ops, "water")).toBe("pondToChannel");
    expect(gridOf(sceneOf(after(5), FRAME_MS).ops, "water")).toBe("pondToChannelB");
  });
});

describe("fish", () => {
  const wide = after(7);

  it("jump only once the river runs wide", () => {
    expect(wide.items.shovel).toBe("wide");
    expect(every(50, 20_000).some((clock) => leapOf(after(6), clock))).toBe(false);
    expect(every(50, 20_000).some((clock) => leapOf(wide, clock))).toBe(true);
  });

  it("jump now and then, not all the time", () => {
    const airborne = every(50, 60_000).filter((clock) => leapOf(wide, clock));
    expect(airborne.length / every(50, 60_000).length).toBeLessThan(0.3);
  });

  it("leap through the jump frames in order, then leave a splash", () => {
    const first = every(20, FISH_GAP)
      .map((clock) => leapOf(wide, clock))
      .filter((leap) => leap !== null);
    const grids = first.map((leap) => leap.grid).filter((grid, at, all) => grid !== all[at - 1]);
    expect(grids).toEqual([
      "fishJumpA",
      "fishJumpB",
      "fishJumpC",
      "fishJumpD",
      "splashRingA",
      "splashRingB",
    ]);
    for (const leap of first) {
      expect(leap.at.y).toBeGreaterThan(WIDE_TOP);
      expect(leap.at.y).toBeLessThan(WIDE_TOP + 18);
      expect(leap.at.x).toBeGreaterThan(11);
      expect(leap.at.x).toBeLessThan(SCENE.width - 11);
    }
  });

  it("are drawn while in the air", () => {
    const seen = every(50, 6000).filter((clock) => gridOf(sceneOf(wide, clock).ops, "fish"));
    expect(seen.length).toBeGreaterThan(0);
  });
});
