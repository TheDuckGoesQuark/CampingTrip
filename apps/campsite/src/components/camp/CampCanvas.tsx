import { type RefObject, useEffect, useEffectEvent, useRef, useState } from "react";

import { asset } from "../../utils/assetPath";
import { PEOPLE_SHEET } from "./art/people";
import type { Camp } from "./engine/rules";
import { advance, playingOf, type Timeline, timelineOf } from "./scene/animation";
import { SCENE } from "./scene/layout";
import { paint } from "./scene/paint";
import { FRAME_MS, sceneOf } from "./scene/scene";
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

function usePeople(): HTMLImageElement | null {
  const [people, setPeople] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const image = new Image();
    const loaded = () => setPeople(image);
    image.addEventListener("load", loaded);
    image.src = asset(PEOPLE_SHEET);
    return () => image.removeEventListener("load", loaded);
  }, []);
  return people;
}

interface CampCanvasProps {
  camp: Camp;
  /** Show each turn's end state at once, with nothing moving. */
  still: boolean;
  /** Called once the camp on screen has caught up with `camp`. */
  onSettled: (camp: Camp) => void;
}

/** The scene. Plays the latest turn's transitions one after another, then idles. */
export default function CampCanvas({ camp, still, onSettled }: CampCanvasProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const timeline = useRef<Timeline | null>(null);
  const scale = useScale(stage);
  const people = usePeople();
  const settled = useEffectEvent(onSettled);

  useEffect(() => {
    timeline.current = still ? null : timelineOf(camp, performance.now());
    if (still) settled(camp);
  }, [camp, still]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d") ?? null;
    const art = { people };
    if (still) {
      if (ctx) paint(ctx, sceneOf(camp, 0), art, scale);
      return;
    }

    let frame = 0;
    let painted = -1;
    const loop = (now: number) => {
      const current = timeline.current && advance(timeline.current, now);
      const playing = current ? playingOf(current, now) : undefined;
      if (current && !playing) settled(camp);
      timeline.current = playing && current ? current : null;

      const tick = Math.floor(now / FRAME_MS);
      if (ctx && (playing || tick !== painted)) {
        paint(ctx, sceneOf(current?.base ?? camp, now, playing), art, scale);
        painted = tick;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [camp, still, scale, people]);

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
