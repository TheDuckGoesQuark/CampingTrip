import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GrowStates } from "./GrowStates";

import styles from "./GrowStates.module.css";

function transitions() {
  return Array.from(document.querySelectorAll(`.${styles.transition}`));
}

describe("GrowStates", () => {
  it("draws eleven states joined by ten transitions", () => {
    render(<GrowStates />);
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(11);
    expect(transitions()).toHaveLength(10);
  });

  it("describes every state in its alt text", () => {
    render(<GrowStates />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(11);
    for (const image of images) expect(image.getAttribute("alt")?.trim()).toBeTruthy();
  });

  it("names the items in the winning order", () => {
    render(<GrowStates />);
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
    render(<GrowStates />);
    for (const transition of transitions()) {
      expect(transition.querySelector('[aria-hidden="true"]')).toHaveTextContent("→");
    }
  });
});
