import { describe, expect, it } from "vitest";

import {
  emptyWorld,
  finalWorld,
  legsOf,
  place,
  play,
  STATIONS,
  TRACKS,
  type Train,
  TRAINS,
  type World,
} from "./railway";

function orders(items: readonly Train[]): Train[][] {
  if (items.length === 0) return [[]];
  return items.flatMap((first) =>
    orders(items.filter((i) => i !== first)).map((rest) => [first, ...rest]),
  );
}

const endOf = (order: readonly Train[]) => play(order).at(-1)!.world;

describe("railway", () => {
  it("brings every train to the end of its line when placed pot, fire, forest", () => {
    expect(endOf(["pot", "fire", "forest"])).toEqual(finalWorld);
  });

  it("wins in exactly one of the six orders", () => {
    const winners = orders(TRAINS).filter((o) => endOf(o).pot === "tea");
    expect(winners).toEqual([["pot", "fire", "forest"]]);
  });

  it("smashes the pot when the fire comes before it", () => {
    expect(endOf(["fire", "pot", "forest"]).pot).toBe("smashed");
    expect(endOf(["fire", "forest", "pot"]).pot).toBe("smashed");
  });

  it("reads every guard from the world before anyone moves", () => {
    const vase: World = { ...emptyWorld, pot: "vase" };
    expect(place(vase, "fire").moves).toEqual([
      { train: "pot", from: "vase", to: "onFire", guard: 'fire === "small"' },
      { train: "fire", from: "small", to: "smoulder", guard: 'pot !== "onFire"' },
    ]);
  });

  it("lists a turn's legs with the placed item's exit from the depot first", () => {
    const [, second] = play(["pot", "fire"]);
    expect(legsOf(second).map((m) => `${m.train}:${m.from}->${m.to}`)).toEqual([
      "fire:absent->small",
      "pot:vase->onFire",
      "fire:small->smoulder",
    ]);
  });

  it("leaves unplaced trains in the depot", () => {
    expect(place(emptyWorld, "pot").world).toEqual({ ...emptyWorld, pot: "vase" });
  });

  it("reaches every station and runs every edge across all orders", () => {
    const turns = orders(TRAINS).flatMap((o) => play(o));
    const worlds = [emptyWorld, ...turns.flatMap((t) => [t.arrived, t.world])];
    for (const train of TRAINS) {
      expect(new Set(worlds.map((w) => w[train]))).toEqual(new Set(STATIONS[train]));
      const fired = new Set(
        turns
          .flatMap((t) => t.moves.filter((m) => m.train === train))
          .map((m) => `${m.from}->${m.to}`),
      );
      for (const edge of TRACKS[train]) expect(fired).toContain(`${edge.from}->${edge.to}`);
    }
  });
});
