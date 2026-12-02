import { useEffect, useRef } from "react";

import { usePeople } from "./CampCanvas";
import { type Item, ITEMS, play } from "./engine/rules";
import { written } from "./scene/cinematics";
import { looseEnds } from "./scene/cinematics/evaluate";
import { SCENE } from "./scene/layout";
import { type Art, paint } from "./scene/paint";
import { sceneOf } from "./scene/scene";
import { type Beat, turnOf } from "./scene/turn";

import styles from "./CampGame.module.css";

const SCALE = 2;

function Frame({ beat, time, art }: { beat: Beat; time: number; art: Art }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    const { cinematic } = beat;
    if (ctx) paint(ctx, sceneOf(cinematic.before, time, { cinematic, time }), art, SCALE);
  }, [beat, time, art]);
  return (
    <figure>
      <canvas ref={canvas} width={SCENE.width * SCALE} height={SCENE.height * SCALE} />
      <figcaption>{time} ms</figcaption>
    </figure>
  );
}

/**
 * The authors' preview: one cinematic as a strip of frames, with no game round it. `order` is
 * the presses that set the camp up, the last of them the turn to show. See the cinematics README.
 */
export default function CampStrip({ order }: { order: string }) {
  const art = usePeople();
  const query = new URLSearchParams(window.location.search);
  const presses = order.split(",").filter((item): item is Item => ITEMS.includes(item as Item));
  const turn = turnOf(play(presses));
  const index = Number(query.get("beat") ?? 0);
  const every = Math.max(Number(query.get("every") ?? 250), 20);
  const beat = turn.beats[index];

  const list = turn.beats.map(
    ({ transition: { item, from, to } }, at) => `${at}: ${item} ${from} > ${to}`,
  );
  if (!beat) {
    return <pre data-camp-strip="">{["no such beat", ...list].join("\n")}</pre>;
  }

  const { cinematic, transition } = beat;
  const turnStart = play(presses.slice(0, -1));
  const moment = { before: cinematic.before, after: cinematic.after, turnStart };
  const times = Array.from({ length: Math.ceil(cinematic.duration / every) + 1 }, (_, frame) =>
    Math.min(frame * every, cinematic.duration),
  );
  const notes = [
    `${written(transition, moment) ? "written" : "default"} cinematic, ${cinematic.duration} ms`,
    ...looseEnds(cinematic).map((end) => `loose end: ${end}`),
    "beats of this turn:",
    ...list,
  ];

  return (
    <div className={styles.strip} data-camp-strip="">
      <pre>{notes.join("\n")}</pre>
      {times.map((time) => (
        <Frame key={time} beat={beat} time={time} art={art} />
      ))}
    </div>
  );
}
