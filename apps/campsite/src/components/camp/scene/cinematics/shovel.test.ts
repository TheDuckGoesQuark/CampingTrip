import { describe, expect, it } from "vitest";

import { apply, type Item, play, press } from "../../engine/rules";
import type { Look } from "../cast";
import {
  COURSE_TILES,
  FOREST_FOOT,
  HOMES,
  type Point,
  POND,
  POND_TILE,
  SEATS,
  SKY,
  SPOTS,
} from "../layout";
import { type DrawOp, sceneOf } from "../scene";
import { sceneAt, turnOf } from "../turn";
import { type Compiled, looseEnds, stagingAt } from "./evaluate";
import { cinematicFor } from "./index";

/** The first cinematic that takes the shovel to `to` in a game played in `order`. */
function shovelOf(order: Item[], to: string): Compiled {
  for (let turn = 0; turn < order.length; turn += 1) {
    const turnStart = play(order.slice(0, turn));
    let before = turnStart;
    for (const transition of press(turnStart, order[turn]).lastTurn) {
      const after = apply(before, transition);
      if (transition.item === "shovel" && transition.to === to) {
        return cinematicFor(transition, { before, after, turnStart });
      }
      before = after;
    }
  }
  throw new Error(`the shovel never comes to ${to} in that game`);
}

const BY_A_FIRE: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka"];
const NO_FIRE: Item[] = ["tent", "axe", "berries", "shovel", "lights", "moka", "guitar"];
const NO_AXE: Item[] = ["tent", "shovel", "berries", "lights", "moka"];
const SHOVEL_FIRST: Item[] = ["shovel", "tent", "berries"];

const frameOf = (look: Look | undefined) => (look && "frame" in look ? look.frame : look?.grid);
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const startOf = (
  compiled: Compiled,
  matches: (step: Compiled["clips"][number]["step"]) => boolean,
) => compiled.clips.find((clip) => matches(clip.step))!.start;
const swapOf = (compiled: Compiled) => startOf(compiled, (step) => step.do === "swap");
const shownAt = (compiled: Compiled, id: string) =>
  startOf(compiled, (step) => step.do === "show" && step.id === id);
const jordanAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).actors.find((actor) => actor.id === "jordan")!;
const bigLogsAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).props.filter((prop) => prop.sprite === "sittingLogLeft");
const gridOf = (ops: readonly DrawOp[], id: string) => {
  const op = ops.find((drawn) => drawn.id === id);
  return op && op.kind !== "person" ? op.grid : undefined;
};
const opsAt = (compiled: Compiled, time: number) =>
  sceneOf(compiled.before, 0, { cinematic: compiled, time }).ops;
const tentAt = (compiled: Compiled, time: number) => gridOf(opsAt(compiled, time), "tent");
const fireAt = (compiled: Compiled, time: number) => gridOf(opsAt(compiled, time), "fire");
const onStage = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).actors.map((actor) => actor.id);
const ticks = (from: number, to: number) =>
  Array.from({ length: Math.floor((to - from) / 100) }, (_, tick) => from + tick * 100);

describe.each([
  ["by his tent", ["tent", "shovel"] as Item[]],
  ["by a burning fire", ["tent", "axe", "matches", "shovel"] as Item[]],
  ["where it was left before the tent", SHOVEL_FIRST],
  ["where it was left, with a fire lit since", ["matches", "shovel", "tent", "axe"] as Item[]],
])("digging the bowl with the shovel %s", (_, order) => {
  const compiled = shovelOf(order, "bowl");
  const inHand = startOf(compiled, (step) => step.do === "carry" && step.prop === "spade");
  const planted = shownAt(compiled, "shovel");

  it("walks with the shovel over his shoulder", () => {
    const walks = compiled.clips.filter(
      (clip) => clip.step.do === "walk" && clip.start >= inHand && clip.end <= planted,
    );
    expect(walks.length).toBeGreaterThan(0);
    for (const { start, end } of walks) {
      expect(frameOf(jordanAt(compiled, (start + end) / 2).look)).toMatch(/^carryShovel/);
    }
  });

  it("digs beside the pond", () => {
    const digging = jordanAt(compiled, swapOf(compiled));
    expect(frameOf(digging.look)).toMatch(/^dig/);
    expect(apart(digging.at, POND)).toBeLessThan(20);
  });

  it("never lets go of the shovel until he plants it at his feet", () => {
    const thrown = compiled.clips.filter(
      ({ step, start }) => step.do === "arc" && step.prop === "spade" && start >= inHand,
    );
    expect(thrown).toEqual([]);
    for (const time of ticks(inHand, planted)) {
      const shovels = stagingAt(compiled, time).props.filter((prop) =>
        prop.sprite.startsWith("shovel"),
      );
      for (const prop of shovels) {
        expect(apart(prop.at, jordanAt(compiled, time).at)).toBeLessThan(16);
      }
    }
    expect(apart(jordanAt(compiled, planted).at, SPOTS.shovel)).toBeLessThan(16);
    expect(stagingAt(compiled, planted).props).toEqual([]);
  });

  it("ends with him at home", () => {
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe.each([
  ["tossed to him", ["tent", "axe", "matches", "shovel"] as Item[]],
  ["left before the tent", ["matches", "shovel", "tent", "axe"] as Item[]],
])("ringing a burning fire with the shovel %s", (_, order) => {
  const compiled = shovelOf(order, "bowl");
  const ringed = shownAt(compiled, "firePit");

  it("digs the ring with the shovel in his hands and nowhere else", () => {
    expect(compiled.before.items.matches).toBe("lit");
    expect(frameOf(jordanAt(compiled, ringed).look)).toMatch(/^dig/);
    expect(apart(jordanAt(compiled, ringed).at, SPOTS.firePit)).toBeLessThan(30);
    expect(stagingAt(compiled, ringed).hidden.has("shovel")).toBe(true);
    expect(stagingAt(compiled, ringed).props.filter((p) => p.sprite === "shovel")).toEqual([]);
  });

  it("rings the fire before he digs the bowl", () => {
    expect(ringed).toBeLessThan(swapOf(compiled));
  });
});

describe.each([
  ["the log he sits on", BY_A_FIRE, SPOTS.logLeft],
  ["the log by the pile", NO_FIRE, SPOTS.bigLog],
])("bridging the stream with %s", (_, order, lies) => {
  const compiled = shovelOf(order, "stream");
  const lifted = startOf(compiled, (step) => step.do === "carry");
  const bridged = shownAt(compiled, "bridge");

  it("leaves the log lying where it was until he lifts it", () => {
    const [log] = bigLogsAt(compiled, swapOf(compiled));
    expect(log.at).toEqual(lies);
    expect(apart(jordanAt(compiled, lifted).at, lies)).toBeLessThan(30);
  });

  it("lifts it before the bridge appears", () => {
    expect(lifted).toBeLessThan(bridged);
    expect(stagingAt(compiled, lifted).hidden.has("bridge")).toBe(true);
    expect(bigLogsAt(compiled, lifted)).toEqual([]);
    expect(bigLogsAt(compiled, bridged)).toEqual([]);
  });

  it("carries it on his shoulder to the bank", () => {
    const carrying = jordanAt(compiled, lifted + 1000);
    expect(frameOf(carrying.look)).toMatch(/^carryBig/);
    expect(jordanAt(compiled, bridged).at.y).toBeLessThan(SKY + 80);
  });

  it("ends with him standing by his tent", () => {
    expect(looseEnds(compiled)).toEqual([]);
    const resting = jordanAt(compiled, compiled.duration);
    expect(resting.at).toEqual(HOMES.jordan);
    expect(resting.seated).toBe(false);
  });
});

describe.each([
  ["as his seat by the fire", BY_A_FIRE, SPOTS.logLeft, SEATS.left[0]],
  ["by the pile when no fire burns", NO_FIRE, SPOTS.bigLog, HOMES.jordan],
])("widening the river, with a new big log %s", (_, order, lies, rests) => {
  const compiled = shovelOf(order, "wide");
  const widened = swapOf(compiled);
  const shouldered = startOf(
    compiled,
    (step) => step.do === "carry" && step.prop === "replacement",
  );

  it("takes the axe from the pile to go, and leans it back on his return", () => {
    const taken = startOf(compiled, (step) => step.do === "hide" && step.id === "axe");
    expect(taken).toBeLessThan(shouldered);
    expect(frameOf(jordanAt(compiled, taken + 600).look)).toMatch(/^carryAxe/);
    expect(shownAt(compiled, "axe")).toBeGreaterThan(shouldered);
    const home = compiled.clips.filter(({ step }) => step.do === "walk").at(-1)!;
    expect(shownAt(compiled, "axe")).toBeLessThan(home.start);
  });

  it("fetches the log from over the bridge", () => {
    expect(jordanAt(compiled, shouldered).at.y).toBeLessThan(FOREST_FOOT);
    expect(frameOf(jordanAt(compiled, shouldered + 1000).look)).toMatch(/^carryBig/);
  });

  it("has it down before the river widens", () => {
    expect(shouldered).toBeLessThan(widened);
    const [log] = bigLogsAt(compiled, widened - 1);
    expect(log.at).toEqual(lies);
    expect(frameOf(jordanAt(compiled, widened - 1).look)).not.toMatch(/^carryBig/);
  });

  it("hands the log to the picture as the river widens", () => {
    expect(stagingAt(compiled, widened).props.map((prop) => prop.sprite)).not.toContain(
      "sittingLogLeft",
    );
  });

  it("ends with him where he rests", () => {
    expect(looseEnds(compiled)).toEqual([]);
    expect(jordanAt(compiled, compiled.duration).at).toEqual(rests);
  });
});

describe("a river that cuts the forest off", () => {
  it.each(["strandedStream", "strandedWide"])("has no log to carry at %s", (to) => {
    const compiled = shovelOf(NO_AXE, to);
    expect(compiled.clips.filter((clip) => clip.step.do === "carry")).toEqual([]);
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe("the rain filling the dug hole", () => {
  const compiled = shovelOf(BY_A_FIRE, "pond");
  const pouring = compiled.clips.find(({ step }) => step.do === "rain")!;
  const filled = swapOf(compiled);
  const downpour = ticks(pouring.start + 1500, pouring.end - 1000);

  it("brings the clouds over before it pours", () => {
    expect(pouring.start).toBeGreaterThan(1000);
    const clouds = stagingAt(compiled, pouring.start - 1).props.map((prop) => prop.sprite);
    expect(clouds).toContain("rainCloud");
  });

  it("pours for over six seconds", () => {
    expect(pouring.end - pouring.start).toBeGreaterThan(6000);
  });

  it("has him out of sight in the tent through the downpour, his eyes in its door", () => {
    for (const time of downpour) {
      expect(onStage(compiled, time)).not.toContain("jordan");
      expect(tentAt(compiled, time)).toMatch(/^tentPeek/);
    }
  });

  it("blinks the eyes in the door now and then", () => {
    const looks = new Set(downpour.map((time) => tentAt(compiled, time)));
    expect(looks).toContain("tentPeekBlink");
  });

  it("takes the cat into the tent after him", () => {
    const inside = ticks(pouring.start + 1500, pouring.end - 1000);
    for (const time of inside) expect(onStage(compiled, time)).not.toContain("cat");
    expect(tentAt(compiled, pouring.start + 2000)).toBe("tentPeekCat");
  });

  it("fills the hole in stages while it rains", () => {
    const fills = compiled.clips
      .filter(({ step }) => step.do === "spawn" && step.prop === "filling")
      .map(({ step, start }) => [step.do === "spawn" && step.sprite, start]);
    expect(fills.map(([sprite]) => sprite)).toEqual(["holeFillA", "holeFillB"]);
    expect(fills[1][1] as number).toBeGreaterThan((fills[0][1] as number) + 1000);
    expect(filled).toBeGreaterThan((fills[1][1] as number) + 1000);
    expect(filled).toBeLessThan(pouring.end);
  });

  it("has the fire sputter in the rain and burn large again at the end", () => {
    expect(compiled.after.items.matches).toBe("large");
    expect(fireAt(compiled, pouring.start + 2000)).toMatch(/^campfireSputter/);
    expect(fireAt(compiled, compiled.duration - 1)).toMatch(/^campfireLarge/);
  });

  it("has everyone back out and the tent drawn as itself by the end", () => {
    expect(tentAt(compiled, compiled.duration - 1)).toBe("tent");
    expect(onStage(compiled, compiled.duration - 1)).toEqual(
      expect.arrayContaining(["jordan", "cat"]),
    );
  });

  it("is over in under twelve seconds and leaves nothing out of place", () => {
    expect(compiled.duration).toBeLessThan(12_000);
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe("the rain on a small fire", () => {
  const order: Item[] = ["tent", "axe", "shovel", "matches"];
  const compiled = shovelOf(order, "pond");
  const pouring = compiled.clips.find(({ step }) => step.do === "rain")!;

  it("is a fire the rules have drowned, still burning as the rain comes", () => {
    expect(compiled.after.items.matches).toBe("drowned");
    expect(fireAt(compiled, 0)).toMatch(/^campfireSmall/);
  });

  it("sputters, sinks to embers and ends out", () => {
    const fires = ticks(0, compiled.duration).map((time) => fireAt(compiled, time));
    const first = (pattern: RegExp) => fires.findIndex((grid) => pattern.test(grid ?? ""));
    expect(first(/^campfireSputter/)).toBeGreaterThan(0);
    expect(first(/^campfireEmbers/)).toBeGreaterThan(first(/^campfireSputter/));
    expect(first(/^campfireOut/)).toBeGreaterThan(first(/^campfireEmbers/));
    expect(first(/^campfireOut/) * 100).toBeLessThan(pouring.end);
    expect(fireAt(compiled, compiled.duration - 1)).toBe("campfireOut");
  });

  it("takes the cat into the tent, and sends it off once the fire is out", () => {
    expect(tentAt(compiled, pouring.start + 2000)).toBe("tentPeekCat");
    expect(onStage(compiled, compiled.duration)).not.toContain("cat");
    expect(looseEnds(compiled)).toEqual([]);
  });

  it("never shows the fire burning again once it is out, across the whole turn", () => {
    const played = turnOf(play(order));
    let out = false;
    for (let elapsed = 0; elapsed < played.duration + 500; elapsed += 100) {
      const grid = sceneAt(played, elapsed, elapsed).ops.find((op) => op.id === "fire");
      const name = grid && grid.kind === "grid" ? grid.grid : "";
      if (/^campfire(Out|Embers)/.test(name)) out = true;
      if (out) expect(name, `at ${elapsed}`).not.toMatch(/^campfire(Small|Large|Sputter)/);
    }
    expect(out).toBe(true);
  });
});

describe("a fire already large when the rain comes", () => {
  const compiled = shovelOf(["tent", "axe", "matches", "berries", "shovel", "lights"], "pond");

  it("rides it out and burns large at the end", () => {
    expect(compiled.before.items.matches).toBe("large");
    expect(fireAt(compiled, compiled.duration - 1)).toMatch(/^campfireLarge/);
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe.each([
  ["with a bridge", BY_A_FIRE, "stream"],
  ["cut off", NO_AXE, "strandedStream"],
])("the stream filling its course, %s", (_, order, to) => {
  const compiled = shovelOf(order, to);
  const ran = swapOf(compiled);
  const reaches = (tile: number) =>
    startOf(
      compiled,
      (step) => step.do === "redraw" && step.id === `water${tile}` && step.sprite === "streamFillA",
    );

  it("spills out of the pond first", () => {
    const spill = startOf(compiled, (step) => step.do === "redraw" && step.sprite === "pondSpill");
    expect(spill).toBeLessThan(reaches(POND_TILE - 1));
  });

  it("creeps along the course a tile at a time outwards from the pond", () => {
    const leftward = Array.from({ length: POND_TILE }, (_, n) => reaches(POND_TILE - 1 - n));
    for (const [n, at] of leftward.entries()) {
      if (n > 0) expect(at).toBeGreaterThan(leftward[n - 1]);
    }
    expect(reaches(COURSE_TILES - 1)).toBeLessThan(ran);
    expect(ran - leftward[0]).toBeGreaterThan(1500);
    expect(ran).toBeLessThan(3200);
  });

  it("draws each tile part filled before the picture is the stream", () => {
    const tile = `water${POND_TILE - 1}`;
    const at = (time: number) =>
      gridOf(sceneOf(compiled.before, 0, { cinematic: compiled, time }).ops, tile);
    expect(at(reaches(POND_TILE - 1) + 1)).toBe("streamFillA");
    expect(at(reaches(POND_TILE - 1) + 400)).toBe("streamFillB");
    expect(at(ran)).toMatch(/^riverStream/);
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe.each([
  ["with a bridge", BY_A_FIRE, "wide"],
  ["cut off", NO_AXE, "strandedWide"],
])("the banks crumbling, %s", (_, order, to) => {
  const compiled = shovelOf(order, to);
  const widened = swapOf(compiled);
  const at = (time: number) => sceneOf(compiled.before, 0, { cinematic: compiled, time }).ops;

  it("crumbles every bank before the river is wide", () => {
    const crumbled = Array.from({ length: COURSE_TILES }, (_, tile) =>
      gridOf(at(widened - 1), `water${tile}`),
    );
    expect(crumbled).toEqual(Array(COURSE_TILES).fill("banksCrumbleB"));
    const first = startOf(
      compiled,
      (step) => step.do === "redraw" && step.sprite === "banksCrumbleA",
    );
    expect(widened - first).toBeGreaterThan(1000);
  });

  it("is the wide river from the swap on", () => {
    expect(gridOf(at(widened), "water0")).toMatch(/^riverWide/);
    expect(looseEnds(compiled)).toEqual([]);
  });
});
