import "@fontsource/press-start-2p/400.css";
import { Button, Card } from "@jordanscamp/ds";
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
import { playEnding, unlockSound } from "./sound/sound";
import { Sprite } from "./Sprite";
import {
  BUTTONS,
  ENDINGS,
  ENDINGS_TITLE,
  foundCount,
  levelOutOf,
  MAX,
  NOT_FOUND,
  RESTART,
  SENTENCES,
  SKIP,
  START_PROMPT,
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

const HALF = Math.ceil(ALL_ENDINGS.length / 2);
const SIDES = [
  { name: "left", endings: ALL_ENDINGS.slice(0, HALF) },
  { name: "right", endings: ALL_ENDINGS.slice(HALF) },
] as const;

function sentenceOf(transition: Transition): string {
  const sentences: Record<string, string> = SENTENCES[transition.item];
  return sentences[transition.to] ?? "";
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
    <Card
      render={<li className={styles.item} data-standing={standing} />}
      elevation="raised"
      padding="none"
    >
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
    </Card>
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
    playEnding();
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
      <h2 className={styles.title} id={title}>
        {TITLE}
      </h2>

      <div className={styles.board}>
        <CampCanvas camp={camp} still={still} skipped={skipped === camp} onSettled={handleSettled}>
          <ul className={styles.items}>
            {ITEMS.map((item) => (
              <ItemButton
                key={item}
                item={item}
                pressed={camp.placed.includes(item)}
                shown={playing ? settled : camp}
                locked={playing}
                onPress={() => {
                  unlockSound();
                  setCamp(press(camp, item));
                }}
              />
            ))}
          </ul>
        </CampCanvas>

        <div className={styles.endings}>
          <h3 className={styles.hidden}>
            {ENDINGS_TITLE}: {foundCount(found.length, ALL_ENDINGS.length)}
          </h3>
          {SIDES.map((side) => (
            <ul key={side.name} className={styles.spread} data-side={side.name}>
              {side.endings.map((id) => {
                const known = found.includes(id);
                return (
                  <li
                    key={id}
                    className={styles.tarot}
                    data-found={known || undefined}
                    data-latest={(over && endingOf(camp) === id) || undefined}
                  >
                    <Sprite name={known ? CARDS[id] : "cardBack"} />
                    {known ? (
                      <span className={styles.tarotName}>{ENDINGS[id].name}</span>
                    ) : (
                      <span className={styles.hidden}>{NOT_FOUND}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>

      <div className={styles.hidden} role="status" aria-live="polite">
        <p>{outcome}</p>
        {ending && (
          <p>
            {ending.name}. {ending.description}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <Button type="button" variant="subtle" size="md" onClick={() => setCamp(emptyCamp)}>
          {RESTART}
        </Button>
        {canSkip && (
          <Button
            type="button"
            variant="subtle"
            size="md"
            disabled={!playing}
            focusableWhenDisabled
            onClick={() => setSkipped(camp)}
          >
            {SKIP}
          </Button>
        )}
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
