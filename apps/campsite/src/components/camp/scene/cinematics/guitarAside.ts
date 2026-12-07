import type { Camp } from "../../engine/rules";
import { castOf, holdsGuitar } from "../cast";
import { GUITAR_ASIDE } from "../layout";
import { type Compiled, moversOf } from "./evaluate";
import {
  animate,
  arc,
  par,
  type Place,
  remove,
  seq,
  setAside,
  spawn,
  type Step,
  takeUp,
  walk,
} from "./steps";

const PLAYER = "jordan";
const REACH = 10;

/** The prop that is the guitar while it stands where he left it. A script may move it, never remove it. */
export const GUITAR_SET_ASIDE = "guitarSetAside";

const playerOf = (camp: Camp) => castOf(camp).find((member) => member.id === PLAYER);

function holds(camp: Camp): boolean {
  const player = playerOf(camp);
  return player !== undefined && holdsGuitar(player.rest);
}

/** Bends and stands the guitar at `at`, where it stays as `GUITAR_SET_ASIDE` with his hands free. */
export const setsTheGuitarDown = (at: Place): Step =>
  seq(
    setAside(PLAYER),
    spawn(GUITAR_SET_ASIDE, "guitar", { by: PLAYER, dx: REACH, dy: -REACH }),
    par(animate(PLAYER, "pickUpB", 180), arc(GUITAR_SET_ASIDE, at, { ms: 180, height: 0 })),
    animate(PLAYER, "pickUpA", 240),
    animate(PLAYER, "pickUpB", 140),
  );

/** Goes to the guitar wherever it stands, takes it up and walks home with it. */
const takesTheGuitarUp = ({ dx, dy }: { dx: number; dy: number }): Step =>
  seq(
    walk(PLAYER, { by: GUITAR_SET_ASIDE, dx: -dx, dy: -dy }),
    animate(PLAYER, "pickUpA", 240),
    par(
      animate(PLAYER, "pickUpB", 180),
      arc(GUITAR_SET_ASIDE, { by: PLAYER, dx: REACH, dy: -REACH }, { ms: 180, height: 0 }),
    ),
    remove(GUITAR_SET_ASIDE),
    takeUp(PLAYER),
    walk(PLAYER, "home"),
  );

/** Whether a cinematic takes the player from where he rests with the guitar and brings him back to it. */
export function leavesTheGuitar(compiled: Compiled): boolean {
  return holds(compiled.before) && holds(compiled.after) && moversOf(compiled).has(PLAYER);
}

/** The script with the guitar stood by him before it starts and taken up again after it ends. */
export function withTheGuitarSetAside(script: Step, before: Camp): Step {
  const reach = GUITAR_ASIDE[playerOf(before)?.seated ? "seated" : "standing"];
  return seq(setsTheGuitarDown({ by: PLAYER, ...reach }), script, takesTheGuitarUp(reach));
}
