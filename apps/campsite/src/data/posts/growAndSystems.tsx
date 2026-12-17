// comment-guard: allow (the comments are inside the post's code samples, written for its readers)
import Code from "../../components/blog/Code";
import { DraftNote } from "../../components/blog/DraftNote";
import { GrowTransitions } from "../../components/blog/GrowRules";
import { GrowStates } from "../../components/blog/GrowStates";
import { Island } from "../../components/blog/Island";
import { offsiteLinkProps } from "../../components/blog/offsiteLink";
import { GrowRailway } from "../../components/blog/railway/GrowRailway";
import { PotLine } from "../../components/blog/railway/PotLine";
import { FALLBACK } from "../../components/camp/strings";
import type { Post } from "../../types/post";
import { asset } from "../../utils/assetPath";

const WORLD = `interface World {
  potLevel: number;
  fireLevel: number;
  // ...
  bridgeBuilt: boolean;
}`;

const ADD_ITEM = `function addItem(world: World, item: Item): World {
  const next = { ...world };
  if (item === "pot") next.potLevel = 1;
  if (item === "fire") next.fireLevel = 1;

  if (world.potLevel === 1) next.potLevel = 2; // a vase
  if (next.potLevel === 2 && next.fireLevel === 1) next.potLevel = 5; // on the fire
  if (next.potLevel === 2 && next.fireLevel === 2) next.potLevel = 0; // smashed

  if (next.fireLevel === 1 && next.potLevel !== 5) next.turnsWithoutPot += 1;
  if (next.turnsWithoutPot >= 3) next.fireLevel = 2;
  // ...and the other eight items
  return next;
}`;

const POT_MACHINE = `type Pot = "absent" | "vase" | "onFire" | "tea" | "smashed";
type Fire = "absent" | "small" | "smoulder" | "big";
type Forest = "absent" | "sprout" | "bloom";

interface World {
  readonly pot: Pot;
  readonly fire: Fire;
  readonly forest: Forest;
}

// Transitions the pot can make from each state
type PotMoves = {
  absent: never;
  vase: "onFire" | "smashed";
  onFire: "tea";
  tea: never;
  smashed: never;
};

// A row for every state, and each row can only name a move allowed above.
type Machine<Moves> = {
  [From in keyof Moves]: readonly { to: Moves[From] }[];
};

const pot = {
  absent: [],
  vase: [
    { to: "onFire" },
    { to: "smashed" },
  ],
  onFire: [{ to: "tea" }],
  tea: [],
  smashed: [], // add { to: "vase" } here and the compiler will error
} as const satisfies Machine<PotMoves>;

// return the next state for the Pot
function potReducer(world: World): Pot {
  const [edge] = pot[world.pot];
  return edge ? edge.to : world.pot;
}`;

const POT_GUARDS_DIFF = `+// A guard compares one machine's state. Written as data, so the compiler can read it
+type Guard = { [M in keyof World]: readonly [M, "===" | "!==", World[M]] }[keyof World];
+
 // A row for every state, and each row can only name a move allowed above.
 type Machine<Moves> = {
-  [From in keyof Moves]: readonly { to: Moves[From] }[];
+  [From in keyof Moves]: readonly { to: Moves[From]; guard?: Guard }[];
 };

 const pot = {
   absent: [],
   vase: [
-    { to: "onFire" },
-    { to: "smashed" },
+    { to: "onFire", guard: ["fire", "===", "small"] },
+    { to: "smashed", guard: ["fire", "===", "big"] },
   ],
-  onFire: [{ to: "tea" }],
+  onFire: [{ to: "tea", guard: ["forest", "!==", "absent"] }],
   tea: [],
   smashed: [], // add { to: "vase" } here and the compiler will error
 } as const satisfies Machine<PotMoves>;

+// true if the world passes the guard
+const holds = ([machine, op, state]: Guard, world: World) =>
+  (world[machine] === state) === (op === "===");
+
 // return the next state for the Pot
 function potReducer(world: World): Pot {
-  const [edge] = pot[world.pot];
+  const edge = pot[world.pot].find((e) => !("guard" in e) || holds(e.guard, world));
   return edge ? edge.to : world.pot;
 }`;

const ADD_ITEM_FROM_MACHINES = `function addItem(world: World, item: keyof World): World {
  // activate the new item's machine...
  const placed = { pot: "vase", fire: "small", forest: "sprout" } as const;
  const before: World = { ...world, [item]: placed[item] };
  // ...then move every machine on, each reading the world before any had moved
  return {
    pot: potReducer(before),
    fire: fireReducer(before), // built the same way as potReducer
    forest: forestReducer(before),
  };
}`;

const REACHABLE = `// The fire and forest machines, built the same way as the pot
type FireMoves = { absent: never; small: "smoulder"; smoulder: "big"; big: never };
type ForestMoves = { absent: never; sprout: "bloom"; bloom: never };

const fire = {
  absent: [],
  small: [{ to: "smoulder", guard: ["pot", "!==", "onFire"] }],
  smoulder: [{ to: "big", guard: ["pot", "!==", "onFire"] }],
  big: [],
} as const satisfies Machine<FireMoves>;

const forest = {
  absent: [],
  sprout: [{ to: "bloom" }],
  bloom: [],
} as const satisfies Machine<ForestMoves>;

// typeof turns each machine back into a type. Thanks to as const, that type keeps
// every value: the compiler sees ["pot", "!==", "onFire"], not just string[].
type Machines = { pot: typeof pot; fire: typeof fire; forest: typeof forest };

// holds(), as a type.
// A conditional type, A extends B ? X : Y, is the compiler's if/else, and infer
// pulls a value apart the way destructuring does. So: split the guard into
// [machine, op, state], work out whether the world matches that state, and check
// the answer against the operator. An edge with no guard has nothing to split,
// so it falls through to true.
type Holds<G, W extends World> = G extends readonly [infer M extends keyof World, infer Op, infer At]
  ? (W[M] extends At ? "===" : "!==") extends Op
    ? true
    : false
  : true;

// potReducer's .find(), as a type.
// A tuple splits into [first, ...rest], so this walks the edges one at a time: if
// the first edge's guard holds, its target is the next state; if not, try the rest.
// Out of edges, and the machine stays where it is.
type NextState<Edges, W extends World, At> = Edges extends readonly [infer E, ...infer Rest]
  ? E extends { to: infer To; guard?: infer G }
    ? Holds<G, W> extends true
      ? To
      : NextState<Rest, W, At>
    : never
  : At;

// addItem's return, as a type: every machine steps once, all reading the same world.
// Machines[M][W[M]] is the list of edges out of that machine's current state.
type Tick<W extends World> = {
  [M in keyof World]: NextState<Machines[M][W[M] & keyof Machines[M]], W, W[M]>;
};

// The state each item starts in when it's placed
type Starts = { pot: "vase"; fire: "small"; forest: "sprout" };

// The other kind of move: place an item that isn't on the board yet.
// This builds one new world per item, then [keyof World] gathers them into a union,
// which the compiler reads as "any one of these".
type Placings<W extends World> = {
  [Item in keyof World]: W[Item] extends "absent"
    ? { [M in keyof World]: M extends Item ? Starts[M] : W[M] }
    : never;
}[keyof World];

// The compiler treats a union as a set, and runs a conditional type once per member.
// So hand Moves a set of worlds and it hands back every world one move from any of them.
type Moves<W> = W extends World ? Tick<W> | Placings<W> : never;

// A breadth-first search, run by the compiler.
// Frontier holds the worlds found on the last step, Seen everything found before
// that. Take one move from every world in the frontier, drop (Exclude) the ones
// already seen, and go again with whatever is new. never is the empty set, so once
// a step finds nothing new, Seen holds every world the game can reach.
// The square brackets in [Frontier] stop the compiler running the check per member.
type Reach<Frontier, Seen = never> = [Frontier] extends [never]
  ? Seen
  : Reach<Exclude<Moves<Frontier>, Seen | Frontier>, Seen | Frontier>;

// Start from an empty board
type Reachable = Reach<{ pot: "absent"; fire: "absent"; forest: "absent" }>;

// Three helpers that turn a failed check into a readable error.
// Describe writes each world out as a sentence.
type Describe<W> = W extends World
  ? \`pot \${W["pot"]}, fire \${W["fire"]}, forest \${W["forest"]}\`
  : never;
// None is true for the empty set. Otherwise it wraps what it found, so the error shows it.
type None<T> = [T] extends [never] ? true : { found: T };
// Expect accepts only true. Anything else stops the build.
type Expect<T extends true> = T;

// Every state is reachable: take the reachable states away from all of them, and
// nothing should be left.
type EveryPotState = Expect<None<Exclude<Pot, Reachable["pot"]>>>;
type EveryFireState = Expect<None<Exclude<Fire, Reachable["fire"]>>>;
type EveryForestState = Expect<None<Exclude<Forest, Reachable["forest"]>>>;

// The fire never grows under the tea: Extract keeps only the reachable worlds with
// the tea brewing and the fire big, and there shouldn't be any.
type FireUnderTea = Extract<Reachable, { pot: "tea"; fire: "big" }>;
type NoFireUnderTea = Expect<None<Describe<FireUnderTea>>>;`;

const NO_FIRE_UNDER_TEA = `error TS2344: Type '{ found: "pot tea, fire big, forest bloom"; }' does not satisfy the constraint 'true'.`;

const FAST_CHECK_URL =
  "https://medium.com/@joaovitorcoelho10/fast-check-a-comprehensive-guide-to-property-based-testing-2c166a979818";

const SUPPORT_URL = "https://eyezmaze.com/support/index.html";
const GROW_CUBE_URL = "https://www.eyezmaze.com/game/grow_cube/index.html";
const TINY_COMPUTERS_URL = "https://en.wikipedia.org/wiki/Tiny_Computers";

const loadCampGame = () => import("../../components/camp/CampGame");

export const growAndSystems: Post = {
  title: "Sudoku for robots",
  date: "2026-12-02",
  standfirst: "Why I design software as a puzzle with one answer, and let AI solve it.",
  tags: ["creative", "art", "fun"],
  body: (
    <>
      <p>
        My world virtually exploded the day my parents rolled a magical portal, a{" "}
        <a href={TINY_COMPUTERS_URL} {...offsiteLinkProps(TINY_COMPUTERS_URL)}>
          Tiny Computers PC
        </a>
        , into a corner of our dining room. On that day, my plastic brain began devoting neurons to
        memorising behaviours and patterns that would help me build complex clinical trial software
        20 years later.
      </p>
      <p>
        One rainy scottish summer weekend, my internet superhighway spelunking led me to stumble
        upon something that perfectly combined aesthetic and reward:
      </p>
      <figure className="grow-banner">
        <a href={GROW_CUBE_URL} {...offsiteLinkProps(GROW_CUBE_URL)}>
          <picture>
            <source
              media="(prefers-reduced-motion: no-preference)"
              srcSet={asset("images/eyezmaze/grow-cube.gif")}
            />
            <img
              src={asset("images/eyezmaze/grow-cube.webp")}
              alt="The first three turns of GROW Cube in the winning order: a tiny figure lands on a bare brick cube, water spills down one side and pools on top, then seeds spread, a stream cuts across the top and the whole cube turns to grass."
              width={460}
              height={540}
            />
          </picture>
        </a>
        <figcaption>
          <a href={GROW_CUBE_URL} {...offsiteLinkProps(GROW_CUBE_URL)}>
            GROW Cube
          </a>
        </figcaption>
      </figure>
      <p>
        There's wasn't a tutorial, health bar, or even a score. Instead, there were ten items I
        could drop into the world, one at a time, and each click produced a story of success and
        setbacks. Water nurtures grass to grow, flowers blossom into trees, but let the fire burn
        too hot and your ceramic pot shatters. A subtle hint that you had taken a wrong turn.
      </p>
      <p>
        Adults who grew up with On Nakayama's GROW game series gratefully chipped in for his{" "}
        <a href={SUPPORT_URL} {...offsiteLinkProps(SUPPORT_URL)}>
          heart surgery in 2019
        </a>
        . A small ask relative to the inspiration and revelry he gave to the world freely. Thank
        you, On.
      </p>
      <details className="reveal">
        <summary>Spoiler: the winning path</summary>
        <GrowStates />
      </details>

      <h2>So what does this have to do with AI?</h2>
      <p>
        In this brave new world, you could build a game like this in a single prompt. If you try
        that, you'll get something like this:
      </p>
      <p>
        A single object with flags for each items progress, like <code>flowerLevel: 5</code>,{" "}
        <code>bridgeBuilt: true</code>:
      </p>
      <Code code={WORLD} language="ts" />
      <p>
        Each button click will call a function that takes your new item and adds it to the world:
      </p>
      <figure className="formula">
        <code>{"addItem(world, item) -> world"}</code>
      </figure>
      <p>
        Honestly, the control logic inside of that function will not be far off the actual GROW
        implementation. 2000s Flash games weren't exactly famous for their textbook coding
        standards:
      </p>
      <Code code={ADD_ITEM} language="ts" />
      <p>
        It's <i>fine</i>. It <i>works</i>. Some <i>might</i> call it slop, but you have your game.
        and the world keeps turning. If you find a bug, you can ask your favourite bot to fix it and
        it probably will.
      </p>
      <p>
        But <b>you</b> see the fragility of a system like this. For a human to understand this game,
        or even AI, it needs to read every line and assemble an ad-hoc state table just to verify a
        simple statement like "grass will not grow when the water isn't flowing yet". Over a century
        of computer science allowed us to turn our messy human languages into deterministic
        instructions for transistors. Surely there's something in there that can save us from slop?
      </p>
      <p>
        Once you're ready to progress past the prototype, it's time to bring in the big nerdy guns.
      </p>
      <figure className="reaction">
        <picture>
          <source
            media="(prefers-reduced-motion: no-preference)"
            srcSet={asset("images/mathematical.gif")}
          />
          <img
            src={asset("images/mathematical.webp")}
            alt='Finn from Adventure Time riding through space with Princess Bubblegum, punching the air and shouting "Mathematical!"'
            width={500}
            height={281}
            loading="lazy"
          />
        </picture>
      </figure>
      <h3>Step one: define.</h3>
      <p>
        The vase grows with every item added to the world. It can also be destroyed by the fire
        under certain conditions. But it can't both be level 6 <b>and</b> destroyed. So really, it
        can only take a few forms:
      </p>
      <GrowTransitions items={["pot"]} />
      <PotLine />
      <p>
        Each item in the game has it's own set of transitions and states, called a finite state
        machine (FSM). The game state at a given point in time is a list of each item's current
        state. However, our transition table has nothing that would enforce that the pot can only
        boil if the fire is large enough.{" "}
      </p>
      <Code code={POT_MACHINE} language="ts" />
      <h3>Step two: constrain.</h3>
      <p>
        Add in some guard conditions: predicates that determine whether or not a transition is
        available.
      </p>
      <GrowTransitions items={["pot", "fire"]} guards />
      <Code code={POT_GUARDS_DIFF} language="ts" diff />
      <p>
        Add a few more items, and you can see the machine ticking away underneath all the whimsical
        stories:
      </p>
      <GrowRailway />
      <GrowTransitions guards />
      <p>
        We can then map our states, transitions, and guards compiler do the rest of the work. For
        each call to <code>addItem</code>, we can activate it's FSM, and for each state machine tell
        it to transition to the next available state.
      </p>
      <Code code={ADD_ITEM_FROM_MACHINES} language="ts" />
      <h3>Step three: prove.</h3>
      <p>
        The guards are plain data, so the compiler can run the same rules the reducers do. Start
        from an empty board, try every placement and every tick, and keep going until no new world
        turns up. Then ask two things of the result: is every state reachable, and does the fire
        ever grow while the tea is brewing?
      </p>
      <Code code={REACHABLE} language="ts" />
      <p>
        Every state turns out to be reachable. The last check fails, and the compiler names the
        world that breaks it:
      </p>
      <Code code={NO_FIRE_UNDER_TEA} language="plain" />
      <p>
        Once the tea is brewing, the pot is no longer on the fire, so the fire's guard lets it grow.
        One more tick after the winning move and the fire is big, with the tea still on it. Nobody
        had to play the game to find that.
      </p>
      <p>
        This works because the game is tiny. Every item multiplies the number of worlds, and the
        compiler has to visit each one on every build. A middle ground is property-based testing
        with a library like{" "}
        <a href={FAST_CHECK_URL} {...offsiteLinkProps(FAST_CHECK_URL)}>
          fast-check
        </a>
        : generate random placement orders, play each one through <code>addItem</code>, and assert
        the same invariant on every world along the way. It can't prove the bad world never happens,
        but it can find one in a test run instead of a type-check.
      </p>
      <DraftNote section="7, edge cases become product questions">
        The river cut off the path to the log (shovel before axe), and the rules caught it; the
        closing joke needs this story. At work, each impossible combination is a "what if this
        happens?" to ask before users find it in production. Hinge out: now hand the puzzle to a
        machine.
      </DraftNote>
      <DraftNote section="8, AI as the solver">
        The types and the exhaustive test are the puzzle's rules. An AI edit that adds a state or a
        surprise ending fails the build. "Sudoku for robots" pays off here. Hinge out: "So I built
        one."
      </DraftNote>
      <p>
        And a system that can be exhaustively validated is one that AI can be trusted to build on
        without adding a surprise ending to your puzzle.
      </p>
      <DraftNote section="9, GROW Camping">
        Built exactly this way. The light modifications are the worked example: a new item or edge,
        and what the tests said about it. Hinge out: play it, then the closing line.
      </DraftNote>
      <Island
        load={loadCampGame}
        fallback={
          <p>
            <em>{FALLBACK}</em>
          </p>
        }
      />
      <p>
        Life, sadly, is not a finite state machine. Nobody has proven the best order, and I've
        definitely pressed the shovel before the axe a few times. Thank you, On, for teaching me to
        keep clicking anyway.
      </p>
    </>
  ),
};
