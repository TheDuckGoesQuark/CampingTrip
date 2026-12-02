import { Button, Card, Text } from "@jordanscamp/ds";
import { useId, useState } from "react";

import { useReducedMotion } from "../../hooks/useReducedMotion";
import CampCanvas from "./CampCanvas";
import {
  type Camp,
  emptyCamp,
  type Ending,
  endingOf,
  isFinished,
  type Item,
  ITEMS,
  levelOf,
  MAX_LEVEL,
  press,
  type Transition,
} from "./engine/rules";
import { ALL_ENDINGS, readFound, writeFound } from "./found";
import { ItemGlyph } from "./ItemGlyph";
import {
  BUTTONS,
  ENDINGS,
  ENDINGS_TITLE,
  foundCount,
  INTRO,
  level,
  MAX,
  RESTART,
  SENTENCES,
  START_PROMPT,
  TALLY_TITLE,
  TITLE,
  UNKNOWN_ENDING,
} from "./strings";

import styles from "./CampGame.module.css";

function sentenceOf(transition: Transition): string {
  const sentences: Record<string, string> = SENTENCES[transition.item];
  return sentences[transition.to] ?? "";
}

function tallyOf(camp: Camp, item: Item): string {
  const reached = levelOf(camp, item);
  return reached === MAX_LEVEL[item] ? MAX : level(reached);
}

/** The camp game: a scene, a button per item, and what each press did, in words. */
export default function CampGame() {
  const title = useId();
  const still = useReducedMotion();
  const [camp, setCamp] = useState(emptyCamp);
  const [shownTurns, setShownTurns] = useState(0);
  const [found, setFound] = useState<readonly Ending[]>(() => readFound());

  const handleSettled = (settled: Camp) => {
    setShownTurns(settled.placed.length);
    if (!isFinished(settled)) return;
    const ending = endingOf(settled);
    if (found.includes(ending)) return;
    const next = [...found, ending];
    setFound(next);
    writeFound(next);
  };

  const over = isFinished(camp) && shownTurns === camp.placed.length;
  const ending = over ? ENDINGS[endingOf(camp)] : null;
  const outcome = camp.lastTurn.map(sentenceOf).join(" ") || START_PROMPT;

  return (
    <section className={styles.game} aria-labelledby={title}>
      <Text variant="title-3" as="h2" id={title}>
        {TITLE}
      </Text>
      <Text>{INTRO}</Text>

      <CampCanvas camp={camp} still={still} onSettled={handleSettled} />

      <div className={styles.outcome} role="status" aria-live="polite">
        <Text>{outcome}</Text>
        {ending && (
          <Text>
            <strong>{ending.name}.</strong> {ending.description}
          </Text>
        )}
      </div>

      <ul className={styles.items}>
        {ITEMS.map((item) => (
          <li key={item}>
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={camp.placed.includes(item)}
              onClick={() => setCamp(press(camp, item))}
            >
              <span className={styles.face}>
                <ItemGlyph item={item} />
                {BUTTONS[item]}
              </span>
            </Button>
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <Button
          type="button"
          variant="subtle"
          size="sm"
          onClick={() => {
            setCamp(emptyCamp);
            setShownTurns(0);
          }}
        >
          {RESTART}
        </Button>
      </div>

      {over && (
        <Card tone="sunken" padding="sm">
          <Text variant="title-4" as="h3">
            {TALLY_TITLE}
          </Text>
          <ul className={styles.tally}>
            {ITEMS.map((item) => (
              <li key={item}>
                <ItemGlyph item={item} />
                <span>{BUTTONS[item]}</span>
                <strong>{tallyOf(camp, item)}</strong>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className={styles.endings}>
        <Text variant="title-4" as="h3">
          {ENDINGS_TITLE}: {foundCount(found.length, ALL_ENDINGS.length)}
        </Text>
        <ul className={styles.found}>
          {ALL_ENDINGS.map((id) => (
            <li key={id} data-found={found.includes(id) || undefined}>
              {found.includes(id) ? ENDINGS[id].name : UNKNOWN_ENDING}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
