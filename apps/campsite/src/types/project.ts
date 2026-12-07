import type { IconName } from "@jordanscamp/ds";
import type { ReactNode } from "react";

export interface Project {
  title: string;
  /** Where to visit it. Absent while there is nothing to visit yet. */
  url?: string;
  description: string | ReactNode;
  year: number;
  /** Public-directory image path. Preferred over `glyph` when given. */
  icon?: string;
  glyph?: IconName;
  /** Shown under "Things I'm working on". Off for a finished thing that keeps its page. */
  listed?: boolean;
  color?: string;
  github?: string;
  tags?: string[]; // topic pills shown in the blog window
  addedAt?: string; // ISO date string for "new" badge
  updatedAt?: string; // ISO date string for "updated" badge
}

/** A tile under "Things I think are cool": a picture, a name and where it goes. */
export interface Bookmark {
  /** Path under `public/`. */
  icon: string;
  label: string;
  /** A root-relative path stays in CatOS; anything else opens off-site. */
  link: string;
  /** Shown on hover, for a tile whose link leaves without explaining itself. */
  hint?: string;
  color?: string;
}
