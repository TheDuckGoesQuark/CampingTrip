import { describe, expect, it } from "vitest";

import {
  ACTION_CELL,
  ACTION_INSET,
  CROWD_ROWS,
  FACE_FRAMES,
  FACE_OFFSETS,
  JORDAN_ACTIONS,
  PERSON_CELL,
  SEAT_HEIGHT,
  SEATED_FRAME,
} from "../art/people";
import { apply, type Camp, emptyCamp, type Item, ITEMS, play, press } from "../engine/rules";
import { CROWD_IDS } from "./cast";
import { cinematicFor } from "./cinematics";
import { defaultScript } from "./cinematics/defaults";
import { compile } from "./cinematics/evaluate";
import {
  animate,
  carry,
  dusk,
  emote,
  express,
  face,
  hide,
  hop,
  raise,
  rain,
  redraw,
  seq,
  show,
  spawn,
  type Step,
  swap,
  wait,
  walk,
} from "./cinematics/steps";
import { isKnown, sizeOf } from "./grids";
import { COURSE_TILES, CROWD, PILE_SLOTS, POND_TILE, SCENE, SEATS, SKY, SPOTS } from "./layout";
import { type DrawOp, type Playing, sceneOf } from "./scene";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];

const after = (turns: number, order: Item[] = BEST) => play(order.slice(0, turns));
const ids = (ops: readonly DrawOp[]) => ops.map((op) => op.id);
const find = (ops: readonly DrawOp[], id: string) => ops.find((op) => op.id === id);
const gridOf = (ops: readonly DrawOp[], id: string) => {
  const op = find(ops, id);
  return op && op.kind !== "person" ? op.grid : undefined;
};

/** A script played over the first transition of a press. */
function staged(before: Camp, item: Item, script: Step, time: number, index = 0): Playing {
  const next = press(before, item)
    .lastTurn.slice(0, index + 1)
    .reduce(apply, before);
  const from = press(before, item).lastTurn.slice(0, index).reduce(apply, before);
  return { cinematic: compile(script, from, next), time };
}

/** The cinematic the game plays for the first transition of a press. */
function played(before: Camp, item: Item, time: number): Playing {
  const [transition] = press(before, item).lastTurn;
  const moment = { before, after: apply(before, transition), turnStart: before };
  return { cinematic: cinematicFor(transition, moment), time };
}

describe("sceneOf", () => {
  it("draws an empty clearing as a sunny sky over grass, forest and brambles", () => {
    const scene = sceneOf(emptyCamp, 0);
    expect(ids(scene.ops)).toEqual([
      "sky",
      "sun",
      "cloud0",
      "cloud1",
      "grass",
      "forest0",
      "forest1",
      "forest2",
      "bushForest0",
      "bushForest1",
      "bushNear",
    ]);
    expect(scene.night).toBe(0);
    expect(scene.rain).toBe(0);
    expect(scene.glow).toBeNull();
  });

  it("puts the ground below the sky", () => {
    const { ops } = sceneOf(emptyCamp, 0);
    expect(find(ops, "grass")!.y).toBe(SKY);
    expect(find(ops, "forest0")!.y).toBe(SKY);
    expect(find(ops, "sky")!.y + sizeOf("skyDay").height).toBe(SKY);
  });

  it("draws the moon and the stars at night, and no sun or clouds", () => {
    const sky = ids(sceneOf(after(4), 0).ops).filter((id) => !id.startsWith("lights"));
    expect(sky).toEqual(expect.arrayContaining(["skyNight", "moon", "star0"]));
    expect(sky).not.toContain("sun");
    expect(sky).not.toContain("cloud0");
  });

  it("serves the berries in a bowl that the goose empties and he tops up", () => {
    const bowl = (order: Item[]) => gridOf(sceneOf(play(order), 0).ops, "berries");
    expect(bowl(["berries"])).toBe("berryBowl");
    expect(bowl(["tent", "berries"])).toBe("berryBowl");
    expect(bowl(BEST.slice(0, 6))).toBe("berryBowlLow");
    expect(bowl(BEST.slice(0, 7))).toBe("berryBowl");
  });

  it("strips the bramble by the camp once he tops the bowl up from it", () => {
    const near = (order: Item[]) => gridOf(sceneOf(play(order), 0).ops, "bushNear");
    expect(near(["tent", "berries"])).toBe("berryBush");
    expect(near(["tent", "shovel", "berries", "axe", "matches"])).toBe("berryBushPicked");
    expect(gridOf(sceneOf(play(["tent", "berries"]), 0).ops, "bushForest0")).toBe("berryBush");
  });

  it("digs the bowl as a dry hole and fills it to a pond", () => {
    const bowl = play(["tent", "shovel"]);
    expect(bowl.items.shovel).toBe("bowl");
    expect(gridOf(sceneOf(bowl, 0).ops, "water")).toBe("holeDry");
    expect(gridOf(sceneOf(after(5), 0).ops, "water")).toBe("pondToChannel");
  });

  it("lays the pond into a dry course the stream will take, and only while it is a pond", () => {
    const course = (camp: Camp) =>
      Array.from({ length: COURSE_TILES }, (_, tile) =>
        gridOf(sceneOf(camp, 0).ops, `water${tile}`),
      );
    const dry = course(after(5));
    expect(dry.filter((grid) => grid === "channelDry")).toHaveLength(COURSE_TILES - 2);
    expect(dry[POND_TILE]).toBeUndefined();
    expect(dry[POND_TILE + 1]).toBeUndefined();
    expect(course(play(["tent", "shovel"]))).toEqual(Array(COURSE_TILES).fill(undefined));
    expect(course(after(6))).toEqual(Array(COURSE_TILES).fill("riverStreamA"));
  });

  it("draws a drowned fire out and unlit, with no glow and no cat by it", () => {
    const drowned = play(["tent", "axe", "shovel", "matches"]);
    expect(drowned.items.matches).toBe("drowned");
    const { ops, glow } = sceneOf(drowned, 0);
    expect(find(ops, "fire")).toMatchObject({ grid: "campfireOut" });
    expect(find(ops, "fire")).not.toHaveProperty("lit", true);
    expect(glow).toBeNull();
    expect(find(ops, "cat")).toBeUndefined();
  });

  it("keeps a drowned fire burning in the picture until the rain that fills the hole", () => {
    const turnStart = play(["tent", "axe", "shovel"]);
    const [struck] = press(turnStart, "matches").lastTurn;
    const lit = apply(turnStart, struck);
    expect([lit.items.matches, lit.items.shovel]).toEqual(["drowned", "bowl"]);
    const { ops, glow } = sceneOf(lit, 0);
    expect(gridOf(ops, "fire")).toBe("campfireSmallA");
    expect(glow).not.toBeNull();
    expect(find(ops, "cat")).toBeDefined();
  });

  it("lights the ground under strung lights at night and lets the bulbs flicker", () => {
    const strung = (clock: number) =>
      sceneOf(after(7), clock).ops.filter(
        (op) => op.kind === "grid" && op.id.startsWith("lights-between"),
      );
    const shines = (clock: number) =>
      strung(clock).map((op) => (op.kind === "grid" ? op.shine?.strength : undefined));
    expect(strung(0).length).toBeGreaterThan(0);
    for (const op of strung(0)) {
      expect(op.kind === "grid" && op.shine?.floor).toBeGreaterThan(op.y);
    }
    expect(shines(0)).not.toEqual(shines(240));
  });

  it("puts up the tent and the player with it", () => {
    const { ops } = sceneOf(after(1), 0);
    expect(ids(ops)).toEqual(expect.arrayContaining(["tent", "jordan"]));
  });

  it("turns both tents to face the fire between them", () => {
    const { ops } = sceneOf(after(6), 0);
    expect(find(ops, "tent")).toMatchObject({ flipped: true });
    expect(find(ops, "tentFriend")).not.toHaveProperty("flipped", true);
    expect(find(ops, "tent")!.x).toBeLessThan(SPOTS.fire.x);
    expect(find(ops, "tentFriend")!.x).toBeGreaterThan(SPOTS.fire.x);
  });

  it("draws nearer things over further ones", () => {
    const order = ids(sceneOf(after(1), 0).ops);
    expect(order.indexOf("jordan")).toBeGreaterThan(order.indexOf("tent"));
    expect(order.indexOf("tent")).toBeGreaterThan(order.indexOf("forest2"));
  });

  it("leaves a pressed item lying in the grass until there is a tent, with him and his pack by", () => {
    const { ops } = sceneOf(play(["axe", "guitar"]), 0);
    expect(ids(ops)).toEqual(expect.arrayContaining(["axe", "guitar", "jordan", "backpack"]));
    expect(ids(sceneOf(play([]), 0).ops)).not.toEqual(expect.arrayContaining(["jordan"]));
    expect(ids(sceneOf(play([]), 0).ops)).not.toEqual(expect.arrayContaining(["backpack"]));
  });

  it("grows the wood pile with each small log, and not with the big one", () => {
    const pile = (camp: Camp) => gridOf(sceneOf(camp, 0).ops, "pile");
    expect(pile(after(1))).toBeUndefined();
    expect(pile(after(2))).toBe("woodPile1");
    expect(pile(after(3))).toBe("woodPile2");
    expect(pile(after(4))).toBe("woodPile3");
    expect(pile(after(5))).toBe("woodPile3");
    expect(pile(after(6))).toBe("woodPile4");
    expect(pile(after(7))).toBe("woodPile5");
    expect(pile(after(8))).toBe("woodPile6");
  });

  it("draws every size of pile from one anchor, each log where its slot says", () => {
    const sizes = [1, 2, 3, 4, 5, 6].map((count) => sizeOf(`woodPile${count}`));
    expect(new Set(sizes.map((size) => `${size.width}x${size.height}`)).size).toBe(1);
    const { ops } = sceneOf(after(8), 0);
    const pile = find(ops, "pile")!;
    const { width, height } = sizes[0];
    expect(PILE_SLOTS).toHaveLength(6);
    for (const slot of PILE_SLOTS) {
      expect(slot.x).toBeGreaterThan(pile.x);
      expect(slot.x).toBeLessThan(pile.x + width);
      expect(slot.y).toBeGreaterThan(pile.y);
      expect(slot.y).toBeLessThanOrEqual(pile.y + height);
    }
    expect(PILE_SLOTS[0]).toEqual({ x: SPOTS.pile.x - 8, y: SPOTS.pile.y });
  });

  it("lays the axe on the ground until there is a log, then leans it on the pile", () => {
    const idle = sceneOf(play(["tent", "shovel", "berries", "moka", "axe", "lights"]), 0).ops;
    expect(gridOf(idle, "axe")).toBe("axeLying");
    expect(gridOf(sceneOf(play(["axe"]), 0).ops, "axe")).toBe("axeLying");
    const { ops } = sceneOf(after(2), 0);
    expect(gridOf(ops, "axe")).toBe("axeLeaning");
    const axe = find(ops, "axe")!;
    const pile = find(ops, "pile")!;
    const reach = axe.x + sizeOf("axeLeaning").width;
    expect(reach).toBeGreaterThan(pile.x);
    expect(reach).toBeLessThanOrEqual(PILE_SLOTS[0].x + 1);
    expect(axe.x).toBeLessThan(pile.x);
    expect(ids(ops).indexOf("axe")).toBeGreaterThan(ids(ops).indexOf("pile"));
  });

  it("lays the big log by the pile while no fire burns, clear of the axe and the small logs", () => {
    const { ops } = sceneOf(play(["tent", "axe", "berries", "moka", "lights", "guitar"]), 0);
    const box = (op: DrawOp) => {
      const { width, height } = sizeOf(op.kind === "person" ? "missing" : op.grid);
      return { left: op.x, right: op.x + width, top: op.y, bottom: op.y + height };
    };
    const big = box(find(ops, "bigLog")!);
    expect(gridOf(ops, "bigLog")).toBe("sittingLogLeft");
    expect(big.left).toBeGreaterThanOrEqual(0);
    const others = ops.filter((op) => op.id === "axe" || op.id === "pile");
    expect(others).toHaveLength(2);
    for (const other of others.map(box)) {
      const apart =
        big.right <= other.left ||
        other.right <= big.left ||
        big.bottom <= other.top ||
        other.bottom <= big.top;
      expect(apart).toBe(true);
    }
  });

  it("has no fire of any kind until the matches light one", () => {
    expect(find(sceneOf(after(2), 0).ops, "fire")).toBeUndefined();
    expect(find(sceneOf(play(["guitar", "tent", "axe"]), 0).ops, "fire")).toBeUndefined();
    expect(gridOf(sceneOf(after(3), 0).ops, "fire")).toBe("campfireSmallA");
    expect(gridOf(sceneOf(after(8), 0).ops, "fire")).toBe("campfireLargeA");
  });

  it("has no sitting log by a fire lit before the big log is fetched", () => {
    const { ops } = sceneOf(after(4), 0);
    expect(find(ops, "seat0")).toBeUndefined();
    expect(find(ops, "seat1")).toBeUndefined();
    expect(find(ops, "jordan")).toMatchObject({ sheet: "people", frame: 0 });
  });

  it("gives the left sitting log to the bridge until the river is wide", () => {
    expect(ids(sceneOf(after(5), 0).ops)).toContain("seat0");
    const bridged = sceneOf(after(6), 0).ops;
    expect(ids(bridged)).toEqual(expect.arrayContaining(["bridge", "seat1"]));
    expect(find(bridged, "seat0")).toBeUndefined();
    expect(find(bridged, "jordan")).toMatchObject({ sheet: "people", frame: 0 });
    expect(ids(sceneOf(after(7), 0).ops)).toEqual(
      expect.arrayContaining(["bridge", "seat0", "seat1"]),
    );
  });

  it("puts a sitting log under whoever sits facing a burning fire", () => {
    expect(find(sceneOf(after(2), 0).ops, "seat0")).toBeUndefined();
    const { ops } = sceneOf(after(7), 0);
    const order = ids(ops);
    const seated = { sheet: "people", frame: SEATED_FRAME };
    expect(find(ops, "jordan")).toMatchObject({
      ...seated,
      x: SEATS.left[0].x - PERSON_CELL.width / 2,
      flipped: false,
    });
    expect(find(ops, "friend")).toMatchObject({
      ...seated,
      x: SEATS.right[0].x - PERSON_CELL.width / 2,
      flipped: true,
    });
    expect(order.indexOf("seat0")).toBeLessThan(order.indexOf("jordan"));
    expect(order.indexOf("seat1")).toBeLessThan(order.indexOf("friend"));
    const feet = find(ops, "jordan")!.y + PERSON_CELL.height;
    expect(find(ops, "seat0")!.y).toBe(feet - SEAT_HEIGHT);
    expect(find(ops, "seat0")!.x).toBeLessThan(find(ops, "jordan")!.x + PERSON_CELL.width / 2);
    expect(find(ops, "seat1")!.x + sizeOf("sittingLogRight").width).toBeGreaterThan(
      find(ops, "friend")!.x + PERSON_CELL.width / 2,
    );
  });

  it("stands the player up again where no fire burns", () => {
    const standing = find(sceneOf(after(2), 0).ops, "jordan")!;
    expect(standing.y + PERSON_CELL.height).toBeLessThan(SEATS.left[0].y);
  });

  it("rings the fire with a pit once the shovel is in use, under the flames", () => {
    expect(find(sceneOf(after(3), 0).ops, "firePit")).toBeUndefined();
    const order = ids(sceneOf(after(8), 0).ops);
    expect(ids(sceneOf(after(4), 0).ops)).toContain("firePit");
    expect(order.indexOf("firePit")).toBeLessThan(order.indexOf("fire"));
    expect(order.indexOf("firePitFront")).toBeGreaterThan(order.indexOf("fire"));
    expect(order.indexOf("firePitFront")).toBeLessThan(order.indexOf("pot"));
    const noFire = play(["tent", "shovel"]);
    expect(find(sceneOf(noFire, 0).ops, "firePit")).toBeUndefined();
  });

  it("stands the moka pot on a grill at the fire, and on the ground while it is cold", () => {
    const cold = sceneOf(play(["tent", "moka"]), 0).ops;
    expect(gridOf(cold, "moka")).toBe("mokaPot");
    const hot = sceneOf(after(7), 0).ops;
    expect(gridOf(hot, "moka")).toBe("mokaPotOnGrillSteamA");
    expect(find(hot, "moka")!.x).toBeGreaterThan(SPOTS.fire.x);
    expect(find(hot, "moka")!.x).toBeLessThan(SPOTS.fire.x + 16);
    const stale = play(["tent", "axe", "matches", "shovel", "berries", "moka", "lights", "guitar"]);
    expect(gridOf(sceneOf(stale, 0).ops, "moka")).toMatch(/^mokaPotOnGrill/);
  });

  it("puts a mug by each seat when the coffee goes round", () => {
    expect(ids(sceneOf(after(7), 0).ops).filter((id) => id.startsWith("cup"))).toEqual([]);
    const cups = sceneOf(after(8), 0).ops.filter((op) => op.id.startsWith("cup"));
    expect(cups).toHaveLength(4);
  });

  it("keeps the crowd's feet off the wood pile and the axe", () => {
    const reach = sizeOf("woodPile6").width / 2 + 4;
    const pile = { right: SPOTS.pile.x + reach, bottom: SPOTS.pile.y };
    for (const member of CROWD) {
      const left = member.x - 9;
      const head = member.y - PERSON_CELL.height + 4;
      const covers = left < pile.right && head < pile.bottom && member.y > pile.bottom;
      expect(covers, member.id).toBe(false);
    }
  });

  it("removes the goose and leaves the bowl empty once the cat has chased it off", () => {
    const chased = play([
      "tent",
      "axe",
      "shovel",
      "berries",
      "matches",
      "lights",
      "moka",
      "guitar",
    ]);
    expect(chased.items.berries).toBe("chased");
    const { ops } = sceneOf(chased, 0);
    expect(find(ops, "goose")).toBeUndefined();
    expect(gridOf(ops, "berries")).toBe("berryBowlEmpty");
    expect(find(ops, "cat")).toBeDefined();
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
    expect(gridOf(ops, "water0")).toBe("riverStreamA");
    expect(gridOf(ops, "bridge")).toBe("bridgeStream");
  });

  it("leaves the stream without a bridge when the forest is cut off", () => {
    const { ops } = sceneOf(play(["tent", "shovel", "berries", "lights", "moka"]), 0);
    expect(gridOf(ops, "water0")).toBe("riverWideA");
    expect(find(ops, "bridge")).toBeUndefined();
  });

  it("draws the friend, her tent and the coil of lights by her seat when she arrives", () => {
    const { ops } = sceneOf(after(6), 0);
    expect(ids(ops)).toEqual(expect.arrayContaining(["friend", "tentFriend", "lights"]));
    expect(gridOf(ops, "lights")).toBe("fairyLightsCoil");
    expect(find(ops, "lights-between0")).toBeUndefined();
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
    const crowd = ops.filter((op) => CROWD_IDS.includes(op.id));
    expect(ids(crowd)).toContain("catFriend");
    expect(crowd).toHaveLength(CROWD_ROWS.length);
    expect(find(ops, "jordan")).toMatchObject({
      sheet: "actions",
      frame: JORDAN_ACTIONS.guitarSeated[0].column,
    });
  });

  it("chars the guitar by the fire it was burnt on, with no log for him to sit on", () => {
    const { ops } = sceneOf(play(["tent", "guitar", "matches"]), 0);
    expect(gridOf(ops, "guitar")).toBe("guitarBurnt");
    expect(find(ops, "jordan")).toMatchObject({ sheet: "people", frame: 0 });
  });

  it("draws every camp a game can reach from known sprites, inside the scene", () => {
    const orders = ITEMS.flatMap((_, shift) => {
      const turned = [...ITEMS.slice(shift), ...ITEMS.slice(0, shift)];
      return [turned, [...turned].reverse(), [...BEST.slice(0, shift), ...turned.slice(shift)]];
    });
    for (const order of orders) {
      for (let turns = 0; turns <= order.length; turns++) {
        for (const op of sceneOf(play(order.slice(0, turns)), 0).ops) {
          if (op.kind !== "person") expect(isKnown(op.grid), op.grid).toBe(true);
          expect(op.x).toBeLessThan(SCENE.width);
          expect(op.y).toBeLessThan(SCENE.height);
        }
      }
    }
  });
});

describe("sceneOf, while a cinematic plays", () => {
  it("draws the camp before the transition until the swap, and the one after from then", () => {
    const before = after(1);
    const script = seq(wait(500), swap(), wait(500));
    expect(
      find(sceneOf(before, 0, staged(before, "axe", script, 400)).ops, "pile"),
    ).toBeUndefined();
    expect(find(sceneOf(before, 0, staged(before, "axe", script, 500)).ops, "pile")).toBeDefined();
  });

  it("is exactly the settled camp once the cinematic is over", () => {
    const before = after(1);
    const playing = played(before, "axe", 0);
    const done = { ...playing, time: playing.cinematic.duration };
    expect(sceneOf(before, 1234, done)).toEqual(sceneOf(after(2), 1234));
  });

  it("draws a walker with the walk frames, turned to face the way it goes", () => {
    const before = after(1);
    const out = seq(walk("jordan", "forest", { ms: 1000 }), walk("jordan", "home", { ms: 1000 }));
    const going = find(sceneOf(before, 0, staged(before, "axe", out, 100)).ops, "jordan");
    const coming = find(sceneOf(before, 0, staged(before, "axe", out, 1500)).ops, "jordan");
    expect(going).toMatchObject({ kind: "person", flipped: false, frame: 1 });
    expect(coming).toMatchObject({ kind: "person", flipped: true });
  });

  it("raises a thing from the ground before the picture swaps", () => {
    const script = seq(raise("tent", 1000), swap());
    const early = find(sceneOf(emptyCamp, 0, staged(emptyCamp, "tent", script, 250)).ops, "tent");
    expect(early).toMatchObject({ reveal: 0.25 });
    const none = sceneOf(emptyCamp, 0, staged(emptyCamp, "tent", wait(100), 50)).ops;
    expect(find(none, "tent")).toBeUndefined();
  });

  it("hides scenery and shows it early by id", () => {
    const before = after(1);
    const script = seq(show("axe"), wait(100), hide("axe"), hide("tent"), wait(100));
    const first = sceneOf(before, 0, staged(before, "axe", script, 50)).ops;
    expect(ids(first)).toEqual(expect.arrayContaining(["axe", "tent"]));
    expect(find(first, "pile")).toBeUndefined();
    const second = sceneOf(before, 0, staged(before, "axe", script, 150)).ops;
    expect(ids(second)).not.toEqual(expect.arrayContaining(["axe"]));
    expect(find(second, "tent")).toBeUndefined();
  });

  it("draws a carried prop over its carrier and lifts a hopping actor off the ground", () => {
    const before = after(1);
    const script = seq(carry("jordan", "newLog", "log"), hop("jordan", 400, 6));
    const { ops } = sceneOf(before, 0, staged(before, "axe", script, 200));
    const order = ids(ops);
    expect(order.indexOf("newLog")).toBeGreaterThan(order.indexOf("jordan"));
    const resting = find(sceneOf(before, 0).ops, "jordan")!;
    expect(find(ops, "jordan")!.y).toBe(resting.y - 6);
    expect(find(ops, "newLog")!.y).toBeLessThan(resting.y + PERSON_CELL.height - 12);
  });

  it("draws an action frame from the wider sheet, feet where the standing frame has them", () => {
    const before = after(1);
    const resting = find(sceneOf(before, 0).ops, "jordan")!;
    const script = animate("jordan", "axe", 400);
    const chopping = find(sceneOf(before, 0, staged(before, "axe", script, 100)).ops, "jordan");
    expect(chopping).toMatchObject({
      sheet: "actions",
      row: 0,
      frame: JORDAN_ACTIONS.axe[0].column,
      x: resting.x - ACTION_INSET.x,
      y: resting.y - ACTION_INSET.y,
    });
    expect(ACTION_CELL.height - ACTION_INSET.y).toBe(PERSON_CELL.height);
  });

  it("draws an expression as a patch over the head, mirrored with the body", () => {
    const before = after(1);
    const column = FACE_FRAMES.indexOf("smile");
    const script = seq(express("jordan", "smile"), wait(500));
    const right = find(sceneOf(before, 0, staged(before, "axe", script, 100)).ops, "jordan")!;
    expect(right).toMatchObject({
      face: { row: 0, column, x: right.x + FACE_OFFSETS[0].x, y: right.y + FACE_OFFSETS[0].y },
    });
    const turned = seq(face("jordan", "left"), script);
    const left = find(sceneOf(before, 0, staged(before, "axe", turned, 100)).ops, "jordan")!;
    expect(left.kind === "person" && left.face?.x).toBe(
      left.x + PERSON_CELL.width - FACE_OFFSETS[0].x - 12,
    );
  });

  it("moves the patch with the head of a frame that lowers it", () => {
    const camp = after(6);
    const script = seq(express("friend", "smile"), wait(500));
    const op = find(
      sceneOf(camp, 0, { cinematic: compile(script, camp, camp), time: 100 }).ops,
      "friend",
    )!;
    expect(op.kind === "person" && op.face?.y).toBe(op.y + FACE_OFFSETS[1].y + 6);
  });

  it("floats an emote above the actor's head, lit and on top of everything", () => {
    const before = after(1);
    const { ops } = sceneOf(
      before,
      0,
      staged(before, "axe", emote("jordan", "emoteHeart", 500), 100),
    );
    const bubble = ops.at(-1)!;
    expect(bubble).toMatchObject({ id: "emote-jordan", grid: "emoteHeart", lit: true });
    expect(bubble.y + sizeOf("emoteHeart").height).toBeLessThanOrEqual(find(ops, "jordan")!.y);
  });

  it("draws a spawned prop where it is, in depth order", () => {
    const before = after(1);
    const script = seq(spawn("spark", "matchFlareA", "fire", { lit: true }), wait(200));
    const { ops } = sceneOf(before, 0, staged(before, "axe", script, 100));
    expect(find(ops, "spark")).toMatchObject({
      x: Math.round(SPOTS.fire.x - sizeOf("matchFlareA").width / 2),
      y: SPOTS.fire.y - sizeOf("matchFlareA").height,
      lit: true,
    });
  });

  it("redraws a piece of scenery as another sprite, centred on its own, until it is given back", () => {
    const before = after(6);
    const script = seq(
      redraw("water2", "banksCrumbleA"),
      redraw("fire", "campfireOut", { lit: false }),
      wait(200),
      redraw("water2", null),
      redraw("fire", null),
      wait(200),
    );
    const at = (time: number) => sceneOf(before, 0, staged(before, "moka", script, time)).ops;
    const tile = find(at(0), "water1")!;
    expect(find(at(100), "water2")).toMatchObject({ grid: "banksCrumbleA", y: tile.y - 4 });
    expect(find(at(100), "fire")).toMatchObject({ grid: "campfireOut", lit: false });
    expect(gridOf(at(300), "water2")).toBe("riverStreamA");
    expect(find(at(300), "fire")).toMatchObject({ lit: true });
  });

  it("darkens gradually as night falls", () => {
    const before = after(3);
    const falling = sceneOf(before, 0, staged(before, "shovel", wait(1000), 250, 2));
    expect(falling.night).toBeCloseTo(0.25);
  });

  it("lets a dusk in the script say when the night falls", () => {
    const before = after(3);
    const script = seq(wait(1000), dusk(1000), wait(500));
    const at = (time: number) =>
      sceneOf(before, 0, staged(before, "shovel", script, time, 2)).night;
    expect(at(900)).toBe(0);
    expect(at(1500)).toBeCloseTo(0.5);
    expect(at(2200)).toBe(1);
  });

  it("rains while a rain step plays, easing in and out", () => {
    const before = after(1);
    const script = seq(rain(2000), wait(500));
    const at = (time: number) => sceneOf(before, 0, staged(before, "axe", script, time));
    expect(at(250).rain).toBeCloseTo(0.5);
    expect(at(1000).rain).toBe(1);
    expect(ids(at(1000).ops)).toEqual(expect.arrayContaining(["rainCloud", "rain"]));
    expect(at(2200).rain).toBe(0);
    expect(ids(at(2200).ops)).not.toContain("rain");
  });

  it("blinks in whatever the default cinematic adds", () => {
    const before = after(4);
    const next = apply(before, press(before, "berries").lastTurn[0]);
    const blink = (time: number) =>
      find(
        sceneOf(before, 0, staged(before, "berries", defaultScript(before, next), time)).ops,
        "berries",
      );
    expect(blink(40)).toBeDefined();
    expect(blink(130)).toBeUndefined();
    expect(blink(650)).toBeDefined();
  });

  it("keeps the idle life going under a cinematic", () => {
    const before = after(3);
    const fire = (clock: number) =>
      gridOf(sceneOf(before, clock, staged(before, "shovel", wait(5000), 100)).ops, "fire");
    expect(fire(0)).toBe("campfireSmallA");
    expect(fire(400)).toBe("campfireSmallB");
  });
});

describe("a cinematic over the camp", () => {
  it("is the camp after it once its time is up", () => {
    const before = after(1);
    const axe = apply(before, { item: "axe", from: "unplaced", to: "log1" });
    const done = { cinematic: compile(seq(swap(), wait(200)), before, axe), time: 900 };
    expect(sceneOf(before, 0, done)).toEqual(sceneOf(axe, 0));
  });

  it("lets night fall by the share of it that has played", () => {
    const before = after(3);
    const night = press(before, "shovel").lastTurn.slice(0, 3).reduce(apply, before);
    const falling = { cinematic: compile(wait(1000), before, night), time: 250 };
    expect(sceneOf(before, 0, falling).night).toBeCloseTo(0.25);
  });
});
