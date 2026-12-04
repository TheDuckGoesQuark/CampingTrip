import { describe, expect, it } from "vitest";

import {
  type ActionFrame,
  CAT_FRIEND_ACTIONS,
  CROWD_ROWS,
  FRIEND_ACTIONS,
  JORDAN_ACTIONS,
  MUG_ROWS,
} from "../art/people";
import { apply, guards, type Item, play } from "../engine/rules";
import { castOf, CROWD_IDS, type Look, looksOf, type Member } from "./cast";
import { cinematicFor } from "./cinematics";
import { looseEnds, stagingAt } from "./cinematics/evaluate";
import { idleFace, idleLook } from "./idle";
import { HOMES, SEATS, SPOTS } from "./layout";
import { sceneOf } from "./scene";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];
const gathered = castOf(play(BEST));
const member = (id: string, cast: readonly Member[] = gathered) =>
  cast.find((candidate) => candidate.id === id)!;
const crowd = gathered.filter((candidate) => CROWD_IDS.includes(candidate.id));
const frameOf = (look: Look) => ("frame" in look ? look.frame : look.grid);
const every = (ms: number, until: number) =>
  Array.from({ length: Math.ceil(until / ms) }, (_, tick) => tick * ms);
const looksOver = (id: string, until = 30_000) =>
  new Set(every(50, until).map((clock) => frameOf(idleLook(member(id), clock))));

describe("the gathering at rest", () => {
  it("has the player on his log with the guitar and the friend sitting beside him", () => {
    expect(member("jordan")).toMatchObject({ at: SEATS.left[0], seated: true });
    expect(frameOf(member("jordan").rest)).toBe("guitarSeatedA");
    expect(member("friend")).toMatchObject({ at: SEATS.left[1], seated: true, facing: "right" });
    expect(frameOf(member("friend").rest)).toBe("seated");
  });

  it("seats two on each log, the cat's friend and one of the crowd on the right", () => {
    const seats = gathered.filter((one) => one.seated).map((one) => [one.id, one.at]);
    expect(seats).toHaveLength(4);
    expect(seats).toEqual(
      expect.arrayContaining([
        ["jordan", SEATS.left[0]],
        ["friend", SEATS.left[1]],
        ["catFriend", SEATS.right[0]],
        [expect.stringMatching(/^crowd/), SEATS.right[1]],
      ]),
    );
  });

  it("brings every one of the crowd, two of them sitting on the logs", () => {
    expect(crowd.map((one) => one.row).sort()).toEqual([...CROWD_ROWS].sort());
    const sitting = crowd.filter((one) => one.seated);
    expect(sitting.map((one) => frameOf(one.rest)).sort()).toEqual(["seated", "strokeSeatedA"]);
    expect(sitting.map((one) => one.id)).toContain("catFriend");
  });

  it("puts mugs in the hands of some who stand, and only where the art draws one", () => {
    const holding = crowd.filter((one) => frameOf(one.rest) === "mug");
    expect(holding.length).toBeGreaterThan(3);
    for (const one of holding) {
      expect(MUG_ROWS as readonly number[]).toContain(one.row);
      expect(one.seated).toBe(false);
    }
  });

  it("sits the cat within reach of its friend, facing her", () => {
    const cat = member("cat");
    const friend = member("catFriend");
    expect(Math.abs(cat.at.x - friend.at.x)).toBeLessThan(20);
    expect(Math.abs(cat.at.y - friend.at.y)).toBeLessThan(4);
    expect(cat.facing).toBe(cat.at.x < friend.at.x ? "left" : "right");
    expect(friend.facing).toBe("left");
  });

  it("keeps everyone out from behind the fire and off each other's feet", () => {
    for (const one of crowd.filter((standing) => !standing.seated)) {
      const behindTheFire = Math.abs(one.at.x - SPOTS.fire.x) < 24 && one.at.y < SPOTS.fire.y;
      expect(behindTheFire, one.id).toBe(false);
    }
    const spots = gathered.map((one) => `${one.at.x},${one.at.y}`);
    expect(new Set(spots).size).toBe(spots.length);
  });

  it("brings the goose to the fire whatever the berries came to", () => {
    expect(member("goose").at).toEqual(HOMES.gooseByFire);
  });
});

describe("the gathering going on", () => {
  it("strokes the cat in bouts, her hand and the cat in time", () => {
    expect(looksOver("cat")).toEqual(
      new Set(["catStrokedA", "catStrokedB", "catSitting", "catSitBlink", "catSitTailB"]),
    );
    expect(looksOver("catFriend")).toEqual(new Set(["strokeSeatedA", "strokeSeatedB"]));
    for (const clock of every(50, 30_000)) {
      const stroked = frameOf(idleLook(member("cat"), clock)).startsWith("catStroked");
      const reaching = frameOf(idleLook(member("catFriend"), clock)) === "strokeSeatedB";
      if (reaching) expect(stroked, `${clock}`).toBe(true);
    }
  });

  it("has the friend sit still beside him, and the goose dance in bursts", () => {
    expect(looksOver("friend")).toEqual(new Set(["seated"]));
    const goose = looksOver("goose");
    expect(goose).toContain("gooseBerries");
    for (const frame of ["A", "B", "C", "D"]) expect(goose).toContain(`gooseDance${frame}`);
  });

  it("shows all of it in the still picture reduced motion gets", () => {
    expect(frameOf(idleLook(member("cat"), 0))).toBe("catStrokedA");
    expect(frameOf(idleLook(member("friend"), 0))).toBe("seated");
    expect(frameOf(idleLook(member("goose"), 0))).toBe("gooseDanceA");
    expect(idleFace(member("jordan"), 0)).toBe("smile");
    expect(idleFace(member("friend"), 0)).toBe("smile");
  });

  it("has the crowd smile on and off, each on a beat of its own", () => {
    const smiles = (id: string) =>
      every(100, 40_000)
        .filter((clock) => idleFace(member(id), clock) === "smile")
        .join();
    const beats = crowd.map((one) => smiles(one.id));
    expect(new Set(beats).size).toBe(crowd.length);
    for (const one of crowd) {
      const faces = new Set(every(10, 40_000).map((clock) => idleFace(member(one.id), clock)));
      expect(faces, one.id).toEqual(new Set(["smile", "blink", undefined]));
    }
  });
});

describe("a person's animations", () => {
  const listed: Record<string, Record<string, readonly ActionFrame[]>> = {
    jordan: JORDAN_ACTIONS,
    friend: FRIEND_ACTIONS,
    catFriend: CAT_FRIEND_ACTIONS,
  };

  it.each(Object.entries(listed))(
    "has every action the art lists for %s under its name, one frame per letter",
    (id, actions) => {
      for (const [name, frames] of Object.entries(actions)) {
        const looks = looksOf(member(id), name).map(frameOf);
        expect(looks, name).toEqual(frames.map((_, index) => `${name}${"ABCDEFGH"[index]}`));
      }
    },
  );

  it("has no frames for an action the art does not list", () => {
    expect(looksOf(member("jordan"), "noSuchAction")).toEqual([]);
  });
});

describe("before anyone comes", () => {
  const cast = castOf(play(BEST.slice(0, 7)));

  it("leaves the friend on her log and the cat asleep by the fire, with no moods", () => {
    expect(member("friend", cast)).toMatchObject({ at: SEATS.right[0], seated: true });
    expect(member("cat", cast)).toMatchObject({ at: HOMES.cat, rest: { grid: "catAsleep" } });
    expect(cast.every((one) => one.mood === undefined)).toBe(true);
    expect(idleFace(member("jordan", cast), 0)).toBeUndefined();
  });
});

describe("the goose holding the bridge", () => {
  const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "moka", "guitar"];
  const camp = play(order);
  const goose = member("goose", castOf(camp));

  it("rests at the camp end of the bridge, facing the camp, though it is no guest", () => {
    expect(camp.items.berries).toBe("guarding");
    expect(guards.gooseHere.test(camp)).toBe(false);
    expect(goose).toMatchObject({
      at: HOMES.gooseOnGuard,
      facing: "left",
      rest: { grid: "goose" },
    });
    expect(HOMES.gooseOnGuard.x).toBe(SPOTS.forest.x);
    expect(HOMES.gooseOnGuard.y).toBeGreaterThan(SPOTS.forest.y);
    expect(HOMES.gooseOnGuard.y).toBeLessThan(SPOTS.forestPath.y);
  });

  it("honks now and then, and stands wary in between", () => {
    const looks = new Set(every(50, 20_000).map((clock) => frameOf(idleLook(goose, clock))));
    expect(looks).toEqual(new Set(["goose", "gooseIdleB", "gooseHonkA", "gooseHonkB"]));
  });

  it("keeps the bridge it holds in the picture", () => {
    const ids = sceneOf(camp, 0).ops.map((op) => op.id);
    expect(ids).toEqual(expect.arrayContaining(["bridge", "goose"]));
  });

  it("gets there with nothing left out of place", () => {
    const turnStart = play(order.slice(0, -1));
    let before = turnStart;
    for (const transition of camp.lastTurn) {
      const after = apply(before, transition);
      if (transition.item === "berries") {
        const compiled = cinematicFor(transition, { before, after, turnStart });
        expect(looseEnds(compiled)).toEqual([]);
        const pose = stagingAt(compiled, compiled.duration).actors.find(
          (actor) => actor.id === "goose",
        );
        expect(pose?.at).toEqual(HOMES.gooseOnGuard);
      }
      before = after;
    }
  });
});
