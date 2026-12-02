import { describe, expect, it } from "vitest";

import { type Item, play } from "../engine/rules";
import { sceneOf } from "./scene";
import { sceneAt, turnOf } from "./turn";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];

describe("a turn", () => {
  const camp = play(BEST.slice(0, 3));
  const turn = turnOf(camp);

  it("has a beat for each transition, one after another", () => {
    expect(turn.beats.map((beat) => beat.transition)).toEqual(camp.lastTurn);
    let startsAt = 0;
    for (const beat of turn.beats) {
      expect(beat.startsAt).toBe(startsAt);
      startsAt += beat.cinematic.duration;
    }
    expect(turn.duration).toBe(startsAt);
  });

  it("starts each beat from the camp the one before left", () => {
    expect(turn.beats[0].cinematic.before).toEqual(play(BEST.slice(0, 2)));
    expect(turn.beats[1].cinematic.before).toBe(turn.beats[0].cinematic.after);
    expect(turn.beats.at(-1)?.cinematic.after.items).toEqual(camp.items);
  });

  it("is the settled camp once its time is up", () => {
    expect(sceneAt(turn, turn.duration, 5000)).toEqual(sceneOf(camp, 5000));
    expect(sceneAt(turn, turn.duration + 9999, 5000)).toEqual(sceneOf(camp, 5000));
  });

  it("plays the beat whose time it is", () => {
    const second = turn.beats[1];
    const { cinematic } = second;
    expect(sceneAt(turn, second.startsAt + 10, 0)).toEqual(
      sceneOf(cinematic.before, 0, { cinematic, time: 10 }),
    );
  });

  it("has nothing to play for a fresh camp", () => {
    expect(turnOf(play([])).duration).toBe(0);
  });
});
