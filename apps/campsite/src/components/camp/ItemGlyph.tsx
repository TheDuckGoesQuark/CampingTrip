import { useEffect, useRef } from "react";

import {
  iconAxe,
  iconBerries,
  iconGuitar,
  iconLights,
  iconMatches,
  iconMoka,
  iconShovel,
  iconTent,
} from "./art/icons";
import type { PixelGrid } from "./art/types";
import type { Item } from "./engine/rules";
import { drawGrid } from "./scene/paint";

import styles from "./CampGame.module.css";

const ICONS: Record<Item, PixelGrid> = {
  tent: iconTent,
  axe: iconAxe,
  shovel: iconShovel,
  matches: iconMatches,
  berries: iconBerries,
  lights: iconLights,
  moka: iconMoka,
  guitar: iconGuitar,
};

const SIZE = 16;

/** An item's picture. Decorative: the label beside it carries the name. */
export function ItemGlyph({ item }: { item: Item }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawGrid(ctx, ICONS[item]);
  }, [item]);
  return <canvas ref={canvas} className={styles.glyph} width={SIZE} height={SIZE} aria-hidden />;
}
