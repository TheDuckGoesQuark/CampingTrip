import { describe, expect, it } from "vitest";

import { apply, type Item, ITEMS, play } from "../engine/rules";
import { CROWD_IDS } from "./cast";
import { claimsOf, looseEnds } from "./cinematics/evaluate";
import { sceneOf, sceneOfBeats } from "./scene";
import { type Beat, sceneAt, type Turn, turnOf } from "./turn";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];
const BURNT: Item[] = ["tent", "guitar", "matches", "shovel", "axe", "berries", "lights", "moka"];
const LATE_TENT: Item[] = [
  "axe",
  "shovel",
  "matches",
  "berries",
  "lights",
  "moka",
  "guitar",
  "tent",
];
const CAST = new Set(["jordan", "friend", "cat", "goose", ...CROWD_IDS]);

const turn = (turns: number, order: Item[] = BEST) => turnOf(play(order.slice(0, turns)));
const named = (of: Turn, item: Item) => of.beats.find((beat) => beat.transition.item === item)!;
const together = (a: Beat, b: Beat) => a.startsAt < b.endsAt && b.startsAt < a.endsAt;
const every = (ms: number, until: number) =>
  Array.from({ length: Math.ceil(until / ms) }, (_, tick) => tick * ms);
const shares = <T>(a: ReadonlySet<T>, b: ReadonlySet<T>) => [...a].some((entry) => b.has(entry));

describe("a turn", () => {
  const camp = play(BEST.slice(0, 6));
  const sixth = turnOf(camp);

  it("has a beat for each transition of the press", () => {
    expect(sixth.beats.map((beat) => beat.transition)).toEqual(camp.lastTurn);
    expect(sixth.from).toEqual(play(BEST.slice(0, 5)));
  });

  it("plays what was pressed first, and alone", () => {
    const [pressed, ...rest] = sixth.beats;
    expect(pressed.transition.item).toBe("lights");
    expect(pressed.startsAt).toBe(0);
    for (const beat of rest) expect(beat.startsAt).toBeGreaterThanOrEqual(pressed.endsAt);
  });

  it("gives each beat the camp it would have had playing one after another", () => {
    let before = sixth.from;
    for (const beat of sixth.beats) {
      expect(beat.cinematic.before).toEqual(before);
      before = apply(before, beat.transition);
      expect(beat.cinematic.after).toEqual(before);
    }
    expect(before.items).toEqual(camp.items);
  });

  it("runs beats that move different actors side by side", () => {
    expect(together(named(sixth, "axe"), named(sixth, "matches"))).toBe(true);
    expect(named(sixth, "matches").startsAt).toBe(named(sixth, "axe").startsAt);
  });

  it("holds the goose's arrival until the player is back from the forest", () => {
    expect(together(named(sixth, "axe"), named(sixth, "berries"))).toBe(false);
  });

  it("keeps beats that move the same actor one after another, in order", () => {
    expect(named(sixth, "shovel").startsAt).toBe(named(sixth, "axe").endsAt);
  });

  it("is over when its last beat is, which is sooner than playing them in a row", () => {
    const inARow = sixth.beats.reduce((sum, beat) => sum + beat.cinematic.duration, 0);
    expect(sixth.duration).toBe(Math.max(...sixth.beats.map((beat) => beat.endsAt)));
    expect(sixth.duration).toBeLessThan(inARow);
  });

  it("is the settled camp once its time is up", () => {
    expect(sceneAt(sixth, sixth.duration, 5000)).toEqual(sceneOf(camp, 5000));
    expect(sceneAt(sixth, sixth.duration + 9999, 5000)).toEqual(sceneOf(camp, 5000));
  });

  it("is the same scene for the same instant", () => {
    expect(sceneAt(sixth, 17_000, 17_000)).toEqual(sceneAt(sixth, 17_000, 17_000));
  });

  it("draws every beat that is under way over the one camp", () => {
    const at = named(sixth, "axe").startsAt + 2000;
    const under = sixth.beats.filter((beat) => beat.startsAt <= at);
    const playing = under.map(({ cinematic, startsAt }) => ({ cinematic, time: at - startsAt }));
    expect(sceneAt(sixth, at, 0)).toEqual(sceneOfBeats(sixth.from, 0, playing));
    expect(under.filter((beat) => beat.endsAt > at).length).toBeGreaterThan(1);
  });

  it("has nothing to play for a fresh camp", () => {
    expect(turnOf(play([])).duration).toBe(0);
  });
});

describe("every turn of a game", () => {
  const games = [BEST, BURNT, LATE_TENT, [...ITEMS], [...ITEMS].reverse()];
  const turns = games.flatMap((order) => order.map((_, index) => turn(index + 1, order)));

  it("never has two beats under way that move the same actor or work the same scenery", () => {
    for (const { beats } of turns) {
      for (const [index, beat] of beats.entries()) {
        for (const other of beats.slice(index + 1)) {
          if (!together(beat, other)) continue;
          const mine = claimsOf(beat.cinematic);
          const theirs = claimsOf(other.cinematic);
          expect(shares(mine.movers, theirs.movers)).toBe(false);
          expect(shares(mine.scenery, theirs.scenery)).toBe(false);
        }
      }
    }
  });

  it("leaves no loose end in any beat, whatever order the turn played them in", () => {
    const loose = turns.flatMap(({ camp, beats }) =>
      beats.flatMap((beat) =>
        looseEnds(beat.cinematic).map(
          (end) => `${camp.placed.join()}: ${beat.transition.item} ${beat.transition.to}: ${end}`,
        ),
      ),
    );
    expect(loose).toEqual([]);
  });

  it("never draws anyone twice", () => {
    for (const playing of turns) {
      for (const elapsed of every(500, playing.duration)) {
        const drawn = sceneAt(playing, elapsed, elapsed)
          .ops.map((op) => op.id)
          .filter((id) => CAST.has(id));
        expect(drawn.length, `${playing.camp.placed.join()} at ${elapsed}`).toBe(
          new Set(drawn).size,
        );
      }
    }
  });

  it("never lets the night lift again once it has begun to fall", () => {
    for (const playing of turns) {
      let night = sceneAt(playing, 0, 0).night;
      for (const elapsed of every(250, playing.duration)) {
        const next = sceneAt(playing, elapsed, 0).night;
        expect(next).toBeGreaterThanOrEqual(night - 1e-9);
        night = next;
      }
    }
  });

  it("ends on the settled camp", () => {
    for (const playing of turns) {
      expect(sceneAt(playing, playing.duration, 0)).toEqual(sceneOf(playing.camp, 0));
    }
  });
});

describe("the best order", () => {
  const lengths = BEST.map((_, index) => turn(index + 1).duration);

  it("keeps every turn but the last to about half a minute, and the last under fifty seconds", () => {
    for (const length of lengths.slice(0, -1)) expect(length).toBeLessThan(31_000);
    expect(lengths.at(-1)).toBeLessThan(50_000);
  });
});

describe("the turn the gathering is played on", () => {
  const last = turn(8);
  const gathering = named(last, "guitar");

  it("plays everything else first, side by side", () => {
    const others = last.beats.filter((beat) => beat.endsAt <= gathering.startsAt);
    expect(others.map((beat) => beat.transition.item).sort()).toEqual(["axe", "berries", "lights"]);
    expect(Math.min(...others.map((beat) => beat.startsAt))).toBe(0);
    expect(together(named(last, "axe"), named(last, "berries"))).toBe(true);
    expect(gathering.startsAt).toBe(Math.max(...others.map((beat) => beat.endsAt)));
  });

  it("closes the turn: nothing plays once it has ended", () => {
    expect(gathering.endsAt).toBe(last.duration);
    for (const beat of last.beats) expect(beat.endsAt).toBeLessThanOrEqual(gathering.endsAt);
  });

  it("plays what the crowd brings out over its last seconds", () => {
    for (const item of ["tent", "moka"] as const) {
      const closing = named(last, item);
      expect(closing.endsAt).toBe(gathering.endsAt);
      expect(closing.startsAt).toBeGreaterThan(gathering.endsAt - 5000);
      expect(closing.cinematic.before.items.guitar).toBe("gathering");
    }
  });

  it("starts the gathering from the camp the other beats have left", () => {
    expect(gathering.cinematic.before.items).toMatchObject({
      axe: "log7",
      berries: "gooseByFire",
      lights: "everywhere",
      tent: "twoTents",
      moka: "fresh",
      guitar: "unplaced",
    });
    expect(named(last, "berries").cinematic.before.items.guitar).toBe("unplaced");
  });

  it("brings the crowd on only once the gathering is under way", () => {
    const ids = (elapsed: number) => sceneAt(last, elapsed, 0).ops.map((op) => op.id);
    expect(ids(gathering.startsAt - 100).filter((id) => CROWD_IDS.includes(id))).toEqual([]);
    expect(ids(last.duration - 100).filter((id) => CROWD_IDS.includes(id))).toHaveLength(
      CROWD_IDS.length,
    );
  });

  it("widens the camp and brings out the mugs at the very end, not before", () => {
    const cups = (elapsed: number) =>
      sceneAt(last, elapsed, 0).ops.filter((op) => op.id.startsWith("cup")).length;
    expect(cups(named(last, "moka").startsAt - 100)).toBe(0);
    expect(cups(last.duration - 50)).toBeGreaterThan(0);
  });

  it("plays an ordinary guitar turn in the usual order", () => {
    const sad = turn(2, BURNT);
    expect(sad.beats[0].transition.item).toBe("guitar");
    expect(sad.beats[0].startsAt).toBe(0);
  });
});
