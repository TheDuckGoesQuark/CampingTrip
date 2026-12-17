import { CubeShot, GrowCubeCaption, ItemTransition } from "./GrowCube";

import styles from "./GrowFirstMoves.module.css";

interface FirstMove {
  item: string;
  alt: string;
}

const FIRST_MOVES: FirstMove[] = [
  { item: "MAN", alt: "The bare cube with a tiny figure standing on top" },
  { item: "WATER", alt: "The bare cube with a strip of water down one side" },
  { item: "FOREST", alt: "The bare cube with rows of small flowers and shrubs across the top" },
  { item: "POT", alt: "The bare cube with a small wooden pot on top" },
  { item: "PIPE", alt: "The bare cube with a short glass pipe on one corner" },
  { item: "FIRE", alt: "The bare cube with a small flame on top" },
  { item: "DISH", alt: "The bare cube with a white dish on top" },
  { item: "BONE", alt: "The bare cube with a bone in the brick near its base" },
  { item: "SPRING", alt: "The bare cube with three coiled springs on the sand beside it" },
  { item: "BALL", alt: "The bare cube, looking just as it did before the ball was placed" },
];

export function GrowFirstMoves() {
  return (
    <figure className={styles.figure}>
      <div className={styles.fan}>
        <CubeShot
          file="00-start"
          alt="A bare brick cube on the sand, with GROW painted on one side"
          className={styles.start}
        />
        <span className={styles.fanArrow} aria-hidden="true">
          →
        </span>
        <ul className={styles.outcomes}>
          {FIRST_MOVES.map((move) => (
            <li key={move.item} className={styles.outcome}>
              <ItemTransition
                item={move.item}
                className={styles.transition}
                arrowClassName={styles.arrow}
              />
              <CubeShot
                file={`first-${move.item.toLowerCase()}`}
                alt={move.alt}
                className={styles.cube}
              />
            </li>
          ))}
        </ul>
      </div>
      <GrowCubeCaption>
        From the empty cube, each of the ten items is a different first move.
      </GrowCubeCaption>
    </figure>
  );
}
