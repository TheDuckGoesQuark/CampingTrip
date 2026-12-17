import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GrowDeadEnd } from "./GrowDeadEnd";

import styles from "./GrowDeadEnd.module.css";

function transitions(root: ParentNode = document) {
  return Array.from(root.querySelectorAll(`.${styles.transition}`)).map((t) =>
    t.textContent?.replace("→", "").trim(),
  );
}

function branches() {
  return Array.from(document.querySelectorAll(`.${styles.branch}`));
}

describe("GrowDeadEnd", () => {
  it("forks a shared prefix into two branches", () => {
    render(<GrowDeadEnd />);
    expect(branches()).toHaveLength(2);
    expect(screen.getAllByRole("img")).toHaveLength(5);
  });

  it("describes every state in its alt text", () => {
    render(<GrowDeadEnd />);
    for (const image of screen.getAllByRole("img")) {
      expect(image.getAttribute("alt")?.trim()).toBeTruthy();
    }
  });

  it("names the items in the order each path plays them", () => {
    render(<GrowDeadEnd />);
    const [winning, dead] = branches();
    expect(transitions()[0]).toBe("MAN, WATER, FOREST, POT");
    expect(transitions(winning)).toEqual(["PIPE"]);
    expect(transitions(dead)).toEqual(["FIRE", "PIPE"]);
  });

  it("tags only the last state of the fire branch as a dead end", () => {
    render(<GrowDeadEnd />);
    const tags = screen.getAllByText("dead end");
    expect(tags).toHaveLength(1);
    const dead = branches()[1];
    const lastState = Array.from(dead.querySelectorAll(`.${styles.state}`)).at(-1);
    expect(lastState).toContainElement(tags[0]);
  });

  it("keeps the arrows out of the accessible text", () => {
    render(<GrowDeadEnd />);
    for (const transition of document.querySelectorAll(`.${styles.transition}`)) {
      expect(transition.querySelector('[aria-hidden="true"]')).toHaveTextContent("→");
    }
  });
});
