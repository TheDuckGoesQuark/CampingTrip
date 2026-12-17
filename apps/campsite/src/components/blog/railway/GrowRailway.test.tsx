import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GrowRailway } from "./GrowRailway";

function placeAll(...items: string[]) {
  for (const item of items) fireEvent.click(screen.getByRole("button", { name: item }));
}

const map = () => screen.getByRole("img");

describe("GrowRailway", () => {
  it("starts with every train in the depot", () => {
    render(<GrowRailway />);
    expect(map()).toHaveAccessibleDescription(
      "pot: not placed; fire: not placed; forest: not placed",
    );
  });

  it("runs a whole turn on one click", () => {
    render(<GrowRailway />);
    placeAll("pot", "fire");
    expect(map()).toHaveAccessibleDescription(
      "pot: on the fire; fire: smouldering; forest: not placed",
    );
  });

  it("brings every train to the end of its line when placed pot, fire, forest", () => {
    render(<GrowRailway />);
    placeAll("pot", "fire", "forest");
    expect(map()).toHaveAccessibleDescription(
      "pot: brewing tea; fire: smouldering; forest: in bloom",
    );
  });

  it("smashes the pot when the fire comes first", () => {
    render(<GrowRailway />);
    placeAll("fire", "forest", "pot");
    expect(map()).toHaveAccessibleDescription(/pot: smashed/);
  });

  it("lets each item be placed once, until reset", () => {
    render(<GrowRailway />);
    placeAll("pot");
    expect(screen.getByRole("button", { name: "pot" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "pot" })).toBeEnabled();
  });
});
