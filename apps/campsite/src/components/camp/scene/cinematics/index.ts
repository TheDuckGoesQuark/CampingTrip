import type { Transition } from "../../engine/rules";
import { axe } from "./axe";
import { berries } from "./berries";
import { defaultScript } from "./defaults";
import { compile, type Compiled } from "./evaluate";
import { guitar } from "./guitar";
import { leavesTheGuitar, withTheGuitarSetAside } from "./guitarAside";
import { lights } from "./lights";
import { matches } from "./matches";
import { moka } from "./moka";
import { shovel } from "./shovel";
import type { Cinematic, Moment } from "./steps";
import { tent } from "./tent";

export const CINEMATICS: readonly Cinematic[] = [
  ...tent,
  ...axe,
  ...shovel,
  ...matches,
  ...berries,
  ...lights,
  ...moka,
  ...guitar,
];

/** The cinematic written for a transition, if any: one with a `when` that holds beats one without. */
export function written(transition: Transition, moment: Moment): Cinematic | undefined {
  const candidates = CINEMATICS.filter(
    (cinematic) => cinematic.item === transition.item && cinematic.to === transition.to,
  );
  return (
    candidates.find((cinematic) => cinematic.when?.(moment)) ??
    candidates.find((cinematic) => !cinematic.when)
  );
}

/**
 * The cinematic that plays for a transition. Any but the guitar's own that takes the player from
 * where he rests with the guitar has him stand it by him first and take it up again at the end.
 */
export function cinematicFor(
  transition: Transition,
  { before, after, turnStart }: Moment,
): Compiled {
  const moment = { before, after, turnStart };
  const script = written(transition, moment)?.script ?? defaultScript(before, after);
  const compiled = compile(script, before, after);
  if (transition.item === "guitar" || !leavesTheGuitar(compiled)) return compiled;
  return compile(withTheGuitarSetAside(script, before), before, after);
}
