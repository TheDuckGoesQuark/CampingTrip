import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { easeScrollTo } from "../../utils/easeScrollTo";
import { JumpLink, JumpTarget } from "./JumpLink";

vi.mock("../../utils/easeScrollTo", () => ({ easeScrollTo: vi.fn() }));

const scroll = vi.mocked(easeScrollTo);

let report: (visible: boolean) => void = () => {};

class DrivenObserver {
  constructor(callback: IntersectionObserverCallback) {
    report = (visible) =>
      callback(
        [{ isIntersecting: visible } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
  }
  observe() {}
  disconnect() {}
}

function renderPage() {
  render(
    <>
      <JumpTarget id="machine">
        <p>The machine</p>
      </JumpTarget>
      <p>
        See the <JumpLink to="machine">machine</JumpLink> above.
      </p>
    </>,
  );
}

const back = () => screen.queryByRole("button", { name: /back to where you were/i });

describe("JumpLink", () => {
  beforeEach(() => {
    scroll.mockReset().mockResolvedValue(true);
    vi.stubGlobal("IntersectionObserver", DrivenObserver);
  });

  it("points at its target, so it works as a plain anchor without JS", () => {
    renderPage();
    expect(screen.getByRole("link", { name: "machine" })).toHaveAttribute("href", "#machine");
    expect(screen.getByText("The machine").parentElement).toHaveAttribute("id", "machine");
  });

  it("scrolls to the target and offers a way back", async () => {
    renderPage();
    await act(async () => screen.getByRole("link", { name: "machine" }).click());

    expect(scroll).toHaveBeenCalledWith(screen.getByText("The machine").parentElement, {
      instant: false,
    });
    expect(back()).toBeInTheDocument();
  });

  it("returns to the link when the back button is pressed", async () => {
    renderPage();
    const link = screen.getByRole("link", { name: "machine" });
    await act(async () => link.click());
    await act(async () => back()!.click());

    expect(scroll).toHaveBeenLastCalledWith(link.parentElement, { instant: false });
    expect(back()).not.toBeInTheDocument();
  });

  it("drops the back button once the reader scrolls back to the link", async () => {
    renderPage();
    await act(async () => screen.getByRole("link", { name: "machine" }).click());

    act(() => report(true));
    expect(back()).toBeInTheDocument();
    act(() => report(false));
    act(() => report(true));
    expect(back()).not.toBeInTheDocument();
  });
});
