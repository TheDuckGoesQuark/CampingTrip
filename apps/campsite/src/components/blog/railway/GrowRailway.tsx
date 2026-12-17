import { Button, Icon } from "@jordanscamp/ds";
import { useState } from "react";

import { asset } from "../../../utils/assetPath";
import { emptyWorld, legsOf, place, TRAINS, type Turn } from "./railway";
import { RailwayMap } from "./RailwayMap";

import styles from "./GrowRailway.module.css";

export function GrowRailway() {
  const [turns, setTurns] = useState<readonly Turn[]>([]);

  const last = turns.at(-1);
  const world = last?.world ?? emptyWorld;

  return (
    <figure className={styles.figure}>
      <div className={styles.board}>
        <RailwayMap
          trains={TRAINS}
          world={world}
          legs={last ? legsOf(last) : []}
          signals
          seen={last?.arrived}
        />
        <div className={styles.tray}>
          <ul className={styles.items} aria-label="Items">
            {TRAINS.map((item) => {
              const placedOn = turns.findIndex((t) => t.item === item) + 1;
              return (
                <li key={item} className={styles.slot}>
                  <Button
                    aria-label={item}
                    disabled={placedOn > 0}
                    onClick={() => setTurns([...turns, place(world, item)])}
                  >
                    <img src={asset(`images/eyezmaze/items/${item}.png`)} alt="" />
                  </Button>
                  {placedOn > 0 && (
                    <span className={styles.badge} aria-hidden="true">
                      {String(placedOn).padStart(2, "0")}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <div className={styles.slot}>
            <Button aria-label="Reset" disabled={turns.length === 0} onClick={() => setTurns([])}>
              <Icon name="reload" size="lg" />
            </Button>
          </div>
        </div>
      </div>
    </figure>
  );
}
