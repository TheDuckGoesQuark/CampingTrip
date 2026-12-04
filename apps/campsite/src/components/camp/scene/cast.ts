import {
  ACTION_ROWS,
  type ActionFrame,
  CAT_FRIEND_ACTIONS,
  FRIEND_ACTIONS,
  JORDAN_ACTIONS,
  MUG_FRAME,
  MUG_ROWS,
  PERSON_FRAMES,
  PERSON_ROWS,
  SEATED_DROP,
  SEATED_FRAME,
  SEATED_ROWS,
} from "../art/people";
import { type Camp, guards, isFinished, ITEMS } from "../engine/rules";
import { type GridName, isKnown } from "./grids";
import { CROWD, HOMES, type Point, SCENE, SEATS } from "./layout";
import { bigLogsOf } from "./logs";

export type ActorId = string;
export type Facing = "left" | "right";

export type Look = { readonly grid: GridName } | { readonly row: number; readonly frame: string };

/** Where a person's frame is: a cell of the people sheet or of the wider actions sheet. */
export interface Cell {
  readonly sheet: "people" | "actions";
  readonly row: number;
  readonly column: number;
  /** How far the head is from where the standing frame has it. */
  readonly head: Point;
}

/** A bout of an idle animation every so often: `for` milliseconds of every `every`. */
export interface Rhythm {
  readonly every: number;
  readonly for: number;
  readonly frameMs?: number;
}

export interface Member {
  readonly id: ActorId;
  /** Where it rests: the middle of its feet. */
  readonly at: Point;
  readonly facing: Facing;
  readonly seated: boolean;
  readonly rest: Look;
  /** The animation it loops while it rests, if it does more than hold `rest`. */
  readonly idle?: string;
  /** When `idle` plays in bouts and not all the time. */
  readonly rhythm?: Rhythm;
  /** The face it wears while it rests, and the share of the time it wears it. */
  readonly mood?: { readonly face: string; readonly share: number };
  /** Its named animations, each a list of frame names: a person's frames, or an animal's grids. */
  readonly animations: Readonly<Record<string, readonly string[]>>;
  readonly row?: number;
}

const CAT_FRIEND = CROWD.find((member) => member.row === PERSON_ROWS.catFriend);

/** The crowd's ids, in the order they arrive: one of them is the cat's friend, `catFriend`. */
export const CROWD_IDS: readonly ActorId[] = CROWD.map((member) =>
  member === CAT_FRIEND ? "catFriend" : member.id,
);

const ACTIONS: Record<number, { row: number; frames: Record<string, readonly ActionFrame[]> }> = {
  [PERSON_ROWS.jordan]: { row: ACTION_ROWS.jordan, frames: JORDAN_ACTIONS },
  [PERSON_ROWS.friend]: { row: ACTION_ROWS.friend, frames: FRIEND_ACTIONS },
  [PERSON_ROWS.catFriend]: { row: ACTION_ROWS.catFriend, frames: CAT_FRIEND_ACTIONS },
};

const CARRIES: Record<number, string> = {
  [PERSON_ROWS.jordan]: "carryLog",
  [PERSON_ROWS.friend]: "carryLights",
};

const LETTERS = "ABCDEFGH";
const NO_OFFSET: Point = { x: 0, y: 0 };

interface Person {
  readonly cells: Readonly<Record<string, Cell>>;
  readonly animations: Readonly<Record<string, readonly string[]>>;
}

function describe(row: number): Person {
  const includes = (rows: readonly number[]) => rows.includes(row);
  const cells: Record<string, Cell> = {};
  const animations: Record<string, readonly string[]> = {
    stand: ["standing"],
    walk: ["walkA", "walkB"],
  };
  PERSON_FRAMES.forEach((frame, column) => {
    cells[frame] = { sheet: "people", row, column, head: NO_OFFSET };
  });
  if (includes(SEATED_ROWS)) {
    cells.seated = { sheet: "people", row, column: SEATED_FRAME, head: { x: 0, y: SEATED_DROP } };
    animations.sit = ["seated"];
  }
  if (includes(MUG_ROWS)) {
    cells.mug = { sheet: "people", row, column: MUG_FRAME, head: NO_OFFSET };
    animations.mug = ["mug"];
  }
  const actions = ACTIONS[row];
  for (const [name, frames] of Object.entries(actions?.frames ?? {})) {
    const names = frames.map((_, index) => `${name}${LETTERS[index]}`);
    frames.forEach(({ column, head }, index) => {
      cells[names[index]] = { sheet: "actions", row: actions.row, column, head };
    });
    animations[name] = names;
  }
  const carry = animations[CARRIES[row]];
  return { cells, animations: carry ? { ...animations, carry } : animations };
}

const people = new Map<number, Person>();

function personOf(row: number): Person {
  const known = people.get(row) ?? describe(row);
  people.set(row, known);
  return known;
}

export function cellOf(row: number, frame: string): Cell | undefined {
  return personOf(row).cells[frame];
}

function has(member: Member, name: string): boolean {
  return member.row === undefined ? isKnown(name) : cellOf(member.row, name) !== undefined;
}

/** The frames of an animation the art can draw, or none: `name` is an animation or one frame. */
export function looksOf(member: Member, name: string): Look[] {
  const { row } = member;
  return (member.animations[name] ?? [name])
    .filter((frame) => has(member, frame))
    .map((frame) => (row === undefined ? { grid: frame } : { row, frame }));
}

function person(id: ActorId, row: number, at: Point, facing: Facing, seated = false): Member {
  const { animations } = personOf(row);
  const standing: Member = {
    id,
    row,
    at,
    facing,
    seated,
    rest: { row, frame: "standing" },
    animations,
  };
  const [sitting] = seated ? looksOf(standing, "sit") : [];
  return sitting ? { ...standing, rest: sitting } : standing;
}

function playing(member: Member): Member {
  const idle = member.seated ? "guitarSeated" : "guitar";
  const [rest] = looksOf(member, idle);
  return rest ? { ...member, rest, idle } : member;
}

/** Standing with what the row's mug frame holds, where the art has one. */
function withMug(member: Member): Member {
  const [rest] = looksOf(member, "mug");
  return rest ? { ...member, rest } : member;
}

// The cat and its friend share a rhythm, so her hand and its purr keep time.
const STROKING: Rhythm = { every: 6400, for: 4600, frameMs: 420 };
const DANCING: Rhythm = { every: 7000, for: 2600, frameMs: 200 };
const HONKING: Rhythm = { every: 5200, for: 700, frameMs: 350 };
const SMILING = { face: "smile", share: 1 };
const SMILING_ON_AND_OFF = { face: "smile", share: 0.6 };

function stroking(member: Member): Member {
  const [rest] = looksOf(member, "strokeSeatedA");
  return rest ? { ...member, rest, idle: "strokeSeated", rhythm: STROKING } : member;
}

export function holdsGuitar(look: Look): boolean {
  return "frame" in look && look.frame.startsWith("guitar");
}

/** The fire the picture shows: one the rules have drowned burns on until the rain that fills the hole. */
export function fireInSight(camp: Camp): boolean {
  const { matches, shovel } = camp.items;
  return guards.fireBurning.test(camp) || (matches === "drowned" && shovel === "bowl");
}

/** Whether anything has been pressed: from then on he is here, and so is his pack. */
export function campStarted({ items }: Camp): boolean {
  return ITEMS.some((item) => items[item] !== "unplaced");
}

/** A game over by day with no fire: night falls, and too cold to play he stands by the empty fire spot. */
export function leftInTheCold(camp: Camp): boolean {
  return isFinished(camp) && !guards.night.test(camp) && !fireInSight(camp);
}

export const IN_THE_COLD = {
  player: { x: HOMES.jordan.x + 20, y: HOMES.jordan.y },
  guitar: { x: HOMES.jordan.x + 8, y: HOMES.jordan.y + 2 },
} as const satisfies Record<string, Point>;

/** Everyone in the camp, where they rest when nothing is happening. */
export function castOf(camp: Camp): Member[] {
  const { items } = camp;
  const cast: Member[] = [];
  const burning = fireInSight(camp);
  const gathered = guards.crowdHere.test(camp);
  const seats = bigLogsOf(camp);
  const cold = leftInTheCold(camp);

  if (campStarted(camp)) {
    const jordan = cold
      ? person("jordan", PERSON_ROWS.jordan, IN_THE_COLD.player, "right")
      : seats.leftSeat
        ? person("jordan", PERSON_ROWS.jordan, SEATS.left[0], "right", true)
        : person("jordan", PERSON_ROWS.jordan, HOMES.jordan, "right");
    const player = guards.guitarPlayed.test(camp) && !cold ? playing(jordan) : jordan;
    cast.push(gathered ? { ...player, mood: SMILING } : player);
  }
  if (guards.friendHere.test(camp)) {
    if (gathered)
      cast.push({
        ...person("friend", PERSON_ROWS.friend, SEATS.left[1], "right", true),
        mood: SMILING,
      });
    else if (seats.rightSeat)
      cast.push(person("friend", PERSON_ROWS.friend, SEATS.right[0], "left", true));
    else cast.push(person("friend", PERSON_ROWS.friend, HOMES.friend, "left"));
  }
  if (burning) {
    // Nobody sleeps through the gathering: the cat sits up by its friend to be stroked.
    const asleep = guards.night.test(camp) && !gathered;
    cast.push({
      id: "cat",
      at: gathered ? HOMES.catStroked : HOMES.cat,
      facing: gathered ? "left" : "right",
      seated: false,
      rest: { grid: asleep ? "catAsleep" : "catSitting" },
      idle: gathered ? "stroked" : asleep ? "sleep" : undefined,
      rhythm: gathered ? STROKING : undefined,
      animations: {
        walk: ["catWalkA", "catWalkB"],
        run: ["catRunA", "catRunB"],
        sit: ["catSitting"],
        sleep: ["catAsleep", "catAsleepB"],
        blink: ["catSitBlink"],
        tail: ["catSitTailB", "catSitting"],
        greet: ["catGreetA", "catGreetB"],
        alarmed: ["catAlarmedA", "catAlarmedB"],
        eat: ["catEatA", "catEatB"],
        stroked: ["catStrokedA", "catStrokedB"],
        stretch: ["catStretch"],
      },
    });
  }
  const onGuard = items.berries === "guarding";
  if (guards.gooseHere.test(camp) || onGuard) {
    const fed = items.berries !== "goose" && !onGuard;
    const byFire = gathered || items.berries === "gooseByFire";
    cast.push({
      id: "goose",
      // The music brings it to the fire, fish or no fish.
      at: onGuard ? HOMES.gooseOnGuard : byFire ? HOMES.gooseByFire : HOMES.goose,
      facing: "left",
      seated: false,
      rest: { grid: fed ? "gooseBerries" : "goose" },
      idle: gathered ? "dance" : onGuard ? "honk" : undefined,
      rhythm: gathered ? DANCING : onGuard ? HONKING : undefined,
      animations: {
        walk: fed ? ["gooseBerriesWalkA", "gooseBerriesWalkB"] : ["gooseWalkA", "gooseWalkB"],
        carry: ["gooseFishWalkA", "gooseFishWalkB"],
        look: ["gooseIdleB"],
        honk: ["gooseHonkA", "gooseHonkB"],
        dance: ["gooseDanceA", "gooseDanceB", "gooseDanceC", "gooseDanceD"],
        catch: ["gooseCatchA", "gooseCatchB", "gooseCatchC"],
        flee: ["gooseFleeA", "gooseFleeB"],
      },
    });
  }
  if (guards.crowdHere.test(camp)) {
    CROWD.forEach((member, index) => {
      const facing = member.x > SCENE.width / 2 ? "left" : "right";
      const at = { x: member.x, y: member.y };
      const id = CROWD_IDS[index];
      const resting = person(id, member.row, at, facing, member.seated ?? false);
      const posed =
        id === "catFriend" ? stroking(resting) : member.mug ? withMug(resting) : resting;
      cast.push({ ...posed, mood: SMILING_ON_AND_OFF });
    });
  }
  return cast;
}
