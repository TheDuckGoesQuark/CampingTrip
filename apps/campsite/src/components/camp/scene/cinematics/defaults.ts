import type { Camp } from "../../engine/rules";
import { castOf } from "../cast";
import { exit, par, seq, stagger, type Step, swap, wait, walk } from "./steps";

const HOLD_MS = 700;
const BETWEEN_ARRIVALS_MS = 160;

/**
 * What plays for a transition nobody has written a cinematic for: the picture changes with a
 * blink, and whoever rests somewhere new walks there, in from the edge if they are new.
 */
export function defaultScript(before: Camp, after: Camp): Step {
  const was = new Map(castOf(before).map((member) => [member.id, member]));
  const home = new Map(castOf(after).map((member) => [member.id, member]));
  const arriving = [...home.values()]
    .filter((member) => {
      const old = was.get(member.id);
      return !old || old.at.x !== member.at.x || old.at.y !== member.at.y;
    })
    .map((member) => walk(member.id, "home"));
  const leaving = [...was.keys()]
    .filter((id) => !home.has(id))
    .map((id) => seq(walk(id, "offstage", { pace: "hurry" }), exit(id)));
  return par(
    swap({ blink: true }),
    wait(HOLD_MS),
    stagger(BETWEEN_ARRIVALS_MS, ...arriving, ...leaving),
  );
}
