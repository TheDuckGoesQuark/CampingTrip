import type { Transition } from "../../engine/rules";
import { axe } from "./axe";
import { berries } from "./berries";
import { defaultScript } from "./defaults";
import { compile, type Compiled } from "./evaluate";
import { guitar } from "./guitar";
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

export function cinematicFor(transition: Transition, moment: Moment): Compiled {
  const script = written(transition, moment)?.script ?? defaultScript(moment.before, moment.after);
  return compile(script, moment.before, moment.after);
}
