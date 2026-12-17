import { useEffect, useState } from "react";

import { emptyWorld, type Move, type Station, type World } from "./railway";
import { RailwayMap } from "./RailwayMap";

import styles from "./GrowRailway.module.css";

interface Frame {
  readonly world: World;
  readonly legs: readonly Move[];
}

const at = (pot: Station<"pot">): World => ({ ...emptyWorld, pot });
const leg = (from: Station<"pot">, to: Station<"pot">): Move => ({ train: "pot", from, to });

/** One pass down each fork. The last frame of a pass is held for a second beat. */
function pass(end: Station<"pot">): Frame[] {
  const arrived = { world: at(end), legs: [leg("vase", end)] };
  return [
    { world: at("absent"), legs: [] },
    { world: at("vase"), legs: [leg("absent", "vase")] },
    arrived,
    arrived,
  ];
}

const FRAMES: readonly Frame[] = [...pass("onFire"), ...pass("smashed")];
const BEAT_MS = 1500;

export function PotLine() {
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setBeat((b) => (b + 1) % FRAMES.length), BEAT_MS);
    return () => clearInterval(id);
  }, []);

  const frame = FRAMES[beat];

  return (
    <figure className={styles.figure}>
      <div className={styles.board}>
        <RailwayMap trains={["pot"]} world={frame.world} legs={frame.legs} />
      </div>
    </figure>
  );
}
