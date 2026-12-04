import { describe, expect, it } from "vitest";

import { apply, type Item, play, press } from "../../engine/rules";
import type { Look } from "../cast";
import { HOMES, type Point, SEATS, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import { type Compiled, looseEnds, stagingAt } from "./evaluate";
import { GUITAR_SET_ASIDE } from "./guitarAside";
import { cinematicFor } from "./index";

/** The first cinematic that takes the matches to `to` in a game played in `order`. */
function matchesOf(order: Item[], to: string): Compiled {
  for (let turn = 0; turn < order.length; turn += 1) {
    const turnStart = play(order.slice(0, turn));
    let before = turnStart;
    for (const transition of press(turnStart, order[turn]).lastTurn) {
      const after = apply(before, transition);
      if (transition.item === "matches" && transition.to === to) {
        return cinematicFor(transition, { before, after, turnStart });
      }
      before = after;
    }
  }
  throw new Error(`the matches never come to ${to} in that game`);
}

const frameOf = (look: Look | undefined) => (look && "frame" in look ? look.frame : look?.grid);
const swapOf = (compiled: Compiled) =>
  compiled.clips.find((clip) => clip.step.do === "swap")!.start;
const jordanAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).actors.find((actor) => actor.id === "jordan")!;
const bigLogsAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).props.filter((prop) => prop.sprite === "sittingLogLeft");
const carriedAt = (compiled: Compiled, prop: string) =>
  compiled.clips.find((clip) => clip.step.do === "carry" && clip.step.prop === prop)!.start;
const shownAt = (compiled: Compiled, id: string) =>
  compiled.clips.find((clip) => clip.step.do === "show" && clip.step.id === id)!.start;
const spritesAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).props.map((prop) => prop.sprite);
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const everBigLog = (compiled: Compiled) =>
  compiled.clips.some((clip) => "sprite" in clip.step && clip.step.sprite === "sittingLogLeft");

describe.each([
  ["on bare ground", ["tent", "axe", "berries", "lights", "moka", "matches"] as Item[]],
  ["in a dug pit", ["tent", "axe", "berries", "lights", "shovel", "moka", "matches"] as Item[]],
])("lighting the fire %s with a big log by the pile", (_, order) => {
  const compiled = matchesOf(order, "lit");
  const lit = swapOf(compiled);
  const shouldered = carriedAt(compiled, "seat");

  it("starts from a camp with the log by the pile", () => {
    expect(bigLogsOf(compiled.before).byPile).toBe(true);
    expect(bigLogsOf(compiled.after).leftSeat).toBe(true);
  });

  it("carries the log on his shoulder from the pile", () => {
    expect(stagingAt(compiled, shouldered).hidden.has("bigLog")).toBe(true);
    expect(frameOf(jordanAt(compiled, shouldered + 300).look)).toMatch(/^carryBig/);
  });

  it("has the seat down before he strikes the match", () => {
    const [seat] = bigLogsAt(compiled, lit - 1);
    expect(seat.at).toEqual(SPOTS.logLeft);
    expect(frameOf(jordanAt(compiled, lit - 1).look)).toMatch(/^crouch/);
    expect(bigLogsAt(compiled, lit)).toEqual([]);
  });

  it("ends with him sitting on it", () => {
    expect(looseEnds(compiled)).toEqual([]);
    const resting = jordanAt(compiled, compiled.duration);
    expect(resting.at).toEqual(SEATS.left[0]);
    expect(resting.seated).toBe(true);
  });
});

describe.each([
  ["lit", ["tent", "axe", "matches"] as Item[]],
  ["lit", ["tent", "shovel", "axe", "matches"] as Item[]],
  ["litWithGuitar", ["tent", "guitar", "matches"] as Item[]],
  ["litWithGuitar", ["tent", "guitar", "shovel", "berries", "matches"] as Item[]],
  ["spent", ["tent", "matches"] as Item[]],
])("striking the match with no big log (%s)", (to, order) => {
  const compiled = matchesOf(order, to);

  it("crouches to strike it", () => {
    expect(frameOf(jordanAt(compiled, swapOf(compiled) - 1).look)).toMatch(/^crouch/);
  });

  it("brings no seat, and ends with him standing by his tent", () => {
    expect(everBigLog(compiled)).toBe(false);
    expect(looseEnds(compiled)).toEqual([]);
    const resting = jordanAt(compiled, compiled.duration);
    expect(resting.at).toEqual(HOMES.jordan);
    expect(resting.seated).toBe(false);
  });
});

const PLAIN: Item[] = ["tent", "axe", "matches"];
const PIT: Item[] = ["tent", "shovel", "axe", "matches"];
const WITH_SEAT: Item[] = ["tent", "axe", "berries", "lights", "moka", "matches"];
const PIT_WITH_SEAT: Item[] = ["tent", "axe", "berries", "lights", "shovel", "moka", "matches"];
const HOLDING_THE_GUITAR: Item[] = ["tent", "axe", "guitar", "matches"];

describe.each([
  ["on bare ground", PLAIN],
  ["in a pit", PIT],
  ["with a seat to bring", WITH_SEAT],
  ["in a pit, with a seat to bring", PIT_WITH_SEAT],
  ["with the guitar stood aside", HOLDING_THE_GUITAR],
])("building the fire %s", (_, order) => {
  const compiled = matchesOf(order, "lit");
  const taken = carriedAt(compiled, "wood");
  const lit = swapOf(compiled);

  it("has nothing at the fire spot until he lays the wood", () => {
    expect(spritesAt(compiled, 0)).not.toContain("campfireUnlit");
    expect(spritesAt(compiled, taken)).not.toContain("campfireUnlit");
  });

  it("takes the wood from the pile and carries it to the fire spot", () => {
    expect(apart(jordanAt(compiled, taken).at, SPOTS.pile)).toBeLessThan(25);
    expect(frameOf(jordanAt(compiled, taken + 300).look)).toMatch(/^carryLog/);
  });

  it("lays the stack where the fire will be, and it is the fire once the match takes", () => {
    const [stack] = stagingAt(compiled, lit - 1).props.filter(
      (prop) => prop.sprite === "campfireUnlit",
    );
    expect(stack.at).toEqual(SPOTS.fire);
    expect(apart(jordanAt(compiled, lit - 1).at, SPOTS.fire)).toBeLessThan(25);
    expect(spritesAt(compiled, lit)).not.toContain("campfireUnlit");
    expect(looseEnds(compiled)).toEqual([]);
  });
});

describe.each([
  ["lit", PIT],
  ["lit", PIT_WITH_SEAT],
  ["litWithGuitar", ["tent", "guitar", "shovel", "berries", "matches"] as Item[]],
])("digging the fire pit (%s)", (to, order) => {
  const compiled = matchesOf(order, to);
  const pulled = carriedAt(compiled, "spade");
  const dug = shownAt(compiled, "firePit");
  const planted = shownAt(compiled, "shovel");

  it("pulls the shovel out of the ground where it stands", () => {
    expect(apart(jordanAt(compiled, pulled).at, SPOTS.shovel)).toBeLessThan(16);
    expect(stagingAt(compiled, pulled).hidden.has("shovel")).toBe(true);
    expect(frameOf(jordanAt(compiled, pulled + 600).look)).toMatch(/^carryShovel/);
  });

  it("digs with the shovel in his hands and nowhere else", () => {
    expect(frameOf(jordanAt(compiled, dug - 1).look)).toMatch(/^dig/);
    expect(apart(jordanAt(compiled, dug - 1).at, SPOTS.firePit)).toBeLessThan(30);
    for (let time = pulled; time < planted; time += 100) {
      expect(stagingAt(compiled, time).hidden.has("shovel")).toBe(true);
    }
  });

  it("plants it back before he strikes the match", () => {
    expect(dug).toBeLessThan(planted);
    expect(planted).toBeLessThan(swapOf(compiled));
    expect(apart(jordanAt(compiled, planted).at, SPOTS.shovel)).toBeLessThan(16);
  });
});

describe.each([
  ["on bare ground", ["tent", "guitar", "matches"] as Item[]],
  ["in a pit", ["tent", "guitar", "shovel", "berries", "matches"] as Item[]],
])("lighting the fire with the guitar %s", (_, order) => {
  const compiled = matchesOf(order, "litWithGuitar");
  const lit = swapOf(compiled);
  const guitarAt = (time: number) =>
    stagingAt(compiled, time).props.find((prop) => prop.id === GUITAR_SET_ASIDE);
  const wondering = compiled.clips.find(
    (clip) => clip.step.do === "emote" && clip.step.emote === "emoteQuestion",
  )!;
  const [lifted, laid, snatched] = compiled.clips.filter(
    (clip) =>
      clip.step.do === "arc" && clip.step.prop === GUITAR_SET_ASIDE && clip.start > wondering.start,
  );

  it("looks for wood first, with the guitar standing where he put it", () => {
    expect(jordanAt(compiled, wondering.start).facing).toBe("left");
    expect(guitarAt(wondering.start)?.at).toEqual(SPOTS.charredGuitar);
  });

  it("lifts the guitar into his hands before he lays it on the fire spot", () => {
    expect(lifted.end).toBeLessThanOrEqual(laid.start);
    expect(apart(guitarAt(lifted.end)!.at, jordanAt(compiled, lifted.end).at)).toBeLessThan(16);
  });

  it("lays the guitar where the fire will be, in sight until the match takes", () => {
    const kindling = guitarAt(laid.end)!;
    expect(apart(kindling.at, SPOTS.fire)).toBeLessThan(4);
    expect(apart(jordanAt(compiled, laid.end).at, kindling.at)).toBeGreaterThan(20);
    expect(guitarAt(lit - 1)?.at).toEqual(kindling.at);
  });

  it("has it back out of the flames and in his hands at the end", () => {
    expect(snatched.start).toBeGreaterThanOrEqual(lit);
    expect(guitarAt(snatched.end)?.at).toEqual(SPOTS.charredGuitar);
    expect(looseEnds(compiled)).toEqual([]);
    expect(frameOf(jordanAt(compiled, compiled.duration).look)).toMatch(/^guitar/);
  });
});

describe("the fire as it grows", () => {
  const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka"];

  it.each(["night", "large", "cooking", "feast"])("leaves everyone at rest at %s", (to) => {
    expect(looseEnds(matchesOf(order, to))).toEqual([]);
  });
});
