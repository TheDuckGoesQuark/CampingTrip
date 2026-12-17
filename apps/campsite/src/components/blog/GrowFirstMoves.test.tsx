import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GrowFirstMoves } from "./GrowFirstMoves";

import styles from "./GrowFirstMoves.module.css";

function transitions() {
  return Array.from(document.querySelectorAll(`.${styles.transition}`));
}

describe("GrowFirstMoves", () => {
  it("fans ten transitions out from one start state", () => {
    render(<GrowFirstMoves />);
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(10);
    expect(transitions()).toHaveLength(10);
    expect(screen.getAllByRole("img")).toHaveLength(11);
  });

  it("describes every state in its alt text", () => {
    render(<GrowFirstMoves />);
    for (const image of screen.getAllByRole("img")) {
      expect(image.getAttribute("alt")?.trim()).toBeTruthy();
    }
  });

  it("lists the items in the winning order", () => {
    render(<GrowFirstMoves />);
    expect(transitions().map((t) => t.textContent?.replace("→", "").trim())).toEqual([
      "MAN",
      "WATER",
      "FOREST",
      "POT",
      "PIPE",
      "FIRE",
      "DISH",
      "BONE",
      "SPRING",
      "BALL",
    ]);
  });

  it("keeps the arrows out of the accessible text", () => {
    render(<GrowFirstMoves />);
    for (const transition of transitions()) {
      expect(transition.querySelector('[aria-hidden="true"]')).toHaveTextContent("→");
    }
  });
});
