// comment-guard: allow (the comments are inside the post's code samples, written for its readers)
import Code from "../../components/blog/Code";
import { GrowTransitions } from "../../components/blog/GrowRules";
import { GrowStates } from "../../components/blog/GrowStates";
import { Island } from "../../components/blog/Island";
import { JumpLink, JumpTarget } from "../../components/blog/JumpLink";
import { MilkJoke } from "../../components/blog/MilkJoke";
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

const POT_TYPE_ERRORS = `vase: [
  { to: "tea" }, // Type '"tea"' is not assignable to type '"onFire" | "smashed"'.
  { to: "smashed", guard: ["fire", "===", "tea"] }, // Type '"tea"' is not assignable to type 'Fire'.
],`;

const REACHABLE_RULES = `// The fire and forest machines, built the same way as the pot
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
type Moves<W> = W extends World ? Tick<W> | Placings<W> : never;`;

const REACHABLE_SEARCH = `// A breadth-first search, run by the compiler.
// Frontier holds the worlds found on the last step, Seen everything found before
// that. Take one move from every world in the frontier, drop (Exclude) the ones
// already seen, and go again with whatever is new. never is the empty set, so once
// a step finds nothing new, Seen holds every world the game can reach.
// The square brackets in [Frontier] stop the compiler running the check per member.
type Reach<Frontier, Seen = never> = [Frontier] extends [never]
  ? Seen
  : Reach<Exclude<Moves<Frontier>, Seen | Frontier>, Seen | Frontier>;

// Start from an empty board
type Reachable = Reach<{ pot: "absent"; fire: "absent"; forest: "absent" }>;`;

const REACHABLE_CHECKS = `// Three helpers that turn a failed check into a readable error.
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
        One rainy Scottish summer weekend, my internet superhighway spelunking led me to stumble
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
        There wasn't a tutorial, health bar, or even a score. Instead, there were ten items I could
        drop into the world, one at a time, and each click produced a story of success and setbacks.
        Water nurtures grass to grow, flowers blossom into trees, but let the fire burn too hot and
        your ceramic pot shatters. A subtle hint that you had taken a wrong turn.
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
        A single object with flags for each item's progress, like <code>flowerLevel: 5</code>,{" "}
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
        It's <i>fine</i>. It <i>works</i>. Some <i>might</i> call it slop, but you have your game,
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
        Each item in the game has its own set of transitions and states, called a finite state
        machine (FSM). The game state at a given point in time is a list of each item's current
        state. However, our transition table has nothing that would enforce that the pot can only
        boil if the fire is large enough.
      </p>
      <Code code={POT_MACHINE} language="ts" />
      <h3>Step two: constrain.</h3>
      <p>
        Add in some guard conditions: predicates that determine whether or not a transition is
        available.
      </p>
      <GrowTransitions items={["pot", "fire"]} guards />
      <p>
        In code, our Guard type is a map of item states, and the expression that must be true for a
        transition to be available.
      </p>
      <Code code={POT_GUARDS_DIFF} language="ts" diff />
      <p>
        Add a few more items, and you can see the machine ticking away underneath all the whimsical
        stories:
      </p>
      <JumpTarget id="interactive-machine">
        <GrowRailway />
      </JumpTarget>
      <GrowTransitions guards />
      <p>
        For each call to <code>addItem</code>, we tell each active state machine to transition to
        the next available state after evaluating its guard conditions.
      </p>
      <Code code={ADD_ITEM_FROM_MACHINES} language="ts" />
      <h3>Step three: prove.</h3>
      <p>Our system is strongly typed, and will never allow us to write something like:</p>
      <Code code={POT_TYPE_ERRORS} language="ts" />
      <p>
        This compiler-level slap on the wrist is very effective at keeping AI from accidentally
        adding <i>unintended features</i>. But our machine might still surprise us: what if there
        are unwanted transitions we didn't realise we enabled? For example, does the fire ever grow
        whilst the tea is brewing on top of it?
      </p>
      <p>
        To put it in terms the compiler will understand - from the set of all possible combinations
        of states, does <b>this</b> particular state exist? We can set this up in three steps:
      </p>
      <h3>1. Teach the compiler the rules: every machine, and what one move does to a world.</h3>
      <Code code={REACHABLE_RULES} language="ts" />
      <h3>
        2. Starting from an empty board, take every possible move until no new world turns up.
      </h3>
      <Code code={REACHABLE_SEARCH} language="ts" />
      <h3>3. Assert that the bad world isn't among them.</h3>
      <Code code={REACHABLE_CHECKS} language="ts" />
      <p>
        Run that through <code>tsc</code> and you'll see:
      </p>
      <Code code={NO_FIRE_UNDER_TEA} language="plain" />
      <p>
        If you spotted this from the{" "}
        <JumpLink to="interactive-machine">interactive machine</JumpLink> earlier, well done! If you
        reach the point that the tea is brewing, there are no more items to add, so with the current
        orchestration in <code>addItem</code>, our problematic state would never be reached. But
        this code is one bad refactor away from triggering that transition.
      </p>
      <p>
        This edge case in a real-world system could map to a serious outage, to flight tickets being
        stuck in an unprocessable limbo, or power line infrastructure alerts not reaching the right
        handler. A unit test simply couldn't tell you this was possible, but the compiler lets you
        know as soon as you hit save.
      </p>
      <figure className="reaction">
        <picture>
          <source
            media="(prefers-reduced-motion: no-preference)"
            srcSet={asset("images/power-of-math-animated.webp")}
          />
          <img
            src={asset("images/power-of-math.webp")}
            alt='Ensign Tilly and Paul Stamets from Star Trek: Discovery grinning on the bridge, captioned "This is the power of math, people."'
            width={498}
            height={242}
            loading="lazy"
          />
        </picture>
      </figure>
      <p>
        On the other hand, this is only realistic because our game is tiny. Every item multiplies
        the number of possible states, and the compiler still has to visit each combination on every
        build. A middle ground is property-based testing with a library like{" "}
        <a href={FAST_CHECK_URL} {...offsiteLinkProps(FAST_CHECK_URL)}>
          fast-check
        </a>
        : generate random placement orders, play each one through <code>addItem</code>, and assert
        the same invariant on every world along the way. It can't prove the bad world never happens,
        but it can find one in a test run instead of a type-check. It's the
        one-million-monkeys-on-typewriters approach to testing. Not exhaustive, but probably good
        enough for medium-to-low risk systems.
      </p>
      <p>
        What hasn't changed with AI: <b>you still need to know what you want your code to do</b>.
        After all, your code isn't wrong, it's doing exactly what you told it to do.
      </p>
      <MilkJoke />
      <p>
        But instead of trying to construct all the bad flows imperatively in unit tests, type-based
        assertions allow you to just declare what is good and what is bad: only one traffic light
        should be green at the junction, and you can't brew tea with a shattered pot.
      </p>
      <p>
        Life, sadly, is not a finite state machine. Nobody has proven the best order, and I've
        definitely pressed the fire before the pot a few times. Thank you, On, for teaching me to
        keep clicking anyway.
      </p>
      <JumpTarget id="christmas-bonus">
        <h3 className="centred">🎄🎄🎄Christmas Bonus🎄🎄🎄</h3>
        <p>2026 is coming to an end, and I have so many things to be grateful for:</p>
        <ol>
          <li>
            I'm moving on from my current role after three years of working with a wholesome mix of
            quirky and clever characters, with something exciting and very different lined up.
          </li>
          <li>
            I've married the love of my life, and we're setting off on an adventure to find the
            place we want to call home.
          </li>
          <li>I have fostered friendships that filled this year with whimsy and joy.</li>
        </ol>
        <p>
          So to hopefully share a little of my joy with you, here is my <b>exhaustively</b> verified
          camping puzzle. Have fun!
        </p>
        <Island
          load={loadCampGame}
          fallback={
            <p>
              <em>{FALLBACK}</em>
            </p>
          }
        />
      </JumpTarget>
    </>
  ),
};
