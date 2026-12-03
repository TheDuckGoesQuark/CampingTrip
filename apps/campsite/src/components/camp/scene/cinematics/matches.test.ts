import { describe, expect, it } from "vitest";

import { apply, type Item, play, press } from "../../engine/rules";
import type { Look } from "../cast";
import { HOMES, SEATS, SPOTS } from "../layout";
import { bigLogsOf } from "../logs";
import { type Compiled, looseEnds, stagingAt } from "./evaluate";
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
const everBigLog = (compiled: Compiled) =>
  compiled.clips.some((clip) => "sprite" in clip.step && clip.step.sprite === "sittingLogLeft");

describe.each([
  ["on bare ground", ["tent", "axe", "berries", "lights", "moka", "matches"] as Item[]],
  ["in a dug pit", ["tent", "axe", "berries", "lights", "moka", "shovel", "matches"] as Item[]],
])("lighting the fire %s with a big log by the pile", (_, order) => {
  const compiled = matchesOf(order, "lit");
  const lit = swapOf(compiled);
  const shouldered = compiled.clips.find((clip) => clip.step.do === "carry")!.start;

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
  ["litWithGuitar", ["tent", "guitar", "shovel", "matches"] as Item[]],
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

describe("the fire as it grows", () => {
  const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka"];

  it.each(["night", "large", "cooking", "feast"])("leaves everyone at rest at %s", (to) => {
    expect(looseEnds(matchesOf(order, to))).toEqual([]);
  });
});
