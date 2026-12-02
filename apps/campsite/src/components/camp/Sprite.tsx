import { useEffect, useRef } from "react";

import { type GridName, gridOf, sizeOf } from "./scene/grids";
import { drawGrid } from "./scene/paint";

import styles from "./CampGame.module.css";

/** A sprite from the registry, by name. Decorative: whatever sits beside it carries the meaning. */
export function Sprite({ name }: { name: GridName }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = sizeOf(name);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    drawGrid(ctx, gridOf(name));
  }, [name, width, height]);
  return (
    <canvas
      ref={canvas}
      className={styles.sprite}
      width={width}
      height={height}
      data-sprite={name}
      aria-hidden
    />
  );
}
