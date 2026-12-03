import { type Camp, guards, logsOf } from "../engine/rules";

const BIG_LOG_AT = 4;

export interface BigLogs {
  /** How many the player has carried out of the forest. */
  readonly fetched: number;
  readonly bridge: boolean;
  /** Scenery `bigLog`: his spare, while no fire burns. */
  readonly byPile: boolean;
  /** Scenery `seat0`: his spare, by a burning fire. */
  readonly leftSeat: boolean;
  /** Scenery `seat1`, which the friend brings. */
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
    rightSeat: burning && guards.friendHere.test(camp),
  };
}

/** The second big log is no trip of the axe's, so the pile never gives a log back. */
export function smallLogsOf(camp: Camp): number {
  const logs = logsOf(camp);
  return logs < BIG_LOG_AT ? logs : logs - 1;
}
