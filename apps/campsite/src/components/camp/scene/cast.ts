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
import { type Camp, guards } from "../engine/rules";
import { type GridName, isKnown } from "./grids";
import { CROWD, HOMES, type Point, SCENE, SEATS } from "./layout";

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

export interface Member {
  readonly id: ActorId;
  /** Where it rests: the middle of its feet. */
  readonly at: Point;
  readonly facing: Facing;
  readonly seated: boolean;
  readonly rest: Look;
  /** The animation it loops while it rests, if it does more than hold `rest`. */
  readonly idle?: string;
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

export function holdsGuitar(look: Look): boolean {
  return "frame" in look && look.frame.startsWith("guitar");
}

/** Everyone in the camp, where they rest when nothing is happening. */
export function castOf(camp: Camp): Member[] {
  const { items } = camp;
  const cast: Member[] = [];
  const burning = guards.fireBurning.test(camp);

  if (items.tent !== "unplaced") {
    const jordan = burning
      ? person("jordan", PERSON_ROWS.jordan, SEATS.left[0], "right", true)
      : person("jordan", PERSON_ROWS.jordan, HOMES.jordan, "right");
    cast.push(guards.guitarPlayed.test(camp) ? playing(jordan) : jordan);
  }
  if (guards.friendHere.test(camp)) {
    cast.push(
      burning
        ? person("friend", PERSON_ROWS.friend, SEATS.right[0], "left", true)
        : person("friend", PERSON_ROWS.friend, HOMES.friend, "left"),
    );
  }
  if (burning) {
    const asleep = guards.night.test(camp);
    cast.push({
      id: "cat",
      at: HOMES.cat,
      facing: "right",
      seated: false,
      rest: { grid: asleep ? "catAsleep" : "catSitting" },
      idle: asleep ? "sleep" : undefined,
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
  if (guards.gooseHere.test(camp)) {
    const fed = items.berries !== "goose";
    cast.push({
      id: "goose",
      at: items.berries === "gooseByFire" ? HOMES.gooseByFire : HOMES.goose,
      facing: "left",
      seated: false,
      rest: { grid: fed ? "gooseBerries" : "goose" },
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
      cast.push(person(CROWD_IDS[index], member.row, at, facing, member.seated ?? false));
    });
  }
  return cast;
}
