import type { ReactNode } from "react";

import styles from "./DraftNote.module.css";

/** A writing note on a post in progress. The dev server shows it; a build drops it. */
export function DraftNote({ section, children }: { section: string; children: ReactNode }) {
  if (!import.meta.env?.DEV) return null;
  return (
    <aside className={styles.note}>
      <strong>Draft {section}</strong> {children}
    </aside>
  );
}
