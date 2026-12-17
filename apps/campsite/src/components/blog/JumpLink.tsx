import { Button, Link } from "@jordanscamp/ds";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { useDocumentId } from "../../prerender/renderTarget";
import { easeScrollTo } from "../../utils/easeScrollTo";

import styles from "./JumpLink.module.css";

function travel(target: HTMLElement) {
  const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  void easeScrollTo(target, { instant }).then((landed) => {
    if (landed) target.focus({ preventScroll: true });
  });
}

/** Somewhere earlier in a post that a `JumpLink` can send the reader to. */
export function JumpTarget({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={useDocumentId(id)} tabIndex={-1} className={styles.target}>
      {children}
    </div>
  );
}

/**
 * A link back to a `JumpTarget`, which pins a button to the screen that returns the
 * reader to the link. The button goes once the link is back in view.
 *
 * It scrolls by hand for the same reason as LayerWalk's tree: the CatOS window
 * places a fragment instantly. The prerendered copy has no JS, and there it is a
 * plain anchor.
 */
export function JumpLink({ to, children }: { to: string; children: ReactNode }) {
  const anchor = useDocumentId(to);
  const origin = useRef<HTMLSpanElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const node = origin.current;
    if (!away || !node) return;
    let left = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) left = true;
      else if (left) setAway(false);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [away]);

  const jump = (event: MouseEvent) => {
    const target = document.getElementById(anchor);
    if (!target) return;
    event.preventDefault();
    setAway(true);
    travel(target);
  };

  const back = () => {
    if (origin.current) travel(origin.current);
    setAway(false);
  };

  return (
    <span ref={origin} tabIndex={-1}>
      <Link href={`#${anchor}`} onClick={jump}>
        {children}
      </Link>
      {away && (
        <span className={styles.back}>
          <Button size="sm" onClick={back}>
            Back to where you were ↓
          </Button>
        </span>
      )}
    </span>
  );
}
