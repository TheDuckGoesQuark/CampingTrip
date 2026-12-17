import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PotLine } from "./PotLine";

const beats = (count: number) => act(() => vi.advanceTimersByTime(1500 * count));

describe("PotLine", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("takes the pot onto the fire on the first pass and smashes it on the second", () => {
    render(<PotLine />);
    expect(screen.getByRole("img")).toHaveAccessibleDescription("pot: not placed");
    beats(2);
    expect(screen.getByRole("img")).toHaveAccessibleDescription("pot: on the fire");
    beats(4);
    expect(screen.getByRole("img")).toHaveAccessibleDescription("pot: smashed");
  });

  it("starts again from the depot after both passes", () => {
    render(<PotLine />);
    beats(8);
    expect(screen.getByRole("img")).toHaveAccessibleDescription("pot: not placed");
  });

  it("has no controls", () => {
    render(<PotLine />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
