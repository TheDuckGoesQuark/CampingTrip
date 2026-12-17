import { Badge, Text } from "@jordanscamp/ds";

import { CubeShot, GrowCubeCaption, ItemTransition } from "./GrowCube";

import styles from "./GrowDeadEnd.module.css";

interface State {
  file: string;
  /** The items clicked to reach this state; the first state is reached by none. */
  items?: string[];
  alt: string;
}

interface Branch {
  name: string;
  states: State[];
  /** Its last state is one the winning order can never reach. */
  deadEnd?: boolean;
}

const PREFIX: State[] = [
  { file: "00-start", alt: "A bare brick cube on the sand, with GROW painted on one side" },
  {
    file: "04-pot",
    items: ["MAN", "WATER", "FOREST", "POT"],
    alt: "A corner of the grass dug into steps, with saplings and a small pot on top",
  },
];

const BRANCHES: Branch[] = [
  {
    name: "The winning order",
    states: [
      {
        file: "05-pipe",
        items: ["PIPE"],
        alt: "A short glass pipe and small trees on top, and a dark doorway dug into the steps",
      },
    ],
  },
  {
    name: "Fire before the pipe",
    deadEnd: true,
    states: [
      {
        file: "dead-1-fire",
        items: ["FIRE"],
        alt: "The same grass, saplings and small pot, with a little flame lit beside the pot",
      },
      {
        file: "dead-2-pipe",
        items: ["PIPE"],
        alt: "The cube as it was: no pipe has appeared, and the pot is still small",
      },
    ],
  },
];

function StateItem({ state, isDeadEnd = false }: { state: State; isDeadEnd?: boolean }) {
  const shot = <CubeShot file={state.file} alt={state.alt} className={styles.cube} />;
  return (
    <li className={styles.state}>
      {state.items && (
        <ItemTransition
          item={state.items.join(", ")}
          className={styles.transition}
          arrowClassName={styles.arrow}
        />
      )}
      {isDeadEnd ? (
        <span className={styles.end}>
          {shot}
          <Badge variant="solid" tone="danger">
            dead end
          </Badge>
        </span>
      ) : (
        shot
      )}
    </li>
  );
}

export function GrowDeadEnd() {
  return (
    <figure className={styles.figure}>
      <ol className={styles.path}>
        {PREFIX.map((state) => (
          <StateItem key={state.file} state={state} />
        ))}
      </ol>
      <ul className={styles.branches}>
        {BRANCHES.map((branch) => (
          <li key={branch.name} className={styles.branch}>
            <Text variant="label" tone="muted" as="span">
              {branch.name}
            </Text>
            <ol className={styles.path}>
              {branch.states.map((state, index) => (
                <StateItem
                  key={state.file}
                  state={state}
                  isDeadEnd={branch.deadEnd && index === branch.states.length - 1}
                />
              ))}
            </ol>
          </li>
        ))}
      </ul>
      <GrowCubeCaption>
        Fire before the pipe: the pot stays small, and the pipe placed after it never appears. The
        winning order passes through none of the states on this branch.
      </GrowCubeCaption>
    </figure>
  );
}
