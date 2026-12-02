import { Button, Card, Text } from "@jordanscamp/ds";
import { lazy, Suspense, useId, useState } from "react";

import { useReducedMotion } from "../../hooks/useReducedMotion";
import CampCanvas from "./CampCanvas";
import {
  type Camp,
  emptyCamp,
  type Ending,
  endingOf,
  isFinished,
  isMishap,
  type Item,
  ITEMS,
  levelOf,
  MAX_LEVEL,
  press,
  type Transition,
} from "./engine/rules";
import { ALL_ENDINGS, readFound, writeFound } from "./found";
import { Sprite } from "./Sprite";
import {
  BUTTONS,
  ENDINGS,
  ENDINGS_TITLE,
  foundCount,
  level,
  levelOutOf,
  MAX,
  NOT_FOUND,
  RESTART,
  SENTENCES,
  SKIP,
  START_PROMPT,
  TALLY_TITLE,
  TITLE,
} from "./strings";

import styles from "./CampGame.module.css";

const CampStrip = lazy(() => import("./CampStrip"));

const ICONS: Record<Item, string> = {
  tent: "iconTent",
  axe: "iconAxe",
  shovel: "iconShovel",
  matches: "iconMatches",
  berries: "iconBerries",
  lights: "iconLights",
  moka: "iconMoka",
  guitar: "iconGuitar",
};

const CARDS: Record<Ending, string> = {
  gathering: "cardGathering",
  burntGuitar: "cardBurntGuitar",
  stranded: "cardStranded",
  coldNight: "cardColdNight",
  goose: "cardGoose",
  quiet: "cardQuiet",
};

function sentenceOf(transition: Transition): string {
  const sentences: Record<string, string> = SENTENCES[transition.item];
  return sentences[transition.to] ?? "";
}

function tallyOf(camp: Camp, item: Item): string {
  const reached = levelOf(camp, item);
  return reached === MAX_LEVEL[item] ? MAX : level(reached);
}

type Standing = "unused" | "growing" | "mishap" | "max";

function standingOf(pressed: boolean, shown: Camp, item: Item): Standing {
  if (!pressed) return "unused";
  if (isMishap(shown, item)) return "mishap";
  return levelOf(shown, item) === MAX_LEVEL[item] ? "max" : "growing";
}

interface ItemButtonProps {
  item: Item;
  pressed: boolean;
  /** The camp the scene has caught up with: a level shows once its turn has played. */
  shown: Camp;
  locked: boolean;
  onPress: () => void;
}

function ItemButton({ item, pressed, shown, locked, onPress }: ItemButtonProps) {
  const described = useId();
  const reached = levelOf(shown, item);
  const fill = reached / MAX_LEVEL[item];
  const standing = standingOf(pressed, shown, item);
  return (
    <li className={styles.item} data-standing={standing}>
      <span
        className={styles.fill}
        data-fill={fill}
        ref={(bar) => bar?.style.setProperty("--camp-fill", String(fill))}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={locked || standing !== "unused"}
        focusableWhenDisabled
        aria-describedby={described}
        onClick={onPress}
      >
        <span className={styles.face}>
          <Sprite name={ICONS[item]} />
          {BUTTONS[item]}
        </span>
      </Button>
      {standing === "max" && (
        <span className={styles.max} aria-hidden>
          {MAX}
        </span>
      )}
      <span id={described} className={styles.hidden}>
        {levelOutOf(reached, MAX_LEVEL[item])}
      </span>
    </li>
  );
}

function Game() {
  const title = useId();
  const still = useReducedMotion();
  const [camp, setCamp] = useState(emptyCamp);
  const [settled, setSettled] = useState(emptyCamp);
  const [skipped, setSkipped] = useState<Camp | null>(null);
  const [found, setFound] = useState<readonly Ending[]>(() => readFound());

  const handleSettled = (shown: Camp) => {
    setSettled(shown);
    if (!isFinished(shown)) return;
    const ending = endingOf(shown);
    if (found.includes(ending)) return;
    const next = [...found, ending];
    setFound(next);
    writeFound(next);
  };

  const playing = settled !== camp;
  const over = isFinished(camp) && !playing;
  const ending = over ? ENDINGS[endingOf(camp)] : null;
  const outcome = camp.lastTurn.map(sentenceOf).join(" ") || START_PROMPT;
  const canSkip = found.length > 0;

  return (
    <section className={styles.game} aria-labelledby={title}>
      <Text variant="title-3" as="h2" id={title}>
        {TITLE}
      </Text>

      <CampCanvas camp={camp} still={still} skipped={skipped === camp} onSettled={handleSettled} />

      <div className={styles.hidden} role="status" aria-live="polite">
        <p>{outcome}</p>
        {ending && (
          <p>
            {ending.name}. {ending.description}
          </p>
        )}
      </div>

      <ul className={styles.items}>
        {ITEMS.map((item) => (
          <ItemButton
            key={item}
            item={item}
            pressed={camp.placed.includes(item)}
            shown={playing ? settled : camp}
            locked={playing}
            onPress={() => setCamp(press(camp, item))}
          />
        ))}
      </ul>

      <div className={styles.actions}>
        <Button type="button" variant="subtle" size="sm" onClick={() => setCamp(emptyCamp)}>
          {RESTART}
        </Button>
        {canSkip && (
          <Button
            type="button"
            variant="subtle"
            size="sm"
            disabled={!playing}
            focusableWhenDisabled
            onClick={() => setSkipped(camp)}
          >
            {SKIP}
          </Button>
        )}
      </div>

      {over && (
        <Card tone="sunken" padding="sm">
          <Text variant="title-4" as="h3">
            {TALLY_TITLE}
          </Text>
          <ul className={styles.tally}>
            {ITEMS.map((item) => (
              <li key={item}>
                <Sprite name={ICONS[item]} />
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
        <ul className={styles.cards}>
          {ALL_ENDINGS.map((id) => {
            const known = found.includes(id);
            return (
              <li
                key={id}
                className={styles.card}
                data-found={known || undefined}
                data-latest={(over && endingOf(camp) === id) || undefined}
              >
                <Sprite name={known ? CARDS[id] : "cardBack"} />
                <span className={known ? styles.cardName : styles.hidden}>
                  {known ? ENDINGS[id].name : NOT_FOUND}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** The camp game: a scene, a button per item, and the endings found so far. */
export default function CampGame() {
  const [strip] = useState(() => new URLSearchParams(window.location.search).get("camp-strip"));
  if (strip === null) return <Game />;
  return (
    <Suspense fallback={null}>
      <CampStrip order={strip} />
    </Suspense>
  );
}
