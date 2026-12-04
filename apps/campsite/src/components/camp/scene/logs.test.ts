import { describe, expect, it } from "vitest";

import {
  apply,
  type Camp,
  emptyCamp,
  guards,
  type Item,
  ITEMS,
  logsOf,
  play,
  press,
} from "../engine/rules";
import { castOf } from "./cast";
import { HOMES, SEATS } from "./layout";
import { bigLogsOf, smallLogsOf } from "./logs";
import { sceneOf } from "./scene";

/** Whether the friend could fetch her log from the forest in this camp. */
const canFetch = (camp: Camp) =>
  guards.friendHere.test(camp) &&
  guards.fireBurning.test(camp) &&
  guards.forestReachable.test(camp);

const describeCamp = (camp: Camp, fetched: boolean) =>
  [
    logsOf(camp) >= 4 ? "big" : "small",
    camp.items.shovel,
    guards.fireBurning.test(camp) ? "fire" : "cold",
    guards.friendHere.test(camp) ? (fetched ? "friend fetched" : "friend stranded") : "alone",
  ].join(" ");

/**
 * One camp for each mix of logs, shovel, fire and friend a game can show, mid-turn camps included,
 * and for the friend whether any camp on the way let her fetch her log.
 */
function reachable(): Map<string, Camp> {
  const seen = new Map<string, Camp>();
  const note = (camp: Camp, fetched: boolean) => {
    const key = describeCamp(camp, fetched);
    if (!seen.has(key)) seen.set(key, camp);
  };
  const visit = (camp: Camp, fetched: boolean) => {
    for (const item of ITEMS) {
      if (camp.placed.includes(item)) continue;
      const next = press(camp, item);
      let got = fetched;
      next.lastTurn.reduce((before, transition) => {
        const after = apply(before, transition);
        got ||= canFetch(after);
        note(after, got);
        return after;
      }, camp);
      visit(next, got);
    }
  };
  note(emptyCamp, false);
  visit(emptyCamp, false);
  return seen;
}

const camps = reachable();
const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];

const STRANDED = ["strandedStream", "strandedWide"];
const SPARE_SHOVELS = ["unplaced", "bowl", "pond", ...STRANDED];
// She comes only to a burning fire, so a cold camp with her is one the rain has put out.
const RAINED_ON = ["pond", ...STRANDED];

/** What the picture has of `bridge`, `bigLog`, `seat0` and `seat1`, for each camp a game can show. */
const TABLE: Record<string, string> = {
  "small waiting cold alone": "",
  "small waiting fire alone": "",
  ...Object.fromEntries(
    SPARE_SHOVELS.flatMap((shovel) => [
      [`small ${shovel} cold alone`, ""],
      [`small ${shovel} fire alone`, ""],
    ]),
  ),
  "small unplaced fire friend fetched": "seat1",
  "small bowl fire friend fetched": "seat1",
  ...Object.fromEntries(
    ["bowl", ...RAINED_ON].map((shovel) => [`small ${shovel} cold friend fetched`, ""]),
  ),
  "small strandedWide fire friend stranded": "",
  ...Object.fromEntries(
    SPARE_SHOVELS.flatMap((shovel) => [
      [`big ${shovel} cold alone`, "bigLog"],
      [`big ${shovel} fire alone`, "seat0"],
    ]),
  ),
  "big unplaced fire friend fetched": "seat0 seat1",
  "big bowl fire friend fetched": "seat0 seat1",
  "big pond fire friend fetched": "seat0 seat1",
  ...Object.fromEntries(RAINED_ON.map((shovel) => [`big ${shovel} cold friend fetched`, "bigLog"])),
  "big strandedWide fire friend stranded": "seat0",
  "big stream cold alone": "bridge",
  "big stream fire alone": "bridge",
  "big stream fire friend fetched": "bridge seat1",
  "big wide cold alone": "bridge bigLog",
  "big wide fire alone": "bridge seat0",
  "big wide fire friend fetched": "bridge seat0 seat1",
};

const BIG_LOG_IDS = ["bridge", "bigLog", "seat0", "seat1"];

function derived(camp: Camp): string {
  const { bridge, byPile, leftSeat, rightSeat } = bigLogsOf(camp);
  const there: Record<string, boolean> = {
    bridge,
    bigLog: byPile,
    seat0: leftSeat,
    seat1: rightSeat,
  };
  return BIG_LOG_IDS.filter((id) => there[id]).join(" ");
}

function drawn(camp: Camp): string {
  const ids = new Set(sceneOf(camp, 0).ops.map((op) => op.id));
  return BIG_LOG_IDS.filter((id) => ids.has(id)).join(" ");
}

describe("the big logs", () => {
  it("has a row in the table for every camp a game can show, and no row for one it cannot", () => {
    expect([...camps.keys()].sort()).toEqual(Object.keys(TABLE).sort());
  });

  it.each([...camps])("puts %s where the table has them", (key, camp) => {
    expect(derived(camp)).toBe(TABLE[key]);
  });

  it.each([...camps])("draws %s as the table has them", (key, camp) => {
    expect(drawn(camp)).toBe(TABLE[key]);
  });

  it("counts none fetched before the fourth log, one after, and two once the river is wide", () => {
    const fetched = (order: Item[]) => bigLogsOf(play(order)).fetched;
    expect(fetched(["tent", "axe", "berries", "moka"])).toBe(0);
    expect(fetched(["tent", "axe", "berries", "moka", "lights"])).toBe(1);
    expect(fetched(BEST.slice(0, 6))).toBe(1);
    expect(fetched(BEST.slice(0, 7))).toBe(2);
  });

  it("never has the spare in two places, or more logs out than he fetched", () => {
    for (const camp of camps.values()) {
      const { fetched, bridge, byPile, leftSeat } = bigLogsOf(camp);
      expect(byPile && leftSeat).toBe(false);
      expect(Number(bridge) + Number(byPile) + Number(leftSeat)).toBe(fetched);
    }
  });
});

describe("the friend's log", () => {
  const seat = (order: Item[]) => bigLogsOf(play(order)).rightSeat;
  const CUT_OFF_AFTER_SHE_COMES: Item[] = ["matches", "tent", "axe", "shovel", "lights", "berries"];
  const STRANDED_BEFORE_SHE_COMES: Item[] = [
    "tent",
    "axe",
    "shovel",
    "berries",
    "matches",
    "moka",
    "lights",
  ];

  it("comes with her when the forest is in reach as she arrives", () => {
    expect(seat(BEST.slice(0, 6))).toBe(true);
  });

  it("is never by a burning fire once the river cuts her off, since the rain puts it out first", () => {
    const arrived = play(CUT_OFF_AFTER_SHE_COMES.slice(0, 5));
    expect(arrived.lastTurn).toContainEqual({ item: "lights", from: "unplaced", to: "held" });
    expect(arrived.lastTurn).toContainEqual({ item: "matches", from: "night", to: "drowned" });
    const stranded = play(CUT_OFF_AFTER_SHE_COMES);
    expect(guards.friendHere.test(stranded)).toBe(true);
    expect(guards.forestReachable.test(stranded)).toBe(false);
    expect(seat(CUT_OFF_AFTER_SHE_COMES)).toBe(false);
    const burningAndCutOff = [...camps.keys()].filter(
      (key) => key.includes("stranded") && key.includes("fire friend fetched"),
    );
    expect(burningAndCutOff).toEqual([]);
  });

  it("never comes when she arrives with the forest already cut off", () => {
    const camp = play(STRANDED_BEFORE_SHE_COMES);
    expect(camp.items.matches).toBe("large");
    expect(guards.friendHere.test(camp)).toBe(true);
    expect(guards.forestReachable.test(camp)).toBe(false);
    expect(seat(STRANDED_BEFORE_SHE_COMES)).toBe(false);
    expect(castOf(camp).find((one) => one.id === "friend")).toMatchObject({
      at: HOMES.friend,
      seated: false,
    });
  });

  it("comes only to a burning fire, so a camp with her and no fire is one the rain put out", () => {
    for (const camp of camps.values()) {
      if (guards.friendHere.test(camp) && !guards.fireBurning.test(camp)) {
        expect(camp.items.matches).toBe("drowned");
      }
    }
  });
});

describe("who sits on them", () => {
  const member = (camp: Camp, id: string) => castOf(camp).find((one) => one.id === id);

  it.each([...camps])("seats the player in %s only when his log is there", (_key, camp) => {
    const player = member(camp, "jordan");
    if (!player) return;
    const { leftSeat } = bigLogsOf(camp);
    expect(player.seated).toBe(leftSeat);
    expect(player.at).toEqual(leftSeat ? SEATS.left[0] : HOMES.jordan);
  });

  it.each([...camps])("seats the friend in %s only when her log is there", (_key, camp) => {
    const friend = member(camp, "friend");
    if (!friend || guards.crowdHere.test(camp)) return;
    expect(friend.seated).toBe(bigLogsOf(camp).rightSeat);
  });

  it("has both logs out whenever the crowd is here to sit on them", () => {
    const gathered = play(BEST);
    expect(guards.crowdHere.test(gathered)).toBe(true);
    expect(bigLogsOf(gathered)).toMatchObject({ leftSeat: true, rightSeat: true });
    const short: string[] = [];
    const visit = (camp: Camp): void => {
      const { leftSeat, rightSeat } = bigLogsOf(camp);
      if (guards.crowdHere.test(camp) && !(leftSeat && rightSeat)) short.push(camp.placed.join());
      for (const item of ITEMS) if (!camp.placed.includes(item)) visit(press(camp, item));
    };
    visit(emptyCamp);
    expect(short).toEqual([]);
  });
});

describe("the small logs", () => {
  it("are every log the axe has brought but its fourth", () => {
    const logs = (order: Item[]) => smallLogsOf(play(order));
    expect(logs(["tent"])).toBe(0);
    expect(logs(["tent", "axe", "berries", "moka"])).toBe(3);
    expect(logs(["tent", "axe", "berries", "moka", "lights"])).toBe(3);
    expect(logs(["tent", "axe", "berries", "moka", "lights", "guitar"])).toBe(4);
  });

  it("never go back down from one camp of a game to the next", () => {
    const shrank: string[] = [];
    const visit = (camp: Camp): void => {
      for (const item of ITEMS) {
        if (camp.placed.includes(item)) continue;
        const next = press(camp, item);
        next.lastTurn.reduce((before, transition) => {
          const after = apply(before, transition);
          if (smallLogsOf(after) < smallLogsOf(before)) shrank.push(next.placed.join());
          return after;
        }, camp);
        visit(next);
      }
    };
    visit(emptyCamp);
    expect(shrank).toEqual([]);
  });
});
