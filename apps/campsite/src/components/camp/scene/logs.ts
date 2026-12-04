import { apply, type Camp, guards, type Item, ITEMS, logsOf, play, press } from "../engine/rules";

const BIG_LOG_AT = 4;

export interface BigLogs {
  /** How many the player has carried out of the forest. */
  readonly fetched: number;
  readonly bridge: boolean;
  /** Scenery `bigLog`: his spare, while no fire burns. */
  readonly byPile: boolean;
  /** Scenery `seat0`: his spare, by a burning fire. */
  readonly leftSeat: boolean;
  /** Scenery `seat1`, which the friend fetches from the forest. */
  readonly rightSeat: boolean;
}

/** The axe's fourth log is the big one, and he has a second by the time the river runs wide. */
export function bigLogsOf(camp: Camp): BigLogs {
  const { shovel } = camp.items;
  const fetched = logsOf(camp) < BIG_LOG_AT ? 0 : shovel === "wide" ? 2 : 1;
  const bridge = shovel === "stream" || shovel === "wide";
  const spare = fetched - (bridge ? 1 : 0) > 0;
  const burning = guards.fireBurning.test(camp);
  return {
    fetched,
    bridge,
    byPile: spare && !burning,
    leftSeat: spare && burning,
    rightSeat: burning && guards.friendHere.test(camp) && friendHasHerLog(camp),
  };
}

/** She can fetch her log from the forest while she is here, a fire burns and the forest is in reach. */
const canFetch = (camp: Camp) =>
  guards.friendHere.test(camp) &&
  guards.fireBurning.test(camp) &&
  guards.forestReachable.test(camp);

/**
 * Every camp the game has shown on the way to `camp`, each transition of each turn included, in
 * the order the turns made them. A camp part-way through a turn has its pressed item started but
 * not yet in `placed`, and that turn is followed only as far as `camp`.
 */
function history(camp: Camp): Camp[] {
  const shown: Camp[] = [];
  const follow = (from: Camp, item: Item, upTo?: Camp) => {
    const turn = press(from, item);
    let at = from;
    for (const transition of turn.lastTurn) {
      at = apply(at, transition);
      shown.push(at);
      if (upTo && JSON.stringify(at.items) === JSON.stringify(upTo.items)) return;
    }
  };
  camp.placed.forEach((item, turn) => follow(play(camp.placed.slice(0, turn)), item));
  const pressed = ITEMS.find(
    (item) => !camp.placed.includes(item) && camp.items[item] !== "unplaced",
  );
  if (pressed) follow(play(camp.placed), pressed, camp);
  return shown;
}

const fetched = new WeakMap<Camp, boolean>();

/** Once she has fetched it, it stays hers, even after the river cuts the forest off. */
function friendHasHerLog(camp: Camp): boolean {
  const known = fetched.get(camp);
  if (known !== undefined) return known;
  const has = canFetch(camp) || history(camp).some(canFetch);
  fetched.set(camp, has);
  return has;
}

/** The second big log is no trip of the axe's, so the pile never gives a log back. */
export function smallLogsOf(camp: Camp): number {
  const logs = logsOf(camp);
  return logs < BIG_LOG_AT ? logs : logs - 1;
}
