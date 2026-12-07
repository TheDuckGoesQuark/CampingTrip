import { describe, expect, it } from "vitest";

import { apply, type Item, play, press } from "../../engine/rules";
import { CROWD_IDS, type Look } from "../cast";
import { HOMES, SEATS, SPOTS } from "../layout";
import { type Compiled, looseEnds, stagingAt } from "./evaluate";
import { GUITAR_SET_ASIDE } from "./guitarAside";
import { cinematicFor } from "./index";

/** The guitar's cinematic in the last turn of `order`. */
function guitarOf(order: Item[]): Compiled {
  const turnStart = play(order.slice(0, -1));
  let before = turnStart;
  for (const transition of press(turnStart, order[order.length - 1]).lastTurn) {
    const after = apply(before, transition);
    if (transition.item === "guitar") return cinematicFor(transition, { before, after, turnStart });
    before = after;
  }
  throw new Error("no guitar transition in that turn");
}

const frameOf = (look: Look | undefined) => (look && "frame" in look ? look.frame : look?.grid);
const swapOf = (compiled: Compiled) =>
  compiled.clips.find((clip) => clip.step.do === "swap")!.start;
const poseOf = (compiled: Compiled, id: string, time: number) =>
  stagingAt(compiled, time).actors.find((actor) => actor.id === id);

describe("the gathering", () => {
  const compiled = guitarOf([
    "tent",
    "axe",
    "matches",
    "shovel",
    "berries",
    "lights",
    "moka",
    "guitar",
  ]);
  const chord = swapOf(compiled);
  const at = (id: string, sinceTheChord: number) => poseOf(compiled, id, chord + sinceTheChord);
  const onStage = (sinceTheChord: number) =>
    stagingAt(compiled, chord + sinceTheChord).actors.filter((actor) =>
      CROWD_IDS.includes(actor.id),
    ).length;

  it("is long, and leaves nothing out of place", () => {
    expect(compiled.duration).toBeGreaterThan(30_000);
    expect(compiled.duration).toBeLessThan(40_000);
    expect(looseEnds(compiled)).toEqual([]);
  });

  it("lifts the guitar out of his pack, then is back on his log with it as he starts", () => {
    const lifting = compiled.clips.find(
      ({ step }) => step.do === "animate" && step.animation === "liftOut",
    )!;
    expect(stagingAt(compiled, lifting.end - 1).props).toMatchObject([
      { sprite: "backpackOpen" },
      { sprite: "guitar" },
    ]);
    const carrying = stagingAt(compiled, chord - 500);
    expect(carrying.props.map((prop) => prop.sprite)).toEqual(["guitar"]);
    expect(carrying.swapped).toBe(false);
    expect(stagingAt(compiled, chord).props).toEqual([]);
    expect(frameOf(at("jordan", 0)?.look)).toBe("guitarSeatedA");
  });

  it("starts quietly, with nobody there but the two of them, the cat and the goose", () => {
    expect(onStage(0)).toBe(0);
    expect(onStage(4500)).toBe(0);
    expect(frameOf(at("friend", 1000)?.look)).toBe("seated");
    expect(frameOf(at("cat", 4000)?.look)).toMatch(/^catAsleep/);
  });

  it("has the friend get up early and walk round to sit beside him, leaning in", () => {
    expect(at("friend", 1000)?.at).toEqual(SEATS.right[0]);
    expect(frameOf(at("friend", 3000)?.look)).toMatch(/^walk/);
    const sat = at("friend", 4500);
    expect(sat).toMatchObject({ at: SEATS.left[1], seated: true });
    expect(frameOf(sat?.look)).toBe("seated");
    expect(at("friend", 5000)).toMatchObject({ facing: "left", emote: "emoteHeart" });
    expect(at("friend", 7000)?.facing).toBe("right");
  });

  it("ends with two on each log, the friend beside the player", () => {
    const seated = stagingAt(compiled, compiled.duration).actors.filter((actor) => actor.seated);
    expect(seated.map(({ id, at: seat }) => [id, seat])).toEqual(
      expect.arrayContaining([
        ["jordan", SEATS.left[0]],
        ["friend", SEATS.left[1]],
        ["catFriend", SEATS.right[0]],
        ["crowd2", SEATS.right[1]],
      ]),
    );
    expect(seated).toHaveLength(4);
  });

  it("brings the crowd a few at a time, faster as it goes", () => {
    const counts = [6000, 10_000, 14_000, 17_000, 20_000].map(onStage);
    expect(counts[0]).toBeGreaterThan(0);
    expect(counts[0]).toBeLessThan(3);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(new Set(counts).size).toBe(counts.length);
    expect(counts[4]).toBe(CROWD_IDS.length);
    const starts = compiled.clips
      .filter((clip) => clip.step.do === "walk" && CROWD_IDS.includes(clip.step.actor))
      .map((clip) => clip.start);
    expect(new Set(starts).size).toBe(starts.length);
  });

  it("alarms the cat once people are coming, then sends it to its friend to be stroked", () => {
    expect(frameOf(at("cat", 7500)?.look)).toMatch(/^catAlarmed/);
    expect(onStage(7500)).toBeGreaterThan(1);
    expect(frameOf(at("cat", 10_000)?.look)).toBe("catSitting");
    expect(at("cat", 10_000)?.at).toEqual(HOMES.cat);
    expect(frameOf(at("catFriend", 14_000)?.look)).toBe("seated");
    expect(at("cat", 17_000)?.at).toEqual(HOMES.catStroked);
    expect(frameOf(at("cat", 17_000)?.look)).toMatch(/^catStroked/);
    expect(frameOf(at("catFriend", 17_000)?.look)).toMatch(/^strokeSeated/);
    expect(at("cat", 17_500)?.emote).toBe("emoteHeart");
  });

  it("gives the goose a dance", () => {
    expect(at("goose", 11_000)?.at).toEqual(HOMES.gooseByFire);
    expect(frameOf(at("goose", 23_000)?.look)).toMatch(/^gooseDance/);
  });

  it("hands over to the idle camp with everyone already at rest", () => {
    const { actors } = stagingAt(compiled, compiled.duration - 1);
    for (const actor of actors) expect(actor.look, actor.id).toBe(actor.member.rest);
  });
});

describe("the smaller endings", () => {
  it("claps and sips for him when the friend has a coffee", () => {
    const compiled = guitarOf(["tent", "axe", "matches", "shovel", "lights", "moka", "guitar"]);
    const chord = swapOf(compiled);
    expect(compiled.after.items.guitar).toBe("shared");
    expect(frameOf(poseOf(compiled, "friend", chord + 2500)?.look)).toMatch(/^clap/);
    expect(frameOf(poseOf(compiled, "friend", chord + 4500)?.look)).toBe("mugB");
    expect(frameOf(poseOf(compiled, "friend", compiled.duration)?.look)).toBe("seated");
    expect(compiled.duration).toBeLessThan(12_000);
  });

  it("gets a twitch of the ear from the cat and one honk from the goose", () => {
    const compiled = guitarOf(["tent", "axe", "shovel", "berries", "matches", "guitar"]);
    const chord = swapOf(compiled);
    expect(compiled.after.items.guitar).toBe("heard");
    expect(frameOf(poseOf(compiled, "cat", chord + 1800)?.look)).toBe("catSitEar");
    expect(frameOf(poseOf(compiled, "goose", chord + 2000)?.look)).toMatch(/^goose(Berries)?$/);
    expect(frameOf(poseOf(compiled, "goose", chord + 4000)?.look)).toMatch(/^gooseHonk/);
  });

  it("plays the sad song before the picture swaps, and stops to look round", () => {
    const compiled = guitarOf(["tent", "axe", "shovel", "berries", "guitar"]);
    const swapped = swapOf(compiled);
    expect(compiled.after.items.guitar).toBe("sad");
    const notes = compiled.clips.filter(
      (clip) => clip.step.do === "spawn" && clip.step.sprite === "noteSad",
    );
    expect(notes.length).toBeGreaterThan(1);
    for (const note of notes) expect(note.start).toBeLessThan(swapped);
    const facings = new Set(
      [3200, 2400, 1600, 800].map((ago) => poseOf(compiled, "jordan", swapped - ago)?.facing),
    );
    expect(facings).toEqual(new Set(["left", "right"]));
    expect(poseOf(compiled, "jordan", swapped - 600)?.emote).toMatch(/^emoteEllipsis/);
  });

  it("plays it on his feet by a fire lit the same turn, which has no log for him yet", () => {
    const compiled = guitarOf(["shovel", "matches", "berries", "lights", "guitar", "tent", "axe"]);
    expect(compiled.before.items.guitar).toBe("waiting");
    const swapped = swapOf(compiled);
    expect(frameOf(poseOf(compiled, "jordan", swapped - 3500)?.look)).toMatch(/^guitar[AB]$/);
    expect(stagingAt(compiled, 0).hidden.has("guitar")).toBe(false);
    expect(stagingAt(compiled, swapped - 3500).hidden.has("guitar")).toBe(true);
  });

  it("stands the guitar against the fire, where a spark sets it alight", () => {
    const compiled = guitarOf(["tent", "shovel", "berries", "guitar", "matches"]);
    expect(compiled.after.items.guitar).toBe("burnt");
    const caught = swapOf(compiled);
    const spark = compiled.clips.find(
      (clip) => clip.step.do === "arc" && clip.step.prop === "spark",
    )!;
    expect(spark.end).toBe(caught);
    const standing = stagingAt(compiled, caught - 1).props.find(
      (prop) => prop.id === GUITAR_SET_ASIDE,
    );
    expect(standing).toMatchObject({ sprite: "guitar", at: SPOTS.charredGuitar });
    expect(stagingAt(compiled, caught).props.map((prop) => prop.sprite)).not.toContain("guitar");
    expect(frameOf(poseOf(compiled, "jordan", 500)?.look)).toMatch(/^guitar[AB]$/);
    expect(frameOf(poseOf(compiled, "jordan", caught - 1)?.look)).toBe("standing");
    expect(poseOf(compiled, "jordan", caught - 1)?.at).toEqual(HOMES.jordan);
    expect(frameOf(poseOf(compiled, "jordan", caught + 100)?.look)).toBe("startledA");
    expect(poseOf(compiled, "jordan", caught + 1300)?.emote).toBe("emoteSweat");
    expect(looseEnds(compiled)).toEqual([]);
  });

  it("lays it in the grass where there is no tent to take it to", () => {
    const compiled = guitarOf(["axe", "guitar"]);
    expect(compiled.after.items.guitar).toBe("waiting");
    const laid = compiled.clips.find(({ step }) => step.do === "swap")!.start;
    expect(stagingAt(compiled, laid - 1).props).toMatchObject([
      { sprite: "guitar", at: SPOTS.guitar },
    ]);
    expect(looseEnds(compiled)).toEqual([]);
  });

  it("walks in with the pack when it is the first thing pressed", () => {
    const compiled = guitarOf(["guitar"]);
    expect(stagingAt(compiled, 0).actors[0].at.x).toBeLessThan(0);
    expect(looseEnds(compiled)).toEqual([]);
  });
});
