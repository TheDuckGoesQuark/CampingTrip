import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import CampGame from "./CampGame";
import { type Item, ITEMS } from "./engine/rules";
import {
  BUTTONS,
  ENDINGS,
  INTRO,
  NOT_FOUND,
  RESTART,
  SENTENCES,
  SKIP,
  START_PROMPT,
  TITLE,
} from "./strings";

const BEST: Item[] = ["tent", "axe", "matches", "shovel", "berries", "lights", "moka", "guitar"];
const BURNT: Item[] = ["tent", "guitar", "matches", "shovel", "axe", "berries", "lights", "moka"];

function reduceMotion(reduced: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: reduced && query.includes("prefers-reduced-motion"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

const button = (item: Item) => screen.getByRole("button", { name: BUTTONS[item] });
const outcome = () => screen.getByRole("status");
const cards = () =>
  within(screen.getByRole("heading", { name: /Endings found/ }).parentElement!).getAllByRole(
    "listitem",
  );
const pictures = () => cards().map((card) => card.querySelector("canvas")?.dataset.sprite);
const fill = (item: Item) => button(item).closest("li")!.querySelector("[data-fill]")!;
const standing = (item: Item) => button(item).closest("li")!.dataset.standing;

function playThrough(order: Item[]) {
  for (const item of order) fireEvent.click(button(item));
}

describe("CampGame", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    localStorage.clear();
    reduceMotion(true);
  });

  it("has a visible heading and a labelled button for each of the eight items", () => {
    render(<CampGame />);
    expect(screen.getByRole("heading", { name: TITLE })).toBeVisible();
    for (const item of BEST) expect(button(item)).toBeEnabled();
  });

  it("shows no intro line", () => {
    render(<CampGame />);
    expect(screen.queryByText(INTRO)).not.toBeInTheDocument();
  });

  it("locks a button for good once it is pressed and leaves the rest", () => {
    render(<CampGame />);
    fireEvent.click(button("tent"));
    expect(button("tent")).toHaveAttribute("aria-disabled", "true");
    expect(button("axe")).not.toHaveAttribute("aria-disabled", "true");
  });

  describe("the live region", () => {
    it("is polite, and hidden from view by its class alone", () => {
      render(<CampGame />);
      expect(outcome()).toHaveAttribute("aria-live", "polite");
      expect(outcome().className).toMatch(/hidden/);
      expect(outcome()).not.toHaveAttribute("aria-hidden");
      expect(outcome()).not.toHaveAttribute("hidden");
      expect(outcome()).toHaveTextContent(START_PROMPT);
    });

    it("says what a turn did, and only that turn", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      expect(outcome()).toHaveTextContent(SENTENCES.tent.pitched);

      fireEvent.click(button("axe"));
      expect(outcome()).toHaveTextContent(SENTENCES.axe.log1);
      expect(outcome()).not.toHaveTextContent(SENTENCES.tent.pitched);
    });

    it("says every change of a turn, in the order they happen", () => {
      render(<CampGame />);
      playThrough(["tent", "axe", "matches"]);
      expect(outcome()).toHaveTextContent(
        [SENTENCES.matches.lit, SENTENCES.tent.circle, SENTENCES.axe.log2].join(" "),
      );
    });

    it("is the only place a turn's sentence appears", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      expect(screen.getAllByText(SENTENCES.tent.pitched)).toHaveLength(1);
      expect(outcome()).toContainElement(screen.getByText(SENTENCES.tent.pitched));
    });

    it("names the ending once the last press has played", () => {
      render(<CampGame />);
      playThrough(BEST);
      expect(outcome()).toHaveTextContent(ENDINGS.gathering.name);
      expect(outcome()).toHaveTextContent(ENDINGS.gathering.description);
    });
  });

  describe("each button's progress", () => {
    it("starts empty, with a level a screen reader can read", () => {
      render(<CampGame />);
      expect(fill("tent")).toHaveAttribute("data-fill", "0");
      expect(standing("tent")).toBe("unused");
      expect(button("tent")).toHaveAccessibleDescription("Level 0 of 4");
    });

    it("fills by level over the most the item can reach, and rises on later turns", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      expect(fill("tent")).toHaveAttribute("data-fill", "0.25");
      expect(standing("tent")).toBe("growing");
      expect(button("tent")).toHaveAccessibleDescription("Level 1 of 4");

      playThrough(["axe", "matches"]);
      expect(fill("tent")).toHaveAttribute("data-fill", "0.5");
      expect(fill("axe")).toHaveAttribute("data-fill", "0.5");
      expect(fill("matches")).toHaveAttribute("data-fill", "0.2");
      expect(fill("guitar")).toHaveAttribute("data-fill", "0");
    });

    it("marks a mishap apart from a level gained", () => {
      render(<CampGame />);
      playThrough(["tent", "matches"]);
      expect(standing("matches")).toBe("mishap");
      expect(fill("matches")).toHaveAttribute("data-fill", "0.2");
    });

    it("marks every item MAX after the best order, in words too", () => {
      render(<CampGame />);
      playThrough(BEST);
      for (const item of ITEMS) {
        expect(standing(item)).toBe("max");
        expect(fill(item)).toHaveAttribute("data-fill", "1");
        expect(within(button(item).closest("li")!).getByText("MAX")).toBeInTheDocument();
      }
      expect(button("moka")).toHaveAccessibleDescription("Level 3 of 3");
    });

    it("keeps the button's name to its label", () => {
      render(<CampGame />);
      playThrough(BEST);
      for (const item of ITEMS) expect(button(item)).toHaveAccessibleName(BUTTONS[item]);
    });
  });

  describe("the endings row", () => {
    it("is one list of six card backs before anything is found", () => {
      render(<CampGame />);
      expect(cards()).toHaveLength(6);
      expect(pictures()).toEqual(Array(6).fill("cardBack"));
      for (const card of cards()) expect(card).toHaveTextContent(NOT_FOUND);
    });

    it("shows no tally or ending before the last press", () => {
      render(<CampGame />);
      playThrough(BEST.slice(0, 7));
      expect(screen.queryByRole("heading", { name: "Tally" })).not.toBeInTheDocument();
      expect(pictures()).toEqual(Array(6).fill("cardBack"));
    });

    it("turns over the found ending's card, with its name on it", () => {
      render(<CampGame />);
      playThrough(BEST);
      expect(pictures()).toEqual(["cardGathering", ...Array(5).fill("cardBack")]);
      expect(cards()[0]).toHaveTextContent(ENDINGS.gathering.name);
      expect(cards()[0]).toHaveAttribute("data-latest");
      expect(cards()[1]).not.toHaveTextContent(ENDINGS.burntGuitar.name);
      expect(screen.getByRole("heading", { name: "Endings found: 1 of 6" })).toBeInTheDocument();
    });

    it("gives each ending its own card", () => {
      render(<CampGame />);
      playThrough(BURNT);
      expect(pictures()[1]).toBe("cardBurntGuitar");
    });

    it("remembers found endings across visits", () => {
      const first = render(<CampGame />);
      playThrough(BURNT);
      first.unmount();

      render(<CampGame />);
      expect(cards()[1]).toHaveTextContent(ENDINGS.burntGuitar.name);
    });
  });

  it("tallies every item at MAX after the best order", () => {
    render(<CampGame />);
    playThrough(BEST);
    const tally = within(screen.getByRole("heading", { name: "Tally" }).parentElement!);
    const rows = tally.getAllByRole("listitem").map((row) => row.textContent);
    expect(rows).toEqual(ITEMS.map((item) => `${BUTTONS[item]}MAX`));
  });

  it("tallies a lesser run by level", () => {
    render(<CampGame />);
    playThrough(BURNT);
    const tally = within(screen.getByRole("heading", { name: "Tally" }).parentElement!);
    expect(tally.getByText("Guitar").parentElement).toHaveTextContent("GuitarLv.1");
    expect(tally.getByText("Tent").parentElement).toHaveTextContent("TentLv.3");
  });

  it("starts again with every button back and the found ending kept", () => {
    render(<CampGame />);
    playThrough(BEST);
    fireEvent.click(screen.getByRole("button", { name: RESTART }));
    for (const item of BEST) {
      expect(button(item)).not.toHaveAttribute("aria-disabled", "true");
      expect(fill(item)).toHaveAttribute("data-fill", "0");
    }
    expect(outcome()).toHaveTextContent(START_PROMPT);
    expect(screen.queryByRole("heading", { name: "Tally" })).not.toBeInTheDocument();
    expect(cards()[0]).toHaveTextContent(ENDINGS.gathering.name);
    expect(cards()[0]).not.toHaveAttribute("data-latest");
  });

  it("plays to its ending when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<CampGame />);
    playThrough(BEST);
    expect(outcome()).toHaveTextContent(ENDINGS.gathering.name);
    expect(cards()[0]).toHaveTextContent(ENDINGS.gathering.name);
  });

  it("offers no skip with reduced motion until a run is finished, and never needs it", () => {
    render(<CampGame />);
    expect(screen.queryByRole("button", { name: SKIP })).not.toBeInTheDocument();
    playThrough(BEST);
    expect(screen.getByRole("button", { name: SKIP })).toHaveAttribute("aria-disabled", "true");
  });

  describe("with motion", () => {
    const locked = (item: Item) => button(item).getAttribute("aria-disabled") === "true";
    const settle = () => act(() => vi.advanceTimersByTime(120_000));

    beforeEach(() => {
      reduceMotion(false);
      vi.useFakeTimers({
        toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
      });
      return () => vi.useRealTimers();
    });

    it("locks every button while a turn plays, and frees the unused ones after", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      expect(ITEMS.every(locked)).toBe(true);

      act(() => vi.advanceTimersByTime(1000));
      expect(ITEMS.every(locked)).toBe(true);

      settle();
      expect(ITEMS.filter(locked)).toEqual(["tent"]);
    });

    it("fills a button only once its turn has played", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      expect(fill("tent")).toHaveAttribute("data-fill", "0");
      expect(standing("tent")).toBe("growing");
      settle();
      expect(fill("tent")).toHaveAttribute("data-fill", "0.25");
    });

    it("ignores a press on another button while a turn plays", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      fireEvent.click(button("axe"));
      expect(outcome()).toHaveTextContent(SENTENCES.tent.pitched);
      settle();
      expect(standing("axe")).toBe("unused");
    });

    it("keeps the locked buttons focusable, so the keyboard does not lose its place", () => {
      render(<CampGame />);
      button("tent").focus();
      fireEvent.click(button("tent"));
      expect(button("tent")).toHaveFocus();
      expect(button("tent")).not.toBeDisabled();
    });

    it("says the turn at once, and holds the ending until the scene has played", () => {
      render(<CampGame />);
      for (const item of BEST) {
        fireEvent.click(button(item));
        if (item !== "guitar") settle();
      }
      expect(outcome()).toHaveTextContent(SENTENCES.guitar.gathering);
      expect(screen.queryByRole("heading", { name: "Tally" })).not.toBeInTheDocument();
      expect(pictures()[0]).toBe("cardBack");

      settle();
      expect(screen.getByRole("heading", { name: "Tally" })).toBeInTheDocument();
      expect(outcome()).toHaveTextContent(ENDINGS.gathering.name);
      expect(pictures()[0]).toBe("cardGathering");
    });

    it("offers no skip to a first-time visitor", () => {
      render(<CampGame />);
      fireEvent.click(button("tent"));
      expect(screen.queryByRole("button", { name: SKIP })).not.toBeInTheDocument();
    });

    describe("for a visitor who has finished a run before", () => {
      const skip = () => screen.getByRole("button", { name: SKIP });

      beforeEach(() => {
        localStorage.setItem("camp-endings", JSON.stringify(["quiet"]));
      });

      it("offers skip only while a turn is playing", () => {
        render(<CampGame />);
        act(() => vi.advanceTimersByTime(100));
        expect(skip()).toHaveAttribute("aria-disabled", "true");
        fireEvent.click(button("tent"));
        expect(skip()).not.toHaveAttribute("aria-disabled", "true");
        settle();
        expect(skip()).toHaveAttribute("aria-disabled", "true");
      });

      it("jumps to the end of the turn, and the next turn plays in full again", () => {
        render(<CampGame />);
        act(() => vi.advanceTimersByTime(100));
        fireEvent.click(button("tent"));
        fireEvent.click(skip());
        expect(ITEMS.filter(locked)).toEqual(["tent"]);
        expect(fill("tent")).toHaveAttribute("data-fill", "0.25");

        fireEvent.click(button("axe"));
        act(() => vi.advanceTimersByTime(1000));
        expect(ITEMS.every(locked)).toBe(true);
        settle();
        expect(ITEMS.filter(locked)).toEqual(["tent", "axe"]);
      });

      it("skips the last turn straight to the ending", () => {
        render(<CampGame />);
        act(() => vi.advanceTimersByTime(100));
        for (const item of BEST) {
          fireEvent.click(button(item));
          fireEvent.click(skip());
        }
        expect(pictures()[0]).toBe("cardGathering");
        expect(outcome()).toHaveTextContent(ENDINGS.gathering.name);
      });
    });
  });
});
