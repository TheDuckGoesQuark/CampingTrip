import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import CampGame from "./CampGame";
import { type Item, ITEMS } from "./engine/rules";
import { BUTTONS, ENDINGS, RESTART, SENTENCES, START_PROMPT, UNKNOWN_ENDING } from "./strings";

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
const endings = () =>
  within(screen.getByRole("heading", { name: /Endings found/ }).parentElement!)
    .getAllByRole("listitem")
    .map((item) => item.textContent);

function playThrough(order: Item[]) {
  for (const item of order) fireEvent.click(button(item));
}

describe("CampGame", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    localStorage.clear();
    reduceMotion(true);
  });

  it("offers a labelled button for each of the eight items", () => {
    render(<CampGame />);
    for (const item of BEST) expect(button(item)).toBeEnabled();
    expect(outcome()).toHaveTextContent(START_PROMPT);
  });

  it("disables a button once it is pressed and leaves the rest", () => {
    render(<CampGame />);
    fireEvent.click(button("tent"));
    expect(button("tent")).toBeDisabled();
    expect(button("axe")).toBeEnabled();
  });

  it("says what a turn did, in the live region", () => {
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

  it("shows no tally or ending before the last press", () => {
    render(<CampGame />);
    playThrough(BEST.slice(0, 7));
    expect(screen.queryByRole("heading", { name: "Tally" })).not.toBeInTheDocument();
    expect(endings()).toEqual(Array(6).fill(UNKNOWN_ENDING));
  });

  it("tallies every item at MAX and names the gathering after the best order", () => {
    render(<CampGame />);
    playThrough(BEST);
    const tally = within(screen.getByRole("heading", { name: "Tally" }).parentElement!);
    const rows = tally.getAllByRole("listitem").map((row) => row.textContent);
    expect(rows).toEqual(ITEMS.map((item) => `${BUTTONS[item]}MAX`));
    expect(outcome()).toHaveTextContent(ENDINGS.gathering.name);
    expect(outcome()).toHaveTextContent(ENDINGS.gathering.description);
  });

  it("tallies a lesser run by level and names its ending", () => {
    render(<CampGame />);
    playThrough(BURNT);
    const tally = within(screen.getByRole("heading", { name: "Tally" }).parentElement!);
    expect(tally.getByText("Guitar").parentElement).toHaveTextContent("GuitarLv.1");
    expect(tally.getByText("Tent").parentElement).toHaveTextContent("TentLv.3");
    expect(outcome()).toHaveTextContent(ENDINGS.burntGuitar.name);
  });

  it("names a found ending in the list and leaves the rest unknown", () => {
    render(<CampGame />);
    playThrough(BEST);
    expect(endings()).toEqual([ENDINGS.gathering.name, ...Array(5).fill(UNKNOWN_ENDING)]);
    expect(screen.getByRole("heading", { name: "Endings found: 1 of 6" })).toBeInTheDocument();
  });

  it("starts again with every button back and the found ending kept", () => {
    render(<CampGame />);
    playThrough(BEST);
    fireEvent.click(screen.getByRole("button", { name: RESTART }));
    for (const item of BEST) expect(button(item)).toBeEnabled();
    expect(outcome()).toHaveTextContent(START_PROMPT);
    expect(screen.queryByRole("heading", { name: "Tally" })).not.toBeInTheDocument();
    expect(endings()).toContain(ENDINGS.gathering.name);
  });

  it("remembers found endings across visits", () => {
    const first = render(<CampGame />);
    playThrough(BURNT);
    first.unmount();

    render(<CampGame />);
    expect(endings()).toContain(ENDINGS.burntGuitar.name);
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
    expect(endings()).toContain(ENDINGS.gathering.name);
  });

  describe("with motion", () => {
    beforeEach(() => {
      reduceMotion(false);
      vi.useFakeTimers({
        toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
      });
    });

    it("says the turn at once, and holds the ending until the scene has played", () => {
      render(<CampGame />);
      playThrough(BEST);
      expect(outcome()).toHaveTextContent(SENTENCES.guitar.gathering);
      expect(screen.queryByRole("heading", { name: "Tally" })).not.toBeInTheDocument();

      act(() => vi.advanceTimersByTime(20_000));
      expect(screen.getByRole("heading", { name: "Tally" })).toBeInTheDocument();
      expect(outcome()).toHaveTextContent(ENDINGS.gathering.name);
      vi.useRealTimers();
    });
  });
});
