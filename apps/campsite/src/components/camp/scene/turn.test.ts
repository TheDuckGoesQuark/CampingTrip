import { describe, expect, it } from "vitest";

import { apply, guards, type Item, ITEMS, play } from "../engine/rules";
import { castOf, CROWD_IDS, holdsGuitar, IN_THE_COLD } from "./cast";
import { looseEnds } from "./cinematics/evaluate";
import { sceneOf } from "./scene";
import { sceneAt, type Turn, turnOf } from "./turn";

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
const ENDINGS: Record<string, Item[]> = {
  moon: ["tent", "matches", "axe", "berries", "shovel", "lights", "moka", "guitar"],
  fool: ["tent", "axe", "matches", "lights", "shovel", "berries", "moka", "guitar"],
  devil: ["tent", "guitar", "matches", "shovel", "berries", "lights", "moka", "axe"],
  hermit: ["axe", "tent", "matches", "shovel", "berries", "lights", "moka", "guitar"],
  lovers: ["tent", "axe", "matches", "berries", "shovel", "lights", "moka", "guitar"],
  best: BEST,
};
const CAST = new Set(["jordan", "friend", "cat", "goose", ...CROWD_IDS]);

const turn = (turns: number, order: Item[] = BEST) => turnOf(play(order.slice(0, turns)));
const named = (of: Turn, item: Item) => of.beats.find((beat) => beat.transition.item === item)!;
const every = (ms: number, until: number) =>
  Array.from({ length: Math.ceil(until / ms) }, (_, tick) => tick * ms);

describe("a turn", () => {
  const camp = play(BEST.slice(0, 6));
  const sixth = turnOf(camp);

  it("has a beat for each transition of the press, in the order the rules made them", () => {
    expect(sixth.beats.map((beat) => beat.transition)).toEqual(camp.lastTurn);
    expect(sixth.beats[0].transition.item).toBe("lights");
    expect(sixth.from).toEqual(play(BEST.slice(0, 5)));
  });

  it("starts each beat the instant the one before it ends, the first at once", () => {
    let at = 0;
    for (const beat of sixth.beats) {
      expect(beat.startsAt).toBe(at);
      expect(beat.endsAt).toBe(at + beat.cinematic.duration);
      at = beat.endsAt;
    }
    expect(sixth.duration).toBe(at);
  });

  it("gives each beat the camp the beats before it have left", () => {
    let before = sixth.from;
    for (const beat of sixth.beats) {
      expect(beat.cinematic.before).toEqual(before);
      before = apply(before, beat.transition);
      expect(beat.cinematic.after).toEqual(before);
    }
    expect(before.items).toEqual(camp.items);
  });

  it("draws the one beat that is under way, over the camp it started from", () => {
    const axe = named(sixth, "axe");
    const playing = { cinematic: axe.cinematic, time: 2000 };
    expect(sceneAt(sixth, axe.startsAt + 2000, 0)).toEqual(
      sceneOf(axe.cinematic.before, 0, playing),
    );
  });

  it("is the settled camp once its time is up", () => {
    expect(sceneAt(sixth, sixth.duration, 5000)).toEqual(sceneOf(camp, 5000));
    expect(sceneAt(sixth, sixth.duration + 9999, 5000)).toEqual(sceneOf(camp, 5000));
  });

  it("is the same scene for the same instant", () => {
    expect(sceneAt(sixth, 17_000, 17_000)).toEqual(sceneAt(sixth, 17_000, 17_000));
  });

  it("has nothing to play for a fresh camp", () => {
    expect(turnOf(play([])).duration).toBe(0);
  });
});

describe("every turn of a game", () => {
  const games = [BEST, BURNT, LATE_TENT, [...ITEMS], [...ITEMS].reverse(), ENDINGS.moon];
  const turns = games.flatMap((order) => order.map((_, index) => turn(index + 1, order)));

  it("never has two beats under way at once", () => {
    for (const { beats } of turns) {
      for (const [index, beat] of beats.entries()) {
        expect(beat.startsAt).toBe(index === 0 ? 0 : beats[index - 1].endsAt);
      }
    }
  });

  it("leaves no loose end in any beat, whatever turn it plays in", () => {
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

  it("keeps each turn within its budget", () => {
    const seconds = [8, 16, 18, 24, 29, 37, 41, 62];
    for (const [index, length] of lengths.entries()) {
      expect(length, BEST[index]).toBeLessThan(seconds[index] * 1000);
    }
  });
});

describe("the turn the gathering is played on", () => {
  const last = turn(8);
  const gathering = named(last, "guitar");
  const items = last.beats.map((beat) => beat.transition.item);

  it("plays what else grew first, then the gathering, then what the crowd brings", () => {
    expect(items).toEqual(["axe", "berries", "lights", "guitar", "tent", "moka"]);
  });

  it("starts the gathering from the camp the beats before it have left", () => {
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
    expect(ids(gathering.endsAt - 100).filter((id) => CROWD_IDS.includes(id))).toHaveLength(
      CROWD_IDS.length,
    );
  });

  it("widens the camp and brings out the mugs once the gathering has ended", () => {
    for (const item of ["tent", "moka"] as const) {
      expect(named(last, item).startsAt).toBeGreaterThanOrEqual(gathering.endsAt);
      expect(named(last, item).cinematic.before.items.guitar).toBe("gathering");
    }
    const cups = (elapsed: number) =>
      sceneAt(last, elapsed, 0).ops.filter((op) => op.id.startsWith("cup")).length;
    expect(cups(named(last, "moka").startsAt - 100)).toBe(0);
    expect(cups(last.duration - 50)).toBeGreaterThan(0);
  });

  it("plays an ordinary guitar turn with the guitar first", () => {
    const sad = turn(2, BURNT);
    expect(sad.beats[0].transition.item).toBe("guitar");
    expect(sad.beats[0].startsAt).toBe(0);
  });
});

describe("the press that ends a game", () => {
  const last = (order: Item[]) => turn(order.length, order);

  it("closes with night falling only when it leaves the camp by day", () => {
    for (const [ending, order] of Object.entries(ENDINGS)) {
      const { camp, closing } = last(order);
      expect(closing !== null, ending).toBe(!guards.night.test(camp));
    }
    expect(last(ENDINGS.moon).closing).not.toBeNull();
    expect(last(BEST).closing).toBeNull();
  });

  it("never closes an earlier turn with night", () => {
    for (const index of ENDINGS.moon.keys()) {
      if (index < ENDINGS.moon.length - 1) expect(turn(index + 1, ENDINGS.moon).closing).toBeNull();
    }
  });

  it("plays the nightfall after every other beat, in a few seconds", () => {
    const { beats, closing, duration } = last(ENDINGS.moon);
    expect(closing!.startsAt).toBe(beats.at(-1)!.endsAt);
    expect(closing!.endsAt).toBe(duration);
    expect(closing!.cinematic.duration).toBeGreaterThanOrEqual(3000);
    expect(closing!.cinematic.duration).toBeLessThanOrEqual(4000);
    expect(looseEnds(closing!.cinematic)).toEqual([]);
  });

  it("turns the sky from day to night as it plays", () => {
    const { closing } = last(ENDINGS.moon);
    expect(sceneAt(last(ENDINGS.moon), closing!.startsAt, 0).night).toBe(0);
    expect(sceneAt(last(ENDINGS.moon), closing!.endsAt - 1, 0).night).toBeGreaterThan(0.99);
  });

  it("draws every finished camp at night", () => {
    for (const order of Object.values(ENDINGS)) expect(sceneOf(play(order), 0).night).toBe(1);
    expect(sceneOf(play(ENDINGS.moon.slice(0, 7)), 0).night).toBe(0);
  });

  it("ends the cold night with him by the empty fire spot in the dark, the guitar put down", () => {
    const camp = play(ENDINGS.moon);
    const player = castOf(camp).find((member) => member.id === "jordan")!;
    expect(player.at).toEqual(IN_THE_COLD.player);
    expect(holdsGuitar(player.rest)).toBe(false);
    expect(castOf(camp).map((member) => member.id)).not.toContain("cat");

    const scene = sceneOf(camp, 0);
    expect(scene.glow).toBeNull();
    expect(scene.ops.find((op) => op.id === "guitar")).toMatchObject({ grid: "guitar" });
  });

  it("leaves everyone where the settled camp has them, in every ending", () => {
    for (const [ending, order] of Object.entries(ENDINGS)) {
      const played = last(order);
      const final = played.closing ?? played.beats.at(-1)!;
      const at = (camp: typeof played.camp) =>
        castOf(camp).map(({ id, at: where, facing }) => ({ id, where, facing }));
      expect(at(final.cinematic.after), ending).toEqual(at(played.camp));
    }
  });

  it("settles on the picture the nightfall ends on", () => {
    for (const order of [ENDINGS.moon, ENDINGS.hermit]) {
      const played = last(order);
      const ending = sceneAt(played, played.duration - 1, 0);
      const settled = sceneOf(played.camp, 0);
      expect(ending.night).toBeCloseTo(settled.night, 2);
      expect(ending.glow).toEqual(settled.glow);
    }
  });
});

describe("the turn an axe is pressed as the river cuts the path", () => {
  const turn = turnOf(play(["tent", "shovel", "berries", "axe"]));

  it("floods the stream before he finds no way across", () => {
    expect(turn.beats.map(({ transition }) => `${transition.item} ${transition.to}`)).toEqual([
      "shovel strandedStream",
      "axe idle",
      "berries goose",
    ]);
  });
});
