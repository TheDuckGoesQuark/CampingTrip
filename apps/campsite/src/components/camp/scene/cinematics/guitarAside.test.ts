import { describe, expect, it } from "vitest";

import {
  apply,
  type Camp,
  emptyCamp,
  type Item,
  ITEMS,
  play,
  press,
  type Transition,
} from "../../engine/rules";
import { castOf, holdsGuitar, type Look } from "../cast";
import { GUITAR_ASIDE, HOMES, SEATS, SPOTS } from "../layout";
import { sceneOf } from "../scene";
import { type Compiled, looseEnds, moversOf, stagingAt } from "./evaluate";
import { GUITAR_SET_ASIDE } from "./guitarAside";
import { cinematicFor } from "./index";

interface Played {
  readonly transition: Transition;
  readonly compiled: Compiled;
}

const playerOf = (camp: Camp) => castOf(camp).find((member) => member.id === "jordan");
const holds = (camp: Camp) => holdsGuitar(playerOf(camp)?.rest ?? { grid: "none" });

/** Every cinematic a game can play that starts with the guitar in his hands, once each. */
function withTheGuitar(): Played[] {
  const seen = new Map<string, Played>();
  const visit = (camp: Camp) => {
    for (const item of ITEMS) {
      if (camp.placed.includes(item)) continue;
      const next = press(camp, item);
      let before = camp;
      for (const transition of next.lastTurn) {
        const after = apply(before, transition);
        const key = JSON.stringify([before.items, transition.to]);
        if (holds(before) && !seen.has(key)) {
          const compiled = cinematicFor(transition, { before, after, turnStart: camp });
          seen.set(key, { transition, compiled });
        }
        before = after;
      }
      visit(next);
    }
  };
  visit(emptyCamp);
  return [...seen.values()];
}

const all = withTheGuitar();
const others = all.filter(({ transition }) => transition.item !== "guitar");
const leaving = others.filter(({ compiled }) => moversOf(compiled).has("jordan"));
const staying = others.filter(({ compiled }) => !moversOf(compiled).has("jordan"));

const frameOf = (look: Look | undefined) => (look && "frame" in look ? look.frame : look?.grid);
const jordanAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).actors.find((pose) => pose.id === "jordan");
const guitarAt = (compiled: Compiled, time: number) =>
  stagingAt(compiled, time).props.find((prop) => prop.id === GUITAR_SET_ASIDE);
const every = (ms: number, until: number) =>
  Array.from({ length: Math.ceil(until / ms) }, (_, tick) => tick * ms);
const named = (order: Item[], item: Item) => {
  const turnStart = play(order.slice(0, -1));
  let before = turnStart;
  for (const transition of play(order).lastTurn) {
    const after = apply(before, transition);
    if (transition.item === item) return cinematicFor(transition, { before, after, turnStart });
    before = after;
  }
  throw new Error(`${item} does not change on the last press of ${order.join()}`);
};

describe("the guitar when something else takes him from it", () => {
  it("covers written cinematics and defaults, and some that leave him where he is", () => {
    expect(leaving.length).toBeGreaterThan(20);
    expect(staying.length).toBeGreaterThan(5);
  });

  it("is stood down before he takes a step, in every cinematic that moves him", () => {
    for (const { transition, compiled } of leaving) {
      const label = `${transition.item} ${transition.to}`;
      const [first] = compiled.clips.filter(
        ({ step }) => (step.do === "walk" || step.do === "carry") && step.actor === "jordan",
      );
      expect(guitarAt(compiled, first.start), label).toMatchObject({ sprite: "guitar", lift: 0 });
      expect(jordanAt(compiled, first.start - 1)?.at, label).toEqual(playerOf(compiled.before)?.at);
    }
  });

  // Stages every cinematic that moves him every 700 ms: about 2 s here, over 5 s on CI's runner.
  it("is never in his hands and on the ground at once", { timeout: 20_000 }, () => {
    for (const { transition, compiled } of leaving) {
      for (const time of every(700, compiled.duration)) {
        if (!guitarAt(compiled, time)) continue;
        const look = frameOf(jordanAt(compiled, time)?.look) ?? "out of sight";
        expect(look, `${transition.item} ${transition.to} at ${time}`).not.toMatch(/^guitar/);
      }
    }
  });

  it("stops the notes rising while it is on the ground", () => {
    const axe = named(["tent", "guitar", "axe"], "axe");
    const notes = (time: number) =>
      sceneOf(axe.before, time, { cinematic: axe, time }).ops.filter((op) =>
        op.id.startsWith("note"),
      );
    const idle = (camp: Camp) => sceneOf(camp, 0).ops.some((op) => op.id.startsWith("note"));
    expect(idle(axe.before)).toBe(true);
    for (const time of every(500, axe.duration).slice(0, -2)) expect(notes(time)).toEqual([]);
    expect(idle(axe.after)).toBe(true);
  });

  it("is taken up again at the end, with nothing left on the ground", () => {
    for (const { transition, compiled } of leaving) {
      const label = `${transition.item} ${transition.to}`;
      expect(looseEnds(compiled), label).toEqual([]);
      const resting = jordanAt(compiled, compiled.duration);
      expect(frameOf(resting?.look), label).toMatch(/^guitar/);
      expect(guitarAt(compiled, compiled.duration), label).toBeUndefined();
    }
  });

  it("stays in his hands through a cinematic that only has him react", () => {
    for (const { compiled } of staying) {
      expect(
        compiled.clips.some(({ step }) => "prop" in step && step.prop === GUITAR_SET_ASIDE),
      ).toBe(false);
    }
  });

  it("is left to the guitar's own cinematics", () => {
    const own = all.filter(({ transition }) => transition.item === "guitar");
    expect([...new Set(own.map(({ transition }) => transition.to))]).toEqual(["burnt"]);
    for (const { compiled } of own) {
      expect(compiled.clips[0].step).not.toMatchObject({ do: "aside" });
    }
  });
});

describe("where he stands it", () => {
  it("is at the fire's edge when he stands, the spot the charred one lies on", () => {
    const axe = named(["tent", "guitar", "axe"], "axe");
    expect(playerOf(axe.before)).toMatchObject({ at: HOMES.jordan, seated: false });
    expect(guitarAt(axe, 2000)?.at).toEqual(SPOTS.charredGuitar);
    expect(SPOTS.charredGuitar.x).toBeLessThan(SPOTS.fire.x);
    expect(SPOTS.fire.x - SPOTS.charredGuitar.x).toBeLessThan(16);
  });

  it("is by the end of his log when he sits", () => {
    const order: Item[] = ["tent", "axe", "matches", "berries", "guitar", "lights", "shovel"];
    const axe = named(order, "axe");
    expect(playerOf(axe.before)).toMatchObject({ at: SEATS.left[0], seated: true });
    const { dx, dy } = GUITAR_ASIDE.seated;
    expect(guitarAt(axe, 2000)?.at).toEqual({ x: SEATS.left[0].x + dx, y: SEATS.left[0].y + dy });
  });

  it("goes back to where he left it when the cinematic moves his seat", () => {
    const order: Item[] = ["tent", "axe", "matches", "guitar", "berries"];
    const bigLog = named(order, "axe");
    expect(bigLog.after.items.axe).toBe("log4");
    expect(playerOf(bigLog.before)?.at).toEqual(HOMES.jordan);
    const taking = bigLog.clips.find(
      ({ step }) => step.do === "remove" && step.prop === GUITAR_SET_ASIDE,
    )!;
    expect(jordanAt(bigLog, taking.start)?.at).toEqual(HOMES.jordan);
    expect(jordanAt(bigLog, bigLog.duration)).toMatchObject({ at: SEATS.left[0], seated: true });
  });
});

describe("lighting the fire with the guitar", () => {
  const lit = named(["tent", "guitar", "matches"], "matches");
  const caught = lit.clips.find(({ step }) => step.do === "swap")!.start;

  it("has the guitar he stood down lying where the fire takes, and back out after", () => {
    expect(guitarAt(lit, caught)?.at.x).toBeGreaterThan(SPOTS.charredGuitar.x + 8);
    expect(guitarAt(lit, caught + 1500)?.at).toEqual(SPOTS.charredGuitar);
    expect(stagingAt(lit, caught).props.filter((prop) => prop.sprite === "guitar")).toHaveLength(1);
  });
});
