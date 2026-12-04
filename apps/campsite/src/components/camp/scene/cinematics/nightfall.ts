import type { Camp } from "../../engine/rules";
import { castOf, holdsGuitar, IN_THE_COLD, leftInTheCold } from "../cast";
import { compile, type Compiled } from "./evaluate";
import { GUITAR_SET_ASIDE, setsTheGuitarDown } from "./guitarAside";
import { dusk, emote, par, remove, seq, shake, type Step, swap, wait, walk } from "./steps";

const PLAYER = "jordan";
export const NIGHTFALL_MS = 3400;

const shivers: Step = par(
  shake(PLAYER, 1600, 1),
  seq(
    emote(PLAYER, "emoteEllipsisA", 400),
    emote(PLAYER, "emoteEllipsisB", 400),
    emote(PLAYER, "emoteEllipsisC", 400),
    emote(PLAYER, "emoteSweat", 400),
  ),
);

function script(before: Camp, after: Camp): Step {
  if (!leftInTheCold(after)) return par(dusk(NIGHTFALL_MS), seq(wait(NIGHTFALL_MS), swap()));
  const player = castOf(before).find((member) => member.id === PLAYER);
  const playing = player !== undefined && holdsGuitar(player.rest);
  const comesToTheColdFire = seq(
    wait(200),
    ...(playing ? [setsTheGuitarDown(IN_THE_COLD.guitar)] : []),
    walk(PLAYER, "home", { pace: "stroll" }),
    shivers,
    swap(),
    ...(playing ? [remove(GUITAR_SET_ASIDE)] : []),
  );
  return par(dusk(NIGHTFALL_MS), comesToTheColdFire);
}

/** Night falling on a camp the game ends by day: by a cold fire spot he puts the guitar down and shivers. */
export function nightfall(before: Camp, after: Camp): Compiled {
  return compile(script(before, after), before, after);
}
