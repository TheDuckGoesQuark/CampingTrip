import { CubeShot, GrowCubeCaption, ItemTransition } from "./GrowCube";

import styles from "./GrowStates.module.css";

interface State {
  file: string;
  /** The item clicked to reach this state; the first state is reached by none. */
  item?: string;
  alt: string;
}

const STATES: State[] = [
  { file: "00-start", alt: "A bare brick cube on the sand, with GROW painted on one side" },
  { file: "01-man", item: "MAN", alt: "The bare cube with a tiny figure standing on top" },
  {
    file: "02-water",
    item: "WATER",
    alt: "The cube with a small pool on top and water down one side",
  },
  {
    file: "03-forest",
    item: "FOREST",
    alt: "The top turned to grass and flowers, with a stream and a waterfall down the front",
  },
  {
    file: "04-pot",
    item: "POT",
    alt: "A corner of the grass dug into steps, with saplings and a small pot on top",
  },
  {
    file: "05-pipe",
    item: "PIPE",
    alt: "A short glass pipe and small trees on top, and a dark doorway dug into the steps",
  },
  {
    file: "06-fire",
    item: "FIRE",
    alt: "The glass pipe curled into a loop beside a large pot, above the dark doorway",
  },
  {
    file: "07-dish",
    item: "DISH",
    alt: "A long glass pipe across the top, a white dish on the grass and a fire lit in the doorway",
  },
  {
    file: "08-bone",
    item: "BONE",
    alt: "Water stepping down the front, the pipe pouring out the far side and a bone in the brick",
  },
  {
    file: "09-spring",
    item: "SPRING",
    alt: "A tall tree with a round canopy on top, a skull and a teal pipe at the base and springs on the steps",
  },
  {
    file: "10-ball",
    item: "BALL",
    alt: "The finished cube: yellow paths, red mushrooms and a horned green creature curled round its base",
  },
];

export function GrowStates() {
  return (
    <figure className={styles.figure}>
      <ol className={styles.states}>
        {STATES.map((state) => (
          <li key={state.file} className={styles.state}>
            {state.item && (
              <ItemTransition
                item={state.item}
                className={styles.transition}
                arrowClassName={styles.arrow}
              />
            )}
            <CubeShot file={state.file} alt={state.alt} className={styles.cube} />
          </li>
        ))}
      </ol>
      <GrowCubeCaption>
        GROW Cube's winning order as a state machine: each item moves the world to a new state.
      </GrowCubeCaption>
    </figure>
  );
}
