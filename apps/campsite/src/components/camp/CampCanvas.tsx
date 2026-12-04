import { type RefObject, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

import { asset } from "../../utils/assetPath";
import { ACTIONS_SHEET, FACES_SHEET, PEOPLE_SHEET } from "./art/people";
import type { Camp } from "./engine/rules";
import { SCENE } from "./scene/layout";
import { type Art, paint } from "./scene/paint";
import { sceneOf } from "./scene/scene";
import { sceneAt, type Turn, turnOf } from "./scene/turn";
import { SCENE_LABEL } from "./strings";

import styles from "./CampGame.module.css";

/**
 * Device pixels per art pixel: the largest whole number that fits the column. The canvas is
 * then laid out at exactly that many device pixels, so no art pixel is ever stretched.
 */
function useScale(stage: RefObject<HTMLElement | null>): number {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => {
      const density = window.devicePixelRatio || 1;
      const fits = Math.max(1, Math.floor((element.clientWidth * density) / SCENE.width));
      element.style.setProperty("--camp-width", `${(SCENE.width * fits) / density}px`);
      setScale(fits);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [stage]);
  return scale;
}

const IDLE_PAINT_MS = 70;

function useSheet(path: string): HTMLImageElement | null {
  const [sheet, setSheet] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const image = new Image();
    const loaded = () => setSheet(image);
    image.addEventListener("load", loaded);
    image.src = asset(path);
    return () => image.removeEventListener("load", loaded);
  }, [path]);
  return sheet;
}

export function usePeople(): Art {
  const people = useSheet(PEOPLE_SHEET);
  const actions = useSheet(ACTIONS_SHEET);
  const faces = useSheet(FACES_SHEET);
  return useMemo(() => ({ people, actions, faces }), [people, actions, faces]);
}

interface CampCanvasProps {
  camp: Camp;
  /** Show each turn's end state at once, with nothing moving. */
  still: boolean;
  /** Cut the turn that is playing to its end. */
  skipped: boolean;
  /** Called once the camp on screen has caught up with `camp`. */
  onSettled: (camp: Camp) => void;
}

interface Running {
  readonly turn: Turn;
  readonly startedAt: number;
}

/** The scene. Plays the latest turn as its cinematics, one after another, then idles. */
export default function CampCanvas({ camp, still, skipped, onSettled }: CampCanvasProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const running = useRef<Running | null>(null);
  const scale = useScale(stage);
  const art = usePeople();
  const settled = useEffectEvent(onSettled);

  useEffect(() => {
    const cut = still || skipped;
    const playing = running.current?.turn.camp === camp;
    if (cut) running.current = null;
    else if (!playing) running.current = { turn: turnOf(camp), startedAt: performance.now() };
    if (cut) settled(camp);
  }, [camp, still, skipped]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d") ?? null;
    if (still) {
      if (ctx) paint(ctx, sceneOf(camp, 0), art, scale);
      return;
    }

    let frame = 0;
    let painted = -1;
    const loop = (now: number) => {
      const current = running.current;
      const elapsed = current ? now - current.startedAt : 0;
      if (current && elapsed >= current.turn.duration) {
        running.current = null;
        settled(current.turn.camp);
      }
      const playing = running.current;
      const tick = Math.floor(now / IDLE_PAINT_MS);
      if (ctx && (playing || tick !== painted)) {
        paint(ctx, playing ? sceneAt(playing.turn, elapsed, now) : sceneOf(camp, now), art, scale);
        painted = tick;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [camp, still, scale, art]);

  return (
    <div className={styles.stage} ref={stage}>
      <canvas
        ref={canvas}
        className={styles.scene}
        width={SCENE.width * scale}
        height={SCENE.height * scale}
        role="img"
        aria-label={SCENE_LABEL}
      />
    </div>
  );
}
