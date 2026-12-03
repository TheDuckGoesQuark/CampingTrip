import { describe, expect, it } from "vitest";

import { type Item, play } from "../../engine/rules";
import { HOMES, SCENE, SPOTS } from "../layout";
import { claimsOf, compile, looseEnds, stagingAt } from "./evaluate";
import {
  animate,
  arc,
  bob,
  carry,
  drop,
  emote,
  enter,
  exit,
  express,
  face,
  hide,
  hop,
  lean,
  PACES,
  par,
  raise,
  remove,
  seq,
  shake,
  show,
  spawn,
  stagger,
  type Step,
  swap,
  wait,
  walk,
} from "./steps";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];
const pitched = play(["tent"]);
const withAxe = play(["tent", "axe"]);

const run = (script: Step, before = pitched, after = withAxe) => compile(script, before, after);
const poseOf = (script: Step, time: number, id = "jordan") =>
  stagingAt(run(script), time).actors.find((actor) => actor.id === id);
const propOf = (script: Step, time: number, id: string) =>
  stagingAt(run(script), time).props.find((prop) => prop.id === id);

describe("how long a script takes", () => {
  it("adds up a sequence", () => {
    expect(run(seq(wait(300), wait(200), wait(100))).duration).toBe(600);
  });

  it("takes as long as the longest of steps in parallel", () => {
    expect(run(par(wait(300), wait(900), wait(100))).duration).toBe(900);
  });

  it("starts each staggered step a gap after the one before", () => {
    const compiled = run(stagger(100, wait(500), wait(500), wait(500)));
    expect(compiled.clips.map((clip) => clip.start)).toEqual([0, 100, 200]);
    expect(compiled.duration).toBe(700);
  });

  it("times a walk by its distance and its pace", () => {
    const to = { x: HOMES.jordan.x + 68, y: HOMES.jordan.y };
    expect(run(walk("jordan", to)).duration).toBe(Math.round((68 / PACES.walk) * 1000));
    expect(run(walk("jordan", to, { pace: "run" })).duration).toBeLessThan(1000);
    expect(run(walk("jordan", to, { ms: 1234 })).duration).toBe(1234);
  });

  it("orders the paces from a stroll up to a run", () => {
    expect(PACES.stroll).toBeLessThan(PACES.walk);
    expect(PACES.walk).toBeLessThan(PACES.hurry);
    expect(PACES.hurry).toBeLessThan(PACES.run);
  });

  it("gives the steps that only change something no length", () => {
    const instant = seq(face("jordan", "left"), swap(), hide("axe"), express("jordan", "glad"));
    expect(run(instant).duration).toBe(0);
  });

  it("nests sequences and parallels", () => {
    const script = seq(wait(100), par(seq(wait(200), wait(200)), wait(300)), wait(50));
    expect(run(script).duration).toBe(550);
  });
});

describe("walking", () => {
  const to = { x: HOMES.jordan.x + 68, y: HOMES.jordan.y };
  const script = walk("jordan", to, { ms: 2000 });

  it("starts from where the actor rests and ends at the place", () => {
    expect(poseOf(script, 0)?.at).toEqual(HOMES.jordan);
    expect(poseOf(script, 1000)?.at).toEqual({ x: HOMES.jordan.x + 34, y: HOMES.jordan.y });
    expect(poseOf(script, 2000)?.at).toEqual(to);
  });

  it("uses the walk frames while moving and stands once there", () => {
    expect(poseOf(script, 0)?.look).toMatchObject({ frame: "walkA" });
    expect(poseOf(script, 250)?.look).toMatchObject({ frame: "walkB" });
    expect(poseOf(script, 2000)?.look).toMatchObject({ frame: "standing" });
  });

  it("faces the way it is going", () => {
    const back = seq(script, walk("jordan", "was", { ms: 1000 }));
    expect(poseOf(back, 500)?.facing).toBe("right");
    expect(poseOf(back, 2500)?.facing).toBe("left");
  });

  it("stays facing the way it went once it has arrived", () => {
    const there = seq(walk("jordan", "byPile", { ms: 1000 }), wait(500));
    expect(poseOf(there, 1200)?.facing).toBe("left");
    const up = seq(there, walk("jordan", { x: 40, y: 100 }, { ms: 500 }), wait(200));
    expect(poseOf(up, 2100)?.facing).toBe("left");
  });

  it("starts the second leg where the first ended", () => {
    const legs = run(seq(walk("jordan", "forestPath"), walk("jordan", "forest")));
    expect(legs.clips[1].from).toEqual(SPOTS.forestPath);
    expect(legs.clips[1].to).toEqual(SPOTS.forest);
  });

  it("brings an actor who is not in the camp yet in from the nearer edge", () => {
    const arrival = compile(walk("jordan", "home"), play([]), pitched);
    expect(arrival.clips[0].from?.x).toBeLessThan(0);
    expect(arrival.clips[0].from?.y).toBe(HOMES.jordan.y);
    expect(stagingAt(arrival, 0).actors.map((actor) => actor.id)).toEqual(["jordan"]);
  });

  it("walks offstage to the nearer edge, and is gone after an exit", () => {
    const leaving = seq(walk("jordan", "offstage"), exit("jordan"));
    const compiled = run(leaving);
    expect(compiled.clips[0].to?.x).toBeLessThan(0);
    expect(stagingAt(compiled, compiled.duration).actors).toEqual([]);
  });

  it("walks to wherever another actor rests", () => {
    const camp = play(BEST.slice(0, 3));
    const compiled = compile(walk("jordan", { rest: "cat", dx: -12 }), camp, camp);
    expect(compiled.clips[0].to).toEqual({ x: HOMES.cat.x - 12, y: HOMES.cat.y });
  });
});

describe("facing", () => {
  it("turns to a side and stays turned", () => {
    const script = seq(face("jordan", "left"), wait(500));
    expect(poseOf(script, 0)?.facing).toBe("left");
    expect(poseOf(script, 400)?.facing).toBe("left");
  });

  it("turns towards a place", () => {
    const script = seq(walk("jordan", "forestPath"), face("jordan", "pile"), wait(100));
    const compiled = run(script);
    expect(stagingAt(compiled, compiled.duration - 1).actors[0].facing).toBe("left");
  });

  it("turns the way the camp has it on walking home, unless told otherwise after", () => {
    const out = seq(walk("jordan", "byPile"), walk("jordan", "home"));
    expect(poseOf(out, 60_000)?.facing).toBe("right");
    const friend = play(BEST.slice(0, 6));
    const seated = compile(seq(walk("friend", "fire"), walk("friend", "home")), friend, friend);
    const pose = stagingAt(seated, seated.duration).actors.find((actor) => actor.id === "friend");
    expect(pose).toMatchObject({ facing: "left", seated: true });
    expect(poseOf(seq(out, face("jordan", "left"), wait(50)), 60_000)?.facing).toBe("left");
  });
});

describe("what an actor does on the spot", () => {
  it("plays an animation's frames for as long as it lasts, looped", () => {
    const script = animate("jordan", "walk", 800, { frameMs: 200 });
    const frames = [0, 200, 400, 600].map((time) => poseOf(script, time)?.look);
    expect(frames).toMatchObject([
      { frame: "walkA" },
      { frame: "walkB" },
      { frame: "walkA" },
      { frame: "walkB" },
    ]);
    expect(poseOf(script, 800)?.look).toMatchObject({ frame: "standing" });
  });

  it("plays a person's action frames by the action's name", () => {
    const script = animate("jordan", "axe", 400, { frameMs: 200 });
    expect(poseOf(script, 0)?.look).toMatchObject({ frame: "axeA" });
    expect(poseOf(script, 200)?.look).toMatchObject({ frame: "axeB" });
  });

  it("holds the last frame of an animation played once", () => {
    const script = animate("jordan", "walk", 800, { frameMs: 200, loop: false });
    expect(poseOf(script, 700)?.look).toMatchObject({ frame: "walkB" });
  });

  it("keeps the resting look for an animation the art does not have yet", () => {
    expect(poseOf(animate("jordan", "juggle", 500), 100)?.look).toMatchObject({
      frame: "standing",
    });
  });

  it("wears an expression until it is changed", () => {
    const script = seq(express("jordan", "glad"), wait(500), express("jordan", null), wait(100));
    expect(poseOf(script, 300)?.expression).toBe("glad");
    expect(poseOf(script, 550)?.expression).toBeNull();
  });

  it("shows an emote only for its time", () => {
    const script = seq(emote("jordan", "emoteHeart", 600), wait(400));
    expect(poseOf(script, 300)?.emote).toBe("emoteHeart");
    expect(poseOf(script, 700)?.emote).toBeNull();
  });

  it("hops up and lands where it started", () => {
    const script = hop("jordan", 400, 6);
    expect(poseOf(script, 0)?.nudge).toEqual({ x: 0, y: 0 });
    expect(poseOf(script, 200)?.nudge).toEqual({ x: 0, y: -6 });
    expect(poseOf(script, 400)?.nudge).toEqual({ x: 0, y: 0 });
    expect(poseOf(script, 200)?.at).toEqual(HOMES.jordan);
  });

  it("shakes from side to side, leans out and back, and bobs", () => {
    const sides = [0, 80, 150].map((time) => poseOf(shake("jordan", 400, 1), time)?.nudge.x);
    expect(sides).toEqual([-1, 1, -1]);
    expect(poseOf(lean("jordan", 400, 2), 200)?.nudge.x).toBe(2);
    expect(poseOf(bob("jordan", 800, 1), 300)?.nudge.y).toBe(1);
  });

  it("adds up nudges played together", () => {
    const script = par(hop("jordan", 400, 6), lean("jordan", 400, 2));
    expect(poseOf(script, 200)?.nudge).toEqual({ x: 2, y: -6 });
  });
});

describe("props", () => {
  it("spawns a prop at a place and removes it", () => {
    const script = seq(
      spawn("spark", "matchFlareA", "fire", { lit: true }),
      wait(300),
      remove("spark"),
    );
    expect(propOf(script, 100, "spark")).toMatchObject({ at: SPOTS.fire, lit: true, lift: 0 });
    expect(propOf(script, 300, "spark")).toBeUndefined();
  });

  it("carries a prop in the actor's hands, ahead of it whichever way it faces", () => {
    const script = seq(
      carry("jordan", "newLog", "log"),
      walk("jordan", "forestPath", { ms: 1000 }),
      walk("jordan", "was", { ms: 1000 }),
    );
    const out = propOf(script, 500, "newLog");
    const walker = poseOf(script, 500);
    expect(out?.at.x).toBeGreaterThan(walker?.at.x ?? 0);
    expect(out?.lift).toBeGreaterThan(8);
    expect(out?.depth).toBeGreaterThan(walker?.at.y ?? 0);

    const back = propOf(script, 1500, "newLog");
    expect(back?.at.x).toBeLessThan(poseOf(script, 1500)?.at.x ?? 0);
    expect(back?.flipped).toBe(true);
  });

  it("leaves a prop the carry frames already draw to those frames", () => {
    const script = seq(
      carry("jordan", "newLog", "log", { inFrame: true }),
      walk("jordan", "forestPath", { ms: 1000 }),
      drop("newLog"),
      wait(100),
    );
    expect(propOf(script, 500, "newLog")).toBeUndefined();
    expect(poseOf(script, 0)?.look).toMatchObject({ frame: "carryLogA" });
    expect(poseOf(script, 250)?.look).toMatchObject({ frame: "carryLogB" });
    expect(propOf(script, 1050, "newLog")?.at).toEqual(SPOTS.forestPath);
  });

  it("keeps a prop its frames draw in sight while the actor stands still with it", () => {
    const script = seq(
      carry("jordan", "newLog", "log", { inFrame: true }),
      walk("jordan", "forestPath", { ms: 1000 }),
      wait(600),
      remove("newLog"),
      wait(200),
    );
    expect(poseOf(script, 1300)).toMatchObject({ look: { frame: "carryLogA" }, acting: false });
    expect(propOf(script, 1300, "newLog")).toBeUndefined();
    expect(poseOf(script, 1700)?.look).toMatchObject({ frame: "standing" });
  });

  it("draws the prop in the hands of an actor with no carry frames, whatever it was told", () => {
    const camp = play(BEST.slice(0, 3));
    const script = seq(carry("cat", "fish", "fishGround", { inFrame: true }), wait(300));
    const held = stagingAt(compile(script, camp, camp), 100).props;
    expect(held.map((prop) => prop.id)).toEqual(["fish"]);
  });

  it("walks and stands with the frames a carry names", () => {
    const script = seq(
      carry("jordan", "tool", "axe", { inFrame: true, frames: "dig" }),
      walk("jordan", "forestPath", { ms: 1000 }),
      wait(400),
    );
    expect(poseOf(script, 0)?.look).toMatchObject({ frame: "digA" });
    expect(poseOf(script, 250)?.look).toMatchObject({ frame: "digB" });
    expect(poseOf(script, 1200)).toMatchObject({ look: { frame: "digA" }, acting: false });
    expect(propOf(script, 500, "tool")).toBeUndefined();
  });

  it("uses the frames of the prop that came first when an actor holds two", () => {
    const script = seq(
      carry("jordan", "tool", "axe", { inFrame: true, frames: "dig" }),
      carry("jordan", "newLog", "log", { inFrame: true }),
      walk("jordan", "forestPath", { ms: 1000 }),
      wait(400),
    );
    expect(poseOf(script, 500)?.look).toMatchObject({ frame: expect.stringMatching(/^dig/) });
    expect(poseOf(script, 1200)?.look).toMatchObject({ frame: "digA" });
  });

  it("walks as usual with the prop in the hands when the named frames are not drawn yet", () => {
    const script = seq(
      carry("jordan", "plank", "log", { inFrame: true, frames: "noSuchFrames" }),
      walk("jordan", "forestPath", { ms: 1000 }),
      wait(400),
    );
    expect(poseOf(script, 0)?.look).toMatchObject({ frame: "walkA" });
    expect(poseOf(script, 1200)?.look).toMatchObject({ frame: "standing" });
    expect(propOf(script, 500, "plank")?.lift).toBeGreaterThan(8);
    expect(propOf(script, 1200, "plank")?.lift).toBeGreaterThan(8);
  });

  it("shakes a prop from side to side where it stands", () => {
    const script = seq(spawn("word", "emoteExclaim", "fire"), shake("word", 400, 2), wait(100));
    const xs = [0, 80, 150, 450].map((time) => propOf(script, time, "word")?.at.x);
    expect(xs).toEqual([SPOTS.fire.x - 2, SPOTS.fire.x + 2, SPOTS.fire.x - 2, SPOTS.fire.x]);
    expect(propOf(script, 80, "word")?.at.y).toBe(SPOTS.fire.y);
  });

  it("hops, leans and bobs a prop as it would an actor", () => {
    const at = (step: Step, time: number) =>
      propOf(seq(spawn("word", "emoteExclaim", "fire"), step), time, "word");
    expect(at(hop("word", 400, 6), 200)).toMatchObject({ at: SPOTS.fire, lift: 6 });
    expect(at(lean("word", 400, 3), 200)?.at.x).toBe(SPOTS.fire.x + 3);
    expect(at(bob("word", 600, 1), 300)?.lift).toBe(-1);
  });

  it("keeps a nudge on a prop that is spawned again while it shakes", () => {
    const script = par(
      shake("word", 400, 2),
      seq(spawn("word", "emoteExclaim", "fire"), wait(200), spawn("word", "emoteHeart", "fire")),
    );
    expect(propOf(script, 300, "word")).toMatchObject({
      sprite: "emoteHeart",
      at: { x: SPOTS.fire.x - 2 },
    });
  });

  it("claims nobody for a nudge given to a prop", () => {
    const claims = claimsOf(run(seq(spawn("word", "emoteExclaim", "fire"), shake("word", 400))));
    expect([...claims.movers, ...claims.reactors]).toEqual([]);
  });

  it("drops a carried prop at the actor's feet, or at a place", () => {
    const held = seq(carry("jordan", "newLog", "log"), walk("jordan", "byPile"));
    const atFeet = seq(held, drop("newLog"), wait(100));
    const compiled = run(atFeet);
    expect(stagingAt(compiled, compiled.duration).props[0]).toMatchObject({
      at: SPOTS.byPile,
      lift: 0,
    });
    const placed = run(seq(held, drop("newLog", "pile"), wait(100)));
    expect(stagingAt(placed, placed.duration).props[0].at).toEqual(SPOTS.pile);
  });

  it("throws a prop along an arc that peaks half-way", () => {
    const to = { x: SPOTS.fire.x + 40, y: SPOTS.fire.y };
    const script = seq(spawn("fish", "fish", "fire"), arc("fish", to, { ms: 400, height: 10 }));
    expect(propOf(script, 0, "fish")).toMatchObject({ at: SPOTS.fire, lift: 0 });
    expect(propOf(script, 200, "fish")).toMatchObject({
      at: { x: SPOTS.fire.x + 20, y: SPOTS.fire.y },
      lift: 10,
    });
    expect(propOf(script, 400, "fish")).toMatchObject({ at: to, lift: 0 });
  });

  it("lets go of a carried prop when it is thrown", () => {
    const script = seq(
      carry("jordan", "newLog", "log"),
      arc("newLog", "pile", { ms: 400 }),
      walk("jordan", "forestPath"),
    );
    expect(propOf(script, 2000, "newLog")?.at).toEqual(SPOTS.pile);
  });
});

describe("the picture of the camp", () => {
  const script = seq(wait(400), swap(), wait(600));

  it("changes at the swap and not before", () => {
    const compiled = run(script);
    expect(stagingAt(compiled, 399).swapped).toBe(false);
    expect(stagingAt(compiled, 400).swapped).toBe(true);
  });

  it("blinks what the swap added only when asked to", () => {
    const blinking = run(seq(swap({ blink: true }), wait(1000)));
    const flags = [0, 100, 200, 300, 900].map((time) => stagingAt(blinking, time).blinkedOut);
    expect(flags).toEqual([false, true, false, true, false]);
    expect(stagingAt(run(script), 500).blinkedOut).toBe(false);
  });

  it("hides scenery, shows it early and raises it from the ground", () => {
    const compiled = run(seq(hide("tent"), show("axe"), raise("pile0a", 1000), show("tent")));
    const half = stagingAt(compiled, 500);
    expect([...half.hidden]).toEqual(["tent"]);
    expect([...half.shown]).toEqual(["axe", "pile0a"]);
    expect(half.raised.get("pile0a")).toBe(0.5);
    const done = stagingAt(compiled, 1000);
    expect(done.hidden.size).toBe(0);
    expect(done.raised.get("pile0a")).toBe(1);
  });

  it("puts an entering actor on stage where it is told to", () => {
    const compiled = compile(seq(enter("friend", "fire"), wait(100)), pitched, pitched);
    expect(stagingAt(compiled, 50).actors.map((actor) => actor.id)).toEqual(["jordan"]);
    const arriving = compile(seq(enter("jordan", "fire"), wait(100)), play([]), pitched);
    expect(stagingAt(arriving, 50).actors[0].at).toEqual(SPOTS.fire);
  });

  it("leaves whoever the script never mentions resting where the shown camp has them", () => {
    const before = play(["tent", "axe", "berries", "moka", "lights"]);
    const after = play([...before.placed, "matches"]);
    const compiled = compile(seq(wait(200), swap(), wait(200)), before, after);
    expect(stagingAt(compiled, 100).actors.map((actor) => actor.id)).toEqual(["jordan"]);
    expect(stagingAt(compiled, 300).actors.map((actor) => actor.id)).toEqual(["jordan", "cat"]);
    expect(stagingAt(compiled, 300).actors[0].seated).toBe(true);
  });

  it("is the same staging for the same time, whenever it is asked", () => {
    const compiled = run(seq(walk("jordan", "forest"), swap(), walk("jordan", "home")));
    expect(stagingAt(compiled, 1234)).toEqual(stagingAt(compiled, 1234));
  });
});

describe("claimsOf", () => {
  it("claims whoever a script walks, brings on, takes off or hands a prop", () => {
    const camp = play(BEST.slice(0, 6));
    const script = seq(walk("jordan", "fire"), carry("friend", "coil", "fairyLightsCoil"));
    expect([...claimsOf(compile(script, camp, camp)).movers].sort()).toEqual(["friend", "jordan"]);
  });

  it("leaves an actor who only reacts on the spot unclaimed", () => {
    const camp = play(BEST.slice(0, 6));
    const script = seq(
      emote("jordan", "emoteHeart", 300),
      hop("friend"),
      animate("cat", "stretch", 300),
      face("jordan", "left"),
    );
    const claims = claimsOf(compile(script, camp, camp));
    expect([...claims.movers]).toEqual([]);
    expect([...claims.reactors].sort()).toEqual(["cat", "friend", "jordan"]);
  });

  it("claims whoever the transition leaves resting somewhere new, scripted or not", () => {
    const before = play(["tent", "axe", "berries", "moka", "lights"]);
    const lit = play([...before.placed, "matches"]);
    const claims = claimsOf(compile(seq(swap(), wait(100)), before, lit));
    expect([...claims.movers].sort()).toEqual(["cat", "jordan"]);
  });

  it("claims the scenery a script hides, shows or raises", () => {
    const claims = claimsOf(run(seq(hide("axe"), show("tent"), raise("pile0a", 100), swap())));
    expect([...claims.scenery].sort()).toEqual(["axe", "pile0a", "tent"]);
  });
});

describe("looseEnds", () => {
  it("passes a script that swaps and brings everyone home", () => {
    expect(looseEnds(run(seq(walk("jordan", "forest"), swap(), walk("jordan", "home"))))).toEqual(
      [],
    );
  });

  it("names an actor left away from home, a prop left behind and a missing swap", () => {
    const script = seq(walk("jordan", "forest"), spawn("newLog", "log", "pile"));
    expect(looseEnds(run(script))).toEqual([
      "jordan ends away from where it rests",
      "newLog is never removed",
      "the picture never swaps",
    ]);
  });

  it("keeps every place inside or just off the scene", () => {
    const compiled = run(seq(walk("jordan", "offstage"), walk("jordan", "home")));
    for (const clip of compiled.clips) {
      expect(clip.to?.x).toBeGreaterThanOrEqual(-SCENE.width / 4);
      expect(clip.to?.x).toBeLessThanOrEqual(SCENE.width * 1.25);
    }
  });
});
