import { describe, expect, it } from "vitest";

import { type Item, ITEMS, play } from "../engine/rules";
import { sceneOf } from "../scene/scene";
import { turnOf } from "../scene/turn";
import { ambienceOf, CUE_NAMES, cuesBetween, cuesOf } from "./cues";
import { VOICES } from "./synth";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];
const GAMES: Item[][] = [
  BEST,
  ["tent", "matches", "axe", "berries", "shovel", "lights", "moka", "guitar"],
  ["tent", "axe", "matches", "lights", "shovel", "berries", "moka", "guitar"],
  ["tent", "guitar", "matches", "shovel", "berries", "lights", "moka", "axe"],
  ["axe", "tent", "matches", "shovel", "berries", "lights", "moka", "guitar"],
  ["tent", "shovel", "berries", "axe", "matches", "lights", "moka", "guitar"],
  [...ITEMS],
  [...ITEMS].reverse(),
];
const turns = GAMES.flatMap((order) =>
  order.map((_, index) => turnOf(play(order.slice(0, index + 1)))),
);
const names = (order: Item[], presses: number) =>
  new Set(cuesOf(turnOf(play(order.slice(0, presses)))).map((cue) => cue.name));

describe("the sounds of a turn", () => {
  it("has a voice for every cue", () => {
    expect(Object.keys(VOICES).sort()).toEqual([...CUE_NAMES].sort());
  });

  it("sounds every cue inside its turn, in the order they start", () => {
    for (const turn of turns) {
      const cues = cuesOf(turn);
      for (const [index, cue] of cues.entries()) {
        expect(cue.at).toBeGreaterThanOrEqual(index === 0 ? 0 : cues[index - 1].at);
        expect(cue.at).toBeLessThanOrEqual(turn.duration);
      }
    }
  });

  it("is heard once whichever frames the turn is played in", () => {
    const cues = cuesOf(turnOf(play(BEST)));
    let heard = 0;
    for (let at = 0, next = 0; at < 70_000; at = next) {
      next = at + 5 + (at % 37);
      heard += cuesBetween(cues, at, next).length;
    }
    expect(heard).toBe(cues.length);
  });

  it("pitches a tent with footsteps and a rustle of canvas", () => {
    expect([...names(BEST, 1)]).toEqual(expect.arrayContaining(["step", "pitch"]));
  });

  it("chops out of sight, then sets the wood down", () => {
    expect([...names(BEST, 2)]).toEqual(expect.arrayContaining(["chop", "thud"]));
  });

  it("strikes a match before the fire catches", () => {
    const cues = cuesOf(turnOf(play(BEST.slice(0, 3))));
    const strike = cues.findIndex((cue) => cue.name === "strike");
    const whoosh = cues.findIndex((cue) => cue.name === "whoosh");
    expect(strike).toBeGreaterThanOrEqual(0);
    expect(whoosh).toBeGreaterThan(strike);
  });

  it("digs with the shovel", () => {
    expect(names(BEST, 4)).toContain("dig");
  });

  it("plays the song for as long as the gathering plays the guitar", () => {
    const [song] = cuesOf(turnOf(play(BEST))).filter((cue) => cue.name === "song");
    expect(song.ms).toBeGreaterThan(2000);
  });

  it("puts out a fire the rain drowns with a hiss", () => {
    const drowned: Item[] = ["tent", "guitar", "matches", "shovel", "berries"];
    expect(names(drowned, 5)).toContain("hiss");
  });

  it("never rattles the same sound, footsteps aside", () => {
    for (const turn of turns) {
      const last = new Map<string, number>();
      for (const { at, name } of cuesOf(turn)) {
        if (name !== "step" && last.has(name))
          expect(at - last.get(name)!).toBeGreaterThanOrEqual(250);
        last.set(name, at);
      }
    }
  });

  it("lets the goose honk", () => {
    const heard = turns.some((turn) => cuesOf(turn).some((cue) => cue.name === "honk"));
    expect(heard).toBe(true);
  });
});

describe("the bed of sound under a scene", () => {
  it("is birdsong by day and crickets by night", () => {
    expect(ambienceOf(sceneOf(play([]), 0))).toEqual({ birds: 1, crickets: 0, rain: 0, fire: 0 });
    const night = ambienceOf(sceneOf(play(BEST), 0));
    expect(night.crickets).toBe(1);
    expect(night.birds).toBe(0);
  });

  it("crackles while the fire is lit", () => {
    expect(ambienceOf(sceneOf(play(BEST), 0)).fire).toBe(1);
    expect(ambienceOf(sceneOf(play(["tent"]), 0)).fire).toBe(0);
  });

  it("drowns the birds out with the rain", () => {
    const scene = { ...sceneOf(play([]), 0), rain: 1 };
    expect(ambienceOf(scene)).toMatchObject({ birds: 0, rain: 1 });
  });
});
