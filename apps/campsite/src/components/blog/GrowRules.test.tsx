import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GrowTransitions } from "./GrowRules";

const bodyRows = (table: HTMLElement) => within(table).getAllByRole("row").slice(1);

describe("GrowTransitions", () => {
  it("lists only the chosen items' edges", () => {
    render(<GrowTransitions items={["pot"]} />);
    const items = bodyRows(screen.getByRole("table")).map(
      (row) => within(row).getAllByRole("cell")[0].textContent,
    );
    expect(new Set(items)).toEqual(new Set(["POT"]));
  });

  it("leaves the guard column out until asked for it", () => {
    const { rerender } = render(<GrowTransitions items={["pot"]} />);
    expect(screen.queryByRole("columnheader", { name: "Guard" })).not.toBeInTheDocument();
    rerender(<GrowTransitions items={["pot"]} guards />);
    expect(screen.getByRole("columnheader", { name: "Guard" })).toBeInTheDocument();
  });

  it("writes each guard as the comparison it makes", () => {
    render(<GrowTransitions items={["pot"]} guards />);
    const [first] = bodyRows(screen.getByRole("table"));
    expect(within(first).getAllByRole("cell")[2]).toHaveTextContent('fire === "small"');
  });

  it("is named for screen readers without a visible caption", () => {
    const { container } = render(<GrowTransitions items={["pot", "fire"]} guards />);
    expect(
      screen.getByRole("table", { name: /The pot and the fire in GROW Cube.*with guards/ }),
    ).toBeInTheDocument();
    expect(container.querySelector("caption")).toBeNull();
  });
});
