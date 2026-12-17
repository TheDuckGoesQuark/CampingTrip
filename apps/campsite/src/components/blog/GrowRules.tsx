import { asset } from "../../utils/assetPath";
import { edgesOf, expressionOf, nameOf, type Train, TRAINS } from "./railway/railway";

import styles from "./GrowRules.module.css";

const SPRITES: Record<Train, { width: number; height: number }> = {
  pot: { width: 34, height: 36 },
  fire: { width: 31, height: 43 },
  forest: { width: 45, height: 43 },
};

function listOf(items: readonly Train[]): string {
  const named = items.map((item) => `the ${item}`);
  const head = named.slice(0, -1).join(", ");
  const sentence = head ? `${head} and ${named.at(-1)}` : named[0];
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

function SpriteIcon({ item }: { item: Train }) {
  return (
    <span className={styles.item}>
      <img
        className={styles.sprite}
        src={asset(`images/eyezmaze/items/${item}.png`)}
        alt=""
        {...SPRITES[item]}
      />
      {item.toUpperCase()}
    </span>
  );
}

export function GrowTransitions({
  items = TRAINS,
  guards = false,
}: {
  items?: readonly Train[];
  guards?: boolean;
}) {
  return (
    <table
      aria-label={`${listOf(items)} in GROW Cube, as a transition table${guards ? " with guards" : ""}`}
    >
      <thead>
        <tr>
          <th scope="col">Item</th>
          <th scope="col">From</th>
          {guards && <th scope="col">Guard</th>}
          <th scope="col">To</th>
        </tr>
      </thead>
      <tbody>
        {items.flatMap((item) =>
          edgesOf(item).map((edge) => {
            return (
              <tr key={`${item}:${edge.from}->${edge.to}`}>
                <td>
                  <SpriteIcon item={item} />
                </td>
                <td>{nameOf(item, edge.from)}</td>
                {guards && <td>{edge.when && <code>{expressionOf(edge.when)}</code>}</td>}
                <td>{nameOf(item, edge.to)}</td>
              </tr>
            );
          }),
        )}
      </tbody>
    </table>
  );
}
