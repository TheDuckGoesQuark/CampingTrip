import { useEffect, useRef } from "react";

import { usePeople } from "./CampCanvas";
import { type Item, ITEMS, play } from "./engine/rules";
import { written } from "./scene/cinematics";
import { looseEnds } from "./scene/cinematics/evaluate";
import { SCENE } from "./scene/layout";
import { type Art, paint } from "./scene/paint";
import { type Scene, sceneOf } from "./scene/scene";
import { sceneAt, turnOf } from "./scene/turn";

import styles from "./CampGame.module.css";

const SCALE = 2;

function Frame({ scene, time, art }: { scene: (time: number) => Scene; time: number; art: Art }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) paint(ctx, scene(time), art, SCALE);
  }, [scene, time, art]);
  return (
    <figure>
      <canvas ref={canvas} width={SCENE.width * SCALE} height={SCENE.height * SCALE} />
      <figcaption>{time} ms</figcaption>
    </figure>
  );
}

/**
 * The authors' preview: one cinematic, or one whole turn, as a strip of frames with no game
 * round it. `order` is the presses that set the camp up, the last of them the turn to show.
 * See the cinematics README.
 */
export default function CampStrip({ order }: { order: string }) {
  const art = usePeople();
  const query = new URLSearchParams(window.location.search);
  const presses = order.split(",").filter((item): item is Item => ITEMS.includes(item as Item));
  const turn = turnOf(play(presses));
  const which = query.get("beat") ?? "0";
  const every = Math.max(Number(query.get("every") ?? 250), 20);
  const beat = turn.beats[Number(which)];

  const list = turn.beats.map(
    ({ transition: { item, from, to }, startsAt, endsAt }, at) =>
      `${at}: ${item} ${from} > ${to}, ${startsAt} to ${endsAt} ms`,
  );
  if (which !== "all" && !beat) {
    return <pre data-camp-strip="">{["no such beat", ...list].join("\n")}</pre>;
  }

  const duration = beat ? beat.cinematic.duration : turn.duration;
  const times = Array.from({ length: Math.ceil(duration / every) + 1 }, (_, frame) =>
    Math.min(frame * every, duration),
  );
  const scene = beat
    ? (time: number) => sceneOf(beat.cinematic.before, time, { cinematic: beat.cinematic, time })
    : (time: number) => sceneAt(turn, time, time);
  const about = beat
    ? [
        `${written(beat.transition, { ...beat.cinematic, turnStart: turn.from }) ? "written" : "default"} cinematic, ${duration} ms`,
        ...looseEnds(beat.cinematic).map((end) => `loose end: ${end}`),
      ]
    : [`the whole turn, ${duration} ms`];

  return (
    <div className={styles.strip} data-camp-strip="">
      <pre>{[...about, "beats of this turn:", ...list].join("\n")}</pre>
      {times.map((time) => (
        <Frame key={time} scene={scene} time={time} art={art} />
      ))}
    </div>
  );
}
