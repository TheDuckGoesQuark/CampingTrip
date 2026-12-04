import type { Ending, Item, StateOf } from "./engine/rules";

export const TITLE = "Make camp";
export const INTRO = "Eight things, each used once. The order is everything.";
export const FALLBACK = "There's a small camp game here. It only runs with JavaScript on.";
export const SCENE_LABEL = "A pixel-art clearing at the edge of a forest";
export const START_PROMPT = "An empty clearing.";
export const RESTART = "Start again";
export const SKIP = "Skip";
export const NOT_FOUND = "Not found yet";
export const MAX = "MAX";
export const ENDINGS_TITLE = "Endings found";
export const UNKNOWN_ENDING = "???";

export function levelOutOf(value: number, max: number): string {
  return `Level ${value} of ${max}`;
}

export function foundCount(found: number, total: number): string {
  return `${found} of ${total}`;
}

export const BUTTONS: Record<Item, string> = {
  tent: "Tent",
  axe: "Axe",
  shovel: "Shovel",
  matches: "Matches",
  berries: "Berries",
  lights: "Lights",
  moka: "Moka",
  guitar: "Guitar",
};

type Sentences = {
  readonly [I in Item]: { readonly [S in Exclude<StateOf<I>, "unplaced">]: string };
};

export const SENTENCES: Sentences = {
  tent: {
    pitched: "You pitch the tent.",
    circle: "With a fire, the tent is a camp.",
    twoTents: "A second tent goes up beside yours.",
    full: "The camp is full.",
  },
  axe: {
    waiting: "The axe waits for a camp.",
    idle: "The forest is out of reach. The axe lies unused.",
    log1: "You bring a log back from the forest.",
    log2: "You bring back another log.",
    log3: "You bring back a third log.",
    log4: "You drag back a big log.",
    log5: "You bring back another log.",
    log6: "You bring back another log.",
    log7: "The wood pile is as high as it goes.",
  },
  shovel: {
    waiting: "The shovel waits for a camp.",
    bowl: "You dig a bowl in the ground.",
    pond: "The bowl fills into a pond.",
    stream: "The pond runs into a stream. The big log bridges it.",
    wide: "The stream widens under the bridge.",
    strandedStream: "The pond runs into a stream. Nothing bridges it, and the forest is cut off.",
    strandedWide: "The stream widens. The forest is further off than ever.",
  },
  matches: {
    waiting: "The matches wait for a camp.",
    spent: "The match flares and dies. There was nothing to light.",
    drowned: "The rain puts the small fire out.",
    lit: "The logs catch. A cat turns up to sit by the fire.",
    litWithGuitar: "With no logs, you light the guitar. A cat turns up to sit by the fire.",
    night: "Night falls.",
    large: "The fire grows large.",
    cooking: "A pot goes on the fire.",
    feast: "The food is ready.",
  },
  berries: {
    waiting: "The berries wait for a camp.",
    out: "You put out a pile of berries.",
    shrivelled: "Nobody comes for the berries. They shrivel.",
    goose: "A goose walks in from the water.",
    gooseBerries: "The goose takes the berries.",
    chased: "The cat chases the goose out of the camp.",
    guarding: "The goose follows you over the bridge and chases you out of the forest.",
    gooseByFire: "The goose catches a fish for the cat, and settles by the fire.",
  },
  lights: {
    waiting: "The fairy lights wait for a camp.",
    dormant: "The fairy lights sit in a heap. It is too bright for them.",
    alone: "You string the lights on your own tent.",
    burnt: "Sparks from the fire burn the string.",
    held: "A friend arrives to hold the other end of the lights.",
    strung: "The lights come on between the two tents.",
    everywhere: "The lights go right round the camp.",
  },
  moka: {
    waiting: "The moka pot waits for a camp.",
    unlit: "The moka pot sits cold.",
    scorched: "With no water, the moka pot scorches.",
    fresh: "Fresh coffee steams on the fire.",
    stale: "Nobody drinks the coffee. It goes stale.",
    shared: "The coffee goes round.",
  },
  guitar: {
    waiting: "The guitar waits for a camp.",
    sad: "You play to nobody.",
    heard: "You play, and someone listens.",
    shared: "You play for a friend, with something to share.",
    gathering: "You play, and everyone comes.",
    burnt: "The guitar burns.",
  },
};

export const ENDINGS: Record<Ending, { readonly name: string; readonly description: string }> = {
  gathering: {
    name: "The gathering",
    description: "Everyone came, and everything was at its best.",
  },
  burntGuitar: {
    name: "The burnt guitar",
    description: "The guitar went on the fire.",
  },
  stranded: {
    name: "Stranded",
    description: "The stream cut the camp off from the forest.",
  },
  coldNight: {
    name: "The cold night",
    description: "The fire went out, or never caught.",
  },
  goose: {
    name: "Just the goose",
    description: "A goose kept you company, and nobody else did.",
  },
  quiet: {
    name: "A quiet camp",
    description: "A fine night. It could have been more.",
  },
};
