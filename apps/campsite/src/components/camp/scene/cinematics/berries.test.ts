import { describe, expect, it } from "vitest";

import { apply, type Item, play } from "../../engine/rules";
import { castOf } from "../cast";
import { sizeOf } from "../grids";
import { HOMES, SKY, SPOTS } from "../layout";
import { turnOf } from "../turn";
import { type Compiled, looseEnds, moversOf, stagingAt } from "./evaluate";
import { GUITAR_SET_ASIDE } from "./guitarAside";
import { cinematicFor } from "./index";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights"];

function beat(order: readonly Item[], item: Item): Compiled {
  const turnStart = play(order.slice(0, -1));
  let before = turnStart;
  for (const transition of play(order).lastTurn) {
    const after = apply(before, transition);
    if (transition.item === item) return cinematicFor(transition, { before, after, turnStart });
    before = after;
  }
  throw new Error(`${item} does not change on the last press of ${order.join()}`);
}

describe("the goose arriving", () => {
  const standing = beat(BEST, "berries");
  const seated = beat(["tent", "axe", "matches", "shovel", "lights", "berries", "moka"], "berries");
  const jordan = (compiled: Compiled, time: number) =>
    stagingAt(compiled, time).actors.find((pose) => pose.id === "jordan");

  it("moves the player, seated or standing", () => {
    for (const compiled of [seated, standing]) {
      expect(compiled.after.items.berries).toBe("goose");
      expect(moversOf(compiled).has("jordan")).toBe(true);
    }
    expect(jordan(seated, 0)?.seated).toBe(true);
    expect(jordan(standing, 0)?.seated).toBe(false);
  });

  it("has him step towards the goose and back home", () => {
    for (const compiled of [seated, standing]) {
      const [towards, back] = compiled.clips.filter(
        ({ step }) => step.do === "walk" && step.actor === "jordan",
      );
      const home = jordan(compiled, 0)?.at;
      expect(towards.to?.x).toBeGreaterThan(home?.x ?? Infinity);
      expect(jordan(compiled, towards.end)?.facing).toBe("right");
      expect(back.to).toEqual(home);
    }
  });

  it("startles him only once the goose is in sight", () => {
    const startled = seated.clips.find(
      ({ step }) => step.do === "animate" && step.animation === "startled",
    )!;
    const goose = stagingAt(seated, startled.start).actors.find((pose) => pose.id === "goose");
    expect(goose?.at.x).toBeLessThan(192);
  });

  it("waits for his log trip and his bridge on the turn the friend arrives", () => {
    const { beats } = turnOf(play(BEST));
    const of = (item: Item) => beats.find((candidate) => candidate.transition.item === item)!;
    expect(of("berries").startsAt).toBeGreaterThanOrEqual(of("axe").endsAt);
    expect(of("berries").startsAt).toBeGreaterThanOrEqual(of("shovel").endsAt);
  });

  it("stays short", () => {
    expect(seated.duration).toBeLessThan(3500);
  });
});

describe("setting the berries out", () => {
  const out = beat(["tent", "berries"], "berries");

  it("takes the bowl out of his pack", () => {
    const lifting = out.clips.find(
      ({ step }) => step.do === "animate" && step.animation === "liftOut",
    )!;
    const lifted = stagingAt(out, lifting.end);
    expect(lifted.props.find((prop) => prop.id === "bowl")?.sprite).toBe("berryBowl");
  });

  it("bends to put the bowl down as the picture gains it", () => {
    const swapping = out.clips.find(({ step }) => step.do === "swap")!;
    const before = stagingAt(out, swapping.start - 1);
    expect(before.actors[0].look).toMatchObject({ frame: "pickUpA" });
    expect(before.props.map((prop) => prop.id)).toEqual(["bowl"]);
    expect(stagingAt(out, swapping.start).props).toEqual([]);
  });
});

describe("the goose pecking the bowl down", () => {
  const arriving = beat(BEST, "berries");

  it("swaps the bowl low only once the goose has reached it", () => {
    const swapping = arriving.clips.find(({ step }) => step.do === "swap")!;
    const goose = stagingAt(arriving, swapping.start).actors.find((pose) => pose.id === "goose");
    expect(goose?.at).toEqual(HOMES.goose);
  });
});

describe("topping the bowl up", () => {
  const forest = beat([...BEST, "moka"], "berries");
  const nearBush = beat(["tent", "shovel", "berries", "axe", "matches"], "berries");
  const swapOf = (compiled: Compiled) => compiled.clips.find(({ step }) => step.do === "swap")!;
  const treesFoot = SKY + sizeOf("forestEdgePath").height;

  it.each([
    ["the forest", forest, true],
    ["the near bush", nearBush, false],
  ])("fetches the berries from %s", (_, compiled, inTheForest) => {
    expect(compiled.before.items.berries).toBe("goose");
    expect(compiled.after.items.berries).toBe("gooseBerries");
    const rustling = compiled.clips.filter(
      ({ step }) => step.do === "spawn" && step.prop === "bramble",
    );
    expect(rustling.length > 0).toBe(inTheForest);
    const picked = compiled.clips.find(
      ({ step }) => step.do === "carry" && step.prop === "handful",
    )!;
    const jordan = stagingAt(compiled, picked.start).actors.find((pose) => pose.id === "jordan");
    expect((jordan?.at.y ?? 0) < treesFoot).toBe(inTheForest);
    expect(looseEnds(compiled)).toEqual([]);
  });

  it.each([forest, nearBush])("fills the bowl before the goose takes its beakful", (compiled) => {
    const filled = compiled.clips.find(({ step }) => step.do === "show" && step.id === "berries")!;
    expect(filled.start).toBeLessThan(swapOf(compiled).start);
  });

  it.each([forest, nearBush])(
    "leaves nobody in front of the bowl as the goose takes",
    (compiled) => {
      const grab = stagingAt(compiled, swapOf(compiled).start - 1);
      const inFront = grab.actors.filter(
        (pose) =>
          pose.id !== "goose" &&
          pose.at.y > SPOTS.berries.y &&
          Math.abs(pose.at.x - SPOTS.berries.x) < 14,
      );
      expect(inFront).toEqual([]);
      expect(grab.actors.find((pose) => pose.id === "goose")?.look).toMatchObject({
        grid: "gooseCatchA",
      });
    },
  );

  it("keeps the goose's grab in view on the turn the friend arrives", () => {
    const order: Item[] = ["tent", "axe", "matches", "shovel", "berries", "moka", "lights"];
    const { beats } = turnOf(play(order));
    const items = beats.map(
      (candidate) => `${candidate.transition.item}:${candidate.transition.to}`,
    );
    expect(items).toContain("lights:held");
    const topUp = beats.find((candidate) => candidate.transition.to === "gooseBerries")!.cinematic;
    const grab = stagingAt(topUp, swapOf(topUp).start - 1);
    for (const pose of grab.actors.filter((candidate) => candidate.id !== "goose")) {
      const inFront = pose.at.y > SPOTS.berries.y && Math.abs(pose.at.x - SPOTS.berries.x) < 14;
      expect(inFront, pose.id).toBe(false);
    }
  });
});

describe("the goose bringing the cat a fish", () => {
  const fishing = beat(BEST.concat("moka", "guitar"), "berries");
  const eating = fishing.clips.find(
    ({ step }) => step.do === "animate" && step.actor === "cat" && step.animation === "eat",
  )!;
  const fishes = (time: number) =>
    stagingAt(fishing, time).props.filter((prop) => prop.sprite === "fishGround");

  it("drops one fish, which the cat walks over to and eats where it lies", () => {
    expect(fishing.after.items.berries).toBe("gooseByFire");
    const landed = fishing.clips.find(({ step }) => step.do === "arc" && step.prop === "fish")!;
    const during = stagingAt(fishing, eating.start + 600);
    const cat = during.actors.find((pose) => pose.id === "cat");
    const [fish] = fishes(eating.start + 600);
    expect(fish.at).toEqual(landed.to);
    expect(cat?.at).toEqual({ x: fish.at.x - 7, y: fish.at.y });
    expect(cat?.facing).toBe("right");
  });

  it("keeps the fish until the eating ends, and never draws two", () => {
    expect(fishes(eating.end - 1)).toHaveLength(1);
    expect(fishes(eating.end)).toHaveLength(0);
    for (let time = 0; time < fishing.duration; time += 50) {
      expect(fishes(time).length).toBeLessThanOrEqual(1);
    }
  });
});

describe("the goose chasing him out of the forest", () => {
  const fromGoose = beat(
    ["tent", "axe", "matches", "shovel", "berries", "moka", "guitar"],
    "berries",
  );
  const fromBerries = beat(
    ["tent", "axe", "lights", "shovel", "berries", "matches", "moka", "guitar"],
    "berries",
  );
  const pose = (compiled: Compiled, id: string, time: number) =>
    stagingAt(compiled, time).actors.find((actor) => actor.id === id);
  /** The trees draw over anyone whose feet are above theirs. */
  const treesFoot = SKY + sizeOf("forestEdgePath").height;

  it.each([
    ["goose", fromGoose],
    ["gooseBerries", fromBerries],
  ])("plays from %s with no loose end, in under twelve seconds", (from, compiled) => {
    expect(compiled.before.items.berries).toBe(from);
    expect(compiled.after.items.berries).toBe("guarding");
    expect(looseEnds(compiled)).toEqual([]);
    expect(compiled.duration).toBeLessThan(12_000);
  });

  it.each([fromGoose, fromBerries])(
    "has both of them out of sight as the trees thrash",
    (compiled) => {
      const thrashing = compiled.clips.find(
        ({ step }) => step.do === "spawn" && step.prop === "thrashing",
      )!;
      for (const time of [thrashing.start, thrashing.start + 400]) {
        const during = stagingAt(compiled, time);
        expect(during.props.find((prop) => prop.id === "thrashing")?.depth).toBeGreaterThan(
          treesFoot,
        );
        for (const id of ["jordan", "goose"]) {
          const hidden = during.actors.find((actor) => actor.id === id);
          expect(hidden?.at.y).toBeLessThan(treesFoot);
          expect(hidden?.acting).toBe(false);
        }
      }
    },
  );

  it("has the goose gulp the bush down before it follows him", () => {
    const gulp = fromGoose.clips.find(({ step }) => step.do === "hide" && step.id === "berries")!;
    const firstWalk = fromGoose.clips.find(
      ({ step }) => step.do === "walk" && step.actor === "goose",
    )!;
    expect(gulp.start).toBeLessThan(firstWalk.start);
    expect(stagingAt(fromGoose, gulp.start).hidden.has("berries")).toBe(true);
  });

  it.each([fromGoose, fromBerries])("stills the trees before he bursts out", (compiled) => {
    const out = compiled.clips.find(
      ({ step }) =>
        step.do === "animate" && step.actor === "jordan" && step.animation === "startled",
    )!;
    const bursting = stagingAt(compiled, out.start);
    expect(bursting.props.some((prop) => prop.id === "thrashing" || prop.id === "squawk")).toBe(
      false,
    );
  });

  it.each([fromGoose, fromBerries])(
    "brings him out running with nothing in his arms",
    (compiled) => {
      const out = compiled.clips.find(
        ({ step }) =>
          step.do === "animate" && step.actor === "jordan" && step.animation === "startled",
      )!;
      const running = stagingAt(compiled, out.start + 700);
      const jordan = running.actors.find((actor) => actor.id === "jordan");
      expect(jordan?.at.y).toBeGreaterThan(treesFoot);
      expect(jordan?.look).toMatchObject({ frame: "startledA" });
      expect(running.props.filter((prop) => prop.id !== GUITAR_SET_ASIDE)).toEqual([]);
      const goose = running.actors.find((actor) => actor.id === "goose");
      expect(goose?.look).toMatchObject({ grid: expect.stringMatching(/^gooseFlee/) });
      expect(goose?.at.y).toBeLessThan(jordan?.at.y ?? 0);
    },
  );

  it.each([fromGoose, fromBerries])(
    "posts the goose at the bridge as the picture swaps",
    (compiled) => {
      const swapping = compiled.clips.find(({ step }) => step.do === "swap")!;
      expect(pose(compiled, "goose", swapping.start)?.at).toEqual(HOMES.gooseOnGuard);
      expect(pose(compiled, "goose", swapping.start + 100)?.look).toMatchObject({
        grid: expect.stringMatching(/^gooseHonk/),
      });
      expect(pose(compiled, "goose", compiled.duration)).toMatchObject({
        at: HOMES.gooseOnGuard,
        facing: "left",
      });
    },
  );

  it.each([fromGoose, fromBerries])("ends with him at home", (compiled) => {
    const home = castOf(compiled.after).find((member) => member.id === "jordan");
    expect(pose(compiled, "jordan", compiled.duration)).toMatchObject({
      at: home?.at,
      seated: home?.seated,
    });
  });
});
