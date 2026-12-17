import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { edgesOf, emptyWorld, legsOf, place, play, STATIONS, TRAINS } from "./railway";
import { RailwayMap, routeKey, ROUTES } from "./RailwayMap";

function ends(d: string) {
  const numbers = d.match(/\d+/g)!.map(Number);
  const start = [numbers[0], numbers[1]];
  return { start, end: [numbers.at(-1), d.includes("C") ? numbers.at(-2) : start[1]] };
}

describe("ROUTES", () => {
  it("draws a route for every edge, and one out of every depot", () => {
    const edges = TRAINS.flatMap((train) => [
      { train, from: "absent", to: STATIONS[train][1] },
      ...edgesOf(train).map((edge) => ({ train, from: edge.from, to: edge.to })),
    ]);
    expect(new Set(Object.keys(ROUTES))).toEqual(new Set(edges.map(routeKey)));
  });

  it("starts each route where the route into its station ends", () => {
    for (const [key, d] of Object.entries(ROUTES)) {
      const [train, from] = key.split(/:|->/);
      const into = Object.entries(ROUTES).filter(
        ([k]) => k.startsWith(`${train}:`) && k.endsWith(`->${from}`),
      );
      for (const [, route] of into) expect(ends(d).start, key).toEqual(ends(route).end);
    }
  });
});

describe("RailwayMap", () => {
  it("draws no signals unless asked", () => {
    const { container } = render(<RailwayMap trains={["pot"]} world={emptyWorld} />);
    expect(container.querySelectorAll("line")).toHaveLength(0);
  });

  it("runs a wire from a lit signal to each stop it read", () => {
    const [, fire] = play(["pot", "fire"]);
    const { container } = render(
      <RailwayMap
        trains={TRAINS}
        world={fire.world}
        legs={legsOf(fire)}
        signals
        seen={fire.arrived}
      />,
    );
    const wires = [...container.querySelectorAll("line")].filter((line) =>
      line.getAttribute("class")?.includes("wire"),
    );
    expect(wires).toHaveLength(2);
  });

  it("holds the trains already out until the new item has left the depot", () => {
    const turn = place({ ...emptyWorld, pot: "vase" }, "fire");
    const { container } = render(
      <RailwayMap
        trains={TRAINS}
        world={turn.world}
        legs={legsOf(turn)}
        signals
        seen={turn.arrived}
      />,
    );
    const [pot, fire] = container.querySelectorAll("svg > g[transform]");
    expect(pot.getAttribute("class")).toContain("held");
    expect(fire.getAttribute("class")).toContain("twoLegs");
  });

  it("shows a signal's guards and whether each holds now, on hover", () => {
    const [pot, fire] = play(["pot", "fire"]);
    const { container } = render(
      <RailwayMap
        trains={TRAINS}
        world={fire.world}
        legs={legsOf(fire)}
        signals
        seen={pot.world}
      />,
    );
    const wires = () =>
      [...container.querySelectorAll("line")].filter((line) =>
        line.getAttribute("class")?.includes("wire"),
      );
    const signal = [...container.querySelectorAll('g[class*="signal"]')][1];
    fireEvent.pointerEnter(signal);
    expect(screen.getByText('forest !== "absent"').nextElementSibling).toHaveTextContent("false");
    expect(wires()).toHaveLength(1);
    fireEvent.pointerLeave(signal);
    expect(screen.queryByText('forest !== "absent"')).not.toBeInTheDocument();
  });
});
