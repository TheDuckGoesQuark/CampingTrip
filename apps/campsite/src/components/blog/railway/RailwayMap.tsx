import { useId, useState } from "react";

import { asset } from "../../../utils/assetPath";
import {
  edgesOf,
  expressionOf,
  holds,
  isDeadEnd,
  type Move,
  nameOf,
  type Station,
  type Train,
  type World,
} from "./railway";

import styles from "./RailwayMap.module.css";

type Point = readonly [x: number, y: number];

const AT: { readonly [T in Train]: Record<Station<T>, Point> } = {
  pot: {
    absent: [44, 170],
    vase: [150, 170],
    onFire: [360, 100],
    tea: [575, 100],
    smashed: [575, 230],
  },
  fire: {
    absent: [44, 410],
    small: [150, 410],
    smoulder: [360, 410],
    big: [575, 410],
  },
  forest: {
    absent: [44, 580],
    sprout: [150, 580],
    bloom: [575, 580],
  },
};

const at = (train: Train, station: string): Point => (AT[train] as Record<string, Point>)[station];

export const ROUTES: Record<string, string> = {
  "pot:absent->vase": "M44 170 H150",
  "pot:vase->onFire": "M150 170 H200 C250 170 270 100 320 100 H360",
  "pot:onFire->tea": "M360 100 H575",
  "pot:vase->smashed": "M150 170 H200 C250 170 270 230 320 230 H575",
  "fire:absent->small": "M44 410 H150",
  "fire:small->smoulder": "M150 410 H360",
  "fire:smoulder->big": "M360 410 H575",
  "forest:absent->sprout": "M44 580 H150",
  "forest:sprout->bloom": "M150 580 H575",
};

export const routeKey = (move: Pick<Move, "train" | "from" | "to">): string =>
  `${move.train}:${move.from}->${move.to}`;

const rideClass = (key: string) => `railway-ride-${key.replace(/[^a-zA-Z]+/g, "-")}`;
const arriveClass = (key: string) => `railway-arrive-${key.replace(/[^a-zA-Z]+/g, "-")}`;

const ROUTE_CSS = Object.entries(ROUTES)
  .map(
    ([key, d]) =>
      `.${rideClass(key)}{--ride:path("${d}")}.${arriveClass(key)}{--arrive:path("${d}")}`,
  )
  .join("");

const WIDTH = 640;
const SPACE_ABOVE = 100;
const SPACE_BELOW = 44;
const RING = 24;

interface Signal {
  readonly train: Train;
  readonly at: string;
  readonly lamp: Point;
  readonly reads: readonly Train[];
}

function signalsOf(train: Train): Signal[] {
  const stations = [...new Set(edgesOf(train).map((e) => e.from))];
  return stations.flatMap((station) => {
    const reads = new Set(
      edgesOf(train)
        .filter((e) => e.from === station)
        .flatMap((e) => e.when?.reads ?? []),
    );
    if (reads.size === 0) return [];
    const [x, y] = at(train, station);
    return [{ train, at: station, lamp: [x + 50, y - 42], reads: [...reads] }];
  });
}

type Aspect = "go" | "stop" | "wait" | "off";

function aspectOf(signal: Signal, seen: World | undefined, moves: readonly Move[]): Aspect {
  if (seen?.[signal.train] !== signal.at) return "off";
  const move = moves.find((m) => m.train === signal.train && m.from === signal.at);
  if (!move) return "wait";
  return isDeadEnd(signal.train, move.to) ? "stop" : "go";
}

const keyOf = (signal: Signal) => `${signal.train}:${signal.at}`;

const CHAR = 7.8;
const PAD = 8;
const LINE = 20;

function Tooltip({ signal, world }: { signal: Signal; world: World }) {
  const rows = edgesOf(signal.train)
    .filter((e) => e.from === signal.at && e.when)
    .map((e) => ({ expression: expressionOf(e.when!), on: holds(e.when!, world) }));
  const width = (Math.max(...rows.map((r) => r.expression.length)) + 7) * CHAR + PAD * 2;
  const height = rows.length * LINE + PAD;
  const [lx, ly] = signal.lamp;
  const x = Math.min(Math.max(lx - width / 2, 4), WIDTH - 4 - width);
  const y = ly - 14 - height;
  return (
    <g className={styles.tooltip}>
      <rect x={x} y={y} width={width} height={height} rx={4} className={styles.tip} />
      {rows.map((row, i) => (
        <g key={row.expression}>
          <text x={x + PAD} y={y + PAD / 2 + LINE * (i + 0.75)} className={styles.expression}>
            {row.expression}
          </text>
          <text
            x={x + width - PAD}
            y={y + PAD / 2 + LINE * (i + 0.75)}
            className={`${styles.verdict} ${row.on ? styles.true : styles.false}`}
          >
            {String(row.on)}
          </text>
        </g>
      ))}
    </g>
  );
}

function wire([x, y]: Point, [tx, ty]: Point) {
  const length = Math.hypot(tx - x, ty - y);
  const reach = Math.max(0, length - RING) / length;
  return { x1: x, y1: y, x2: x + (tx - x) * reach, y2: y + (ty - y) * reach };
}

function TrainCar({
  item,
  rest: [x, y],
  legs,
  held,
  parked,
}: {
  item: Train;
  rest: Point;
  legs: readonly string[];
  held: boolean;
  parked: boolean;
}) {
  const ride = legs.at(-1);
  const arrive = legs.length > 1 ? legs[0] : undefined;
  const motion = !ride
    ? ""
    : arrive
      ? `${styles.twoLegs} ${rideClass(ride)} ${arriveClass(arrive)}`
      : `${held ? styles.held : styles.riding} ${rideClass(ride)}`;
  return (
    <g
      className={`${styles.train} ${motion} ${parked ? styles.parked : ""}`}
      transform={`translate(${x} ${y})`}
    >
      <rect x={-18} y={-11} width={36} height={22} rx={7} className={styles.car} />
      <image
        href={asset(`images/eyezmaze/items/${item}.png`)}
        x={-8}
        y={-8}
        width={16}
        height={16}
        className={styles.sprite}
      />
    </g>
  );
}

export interface RailwayMapProps {
  trains: readonly Train[];
  world: World;
  legs?: readonly Move[];
  signals?: boolean;
  seen?: World;
}

const NO_LEGS: readonly Move[] = [];

export function RailwayMap({
  trains,
  world,
  legs = NO_LEGS,
  signals = false,
  seen,
}: RailwayMapProps) {
  const ys = trains.flatMap((train) => Object.values(AT[train]).map(([, y]) => y));
  const top = Math.min(...ys) - SPACE_ABOVE;
  const height = Math.max(...ys) + SPACE_BELOW - top;

  const routes = Object.entries(ROUTES).filter(([key]) =>
    trains.some((t) => key.startsWith(`${t}:`)),
  );
  const ridden = new Set(legs.map(routeKey));
  const arriving = legs.some((leg) => leg.from === "absent");

  const [hovered, setHovered] = useState<string>();
  const lit = (signals ? trains.flatMap(signalsOf) : []).map((signal) => ({
    signal,
    aspect: aspectOf(signal, seen, legs),
  }));
  const pointedAt = lit.find(({ signal }) => keyOf(signal) === hovered)?.signal;
  const reading = (signal: Signal, from: World) =>
    signal.reads.map((train) => ({ signal, train, stop: at(train, from[train]) }));
  const read = pointedAt
    ? reading(pointedAt, world)
    : seen === undefined
      ? []
      : lit.filter(({ aspect }) => aspect !== "off").flatMap(({ signal }) => reading(signal, seen));

  const summaryId = useId();
  const summary = trains.map((t) => `${t}: ${nameOf(t, world[t])}`).join("; ");

  return (
    <svg
      viewBox={`0 ${top} ${WIDTH} ${height}`}
      className={styles.map}
      role="img"
      aria-label="A railway map of the items' states"
      aria-describedby={summaryId}
    >
      <desc id={summaryId}>{summary}</desc>
      <style>{ROUTE_CSS}</style>
      {routes.map(([key, d]) => (
        <path key={key} d={d} className={styles.sleepers} />
      ))}
      {routes.map(([key, d]) => (
        <path key={key} d={d} className={styles.rails} />
      ))}
      {/* Over every other rail, so a ridden route keeps its colour where it shares track. */}
      {routes
        .filter(([key]) => ridden.has(key))
        .map(([key, d]) => (
          <path key={key} d={d} className={`${styles.rails} ${styles.ridden}`} />
        ))}
      {routes.map(([key, d]) => (
        <path key={key} d={d} className={styles.gauge} />
      ))}

      {trains.map((train) => {
        const [x, y] = AT[train].absent;
        return <path key={train} d={`M${x - 22} ${y - 9} V${y + 9}`} className={styles.depot} />;
      })}

      {trains.flatMap((train) =>
        Object.entries(AT[train])
          .filter(([name]) => name !== "absent")
          .map(([name, [x, y]]) => (
            <g key={`${train}:${name}`}>
              <circle cx={x} cy={y} r={8} className={styles.station} />
              <image
                href={asset(`images/eyezmaze/stations/${train}-${name}.png`)}
                x={x - 25}
                y={y - 96}
                width={50}
                height={70}
                className={`${styles.sprite} ${world[train] === name ? styles.here : styles.away}`}
              />
              <text x={x} y={y + 34} className={styles.name}>
                {nameOf(train, name)}
              </text>
            </g>
          )),
      )}

      {read.map(({ signal, train, stop }) => (
        <g key={`${signal.train}:${signal.at}:${train}`}>
          <line {...wire(signal.lamp, stop)} className={styles.wire} />
          <circle cx={stop[0]} cy={stop[1]} r={RING} className={styles.read} />
        </g>
      ))}
      {lit.map(({ signal, aspect }) => {
        const [x, y] = signal.lamp;
        return (
          <g
            key={keyOf(signal)}
            className={styles.signal}
            onPointerEnter={() => setHovered(keyOf(signal))}
            onPointerLeave={() => setHovered(undefined)}
          >
            <line x1={x} y1={y} x2={x} y2={y + 26} className={styles.post} />
            <circle cx={x} cy={y} r={7} className={`${styles.lamp} ${styles[aspect]}`} />
          </g>
        );
      })}
      {pointedAt && <Tooltip signal={pointedAt} world={world} />}

      {trains.map((train) => {
        const mine = legs.filter((leg) => leg.train === train);
        const keys = mine.map(routeKey);
        return (
          <TrainCar
            // A new ride is a new element: a CSS animation only starts on one.
            key={`${train}:${keys.join()}`}
            item={train}
            rest={at(train, world[train])}
            legs={keys}
            held={arriving && mine.every((leg) => leg.from !== "absent")}
            parked={world[train] === "absent"}
          />
        );
      })}
    </svg>
  );
}
