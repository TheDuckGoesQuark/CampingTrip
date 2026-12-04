import { describe, expect, it } from "vitest";

import { diagramOf } from "./diagram";
import { ITEMS, MACHINES } from "./rules";

describe("a machine's diagram", () => {
  it("draws the tent's machine", () => {
    expect(diagramOf("tent")).toBe(
      [
        "stateDiagram-v2",
        "  [*] --> pitched",
        "  pitched --> circle: the fire is burning",
        "  circle --> twoTents: the friend is here",
        "  twoTents --> full: the crowd is here",
      ].join("\n"),
    );
  });

  it("joins an edge's guards with and", () => {
    expect(diagramOf("lights")).toContain(
      "  [*] --> burnt: the fire is large and there is no pond",
    );
  });

  it("draws both ways out of a state that two guarded edges leave", () => {
    expect(diagramOf("berries")).toContain(
      [
        "  gooseBerries --> gooseByFire: the fire is burning and fish are running in the wide river",
        "  gooseBerries --> chased: the fire is burning",
      ].join("\n"),
    );
  });

  it("draws a mishap that outranks the ordinary way on", () => {
    expect(diagramOf("berries")).toContain(
      [
        "  goose --> guarding: it is night and the bridge is up and the friend has not come and there are logs still to fetch",
        "  goose --> gooseBerries: otherwise",
      ].join("\n"),
    );
  });

  it("draws a fire that grows large before the rain can put it out", () => {
    expect(diagramOf("matches")).toContain(
      ["  night --> large: there are three logs", "  night --> drowned: it is raining"].join("\n"),
    );
    expect(diagramOf("matches")).toContain("  lit --> night: otherwise");
  });

  it("marks a fallback edge as otherwise", () => {
    expect(diagramOf("moka")).toContain("  fresh --> stale: otherwise");
    expect(diagramOf("shovel")).toContain("  bowl --> pond\n");
  });

  it("says when a waiting item starts", () => {
    expect(diagramOf("axe")).toContain("  note right of waiting: starts the turn after");
    expect(diagramOf("tent")).not.toContain("note");
  });

  it.each(ITEMS)("draws one arrow for every edge of the %s", (item) => {
    const arrows = diagramOf(item)
      .split("\n")
      .filter((line) => line.includes("-->"));
    expect(arrows).toHaveLength(MACHINES[item].start.length + MACHINES[item].grow.length);
  });
});
