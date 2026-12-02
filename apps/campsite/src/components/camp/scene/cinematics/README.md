# Cinematics

A press of a button is a turn, and a turn is a list of transitions (`{ item, from, to }`),
each of which plays as one cinematic: a short scripted scene between the camp before the
transition and the camp after it. This folder holds the scripts and the engine that plays
them.

## Where things live

- `tent.ts`, `axe.ts`, `shovel.ts`, `matches.ts`, `berries.ts`, `lights.ts`, `moka.ts`,
  `guitar.ts`: the scripts, one file per item. This is where an author works. Each exports
  a list of cinematics, and `index.ts` already collects every file, so adding a cinematic
  never touches another file.
- `steps.ts`: the step vocabulary and the `Cinematic` type.
- `evaluate.ts`: `compile(script, before, after)` lays a script out in time and gives its
  `duration`; `stagingAt(compiled, time)` says who and what is where at that instant. Both
  are pure. `looseEnds(compiled)` lists what a script leaves out of place.
- `defaults.ts`: what plays for a transition with no script.
- `../cast.ts`: the actors and where each rests for a given camp.
- `../layout.ts`: `SPOTS`, the named places.
- `../grids.ts`: the sprite registry. Any pixel grid exported from a file in `art/` is a
  sprite under its export name; `../placeholders.ts` holds stand-ins under the names the
  art is expected to arrive with, and the art wins once it exists.

## A cinematic

```ts
export const berries: readonly Cinematic<"berries">[] = [
  {
    item: "berries",
    to: "goose",
    when: ({ before }) => before.items.matches !== "unplaced",
    script: seq(/* steps */),
  },
  { item: "berries", to: "goose", script: seq(/* steps */) },
];
```

`item` and `to` key it to a transition. `when` is optional: among the cinematics for one
transition, the first whose `when` holds plays, then the one with no `when`, then the
default. `when` is given `before` (the camp on screen as the cinematic starts), `after`
(the camp once the transition has happened) and `turnStart` (the camp before the press,
without the earlier transitions of the same turn).

A script is plain data built from the functions in `steps.ts`. It must not read the clock
or anything random: the same script, camps and time always give the same picture.

## Actors and where they rest

| id              | who                                                          | rests                                                      |
| --------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| `jordan`        | the player                                                   | by his tent, or on the left sitting log once a fire burns  |
| `friend`        | the friend                                                   | by her tent, or on the right sitting log once a fire burns |
| `cat`           | the cat                                                      | in front of the fire, asleep at night                      |
| `goose`         | the goose                                                    | by the berries, then in front of the fire                  |
| `crowd0` and up | the crowd (`CROWD_IDS`)                                      | round the camp                                             |
| `catFriend`     | the cat's friend, one of the crowd and listed in `CROWD_IDS` | with the crowd                                             |

The gathering rearranges them: the friend stands by the right log with a mug, the cat's friend
has her seat with the cat beside her, and the goose is at the fire whatever the berries came to.

`castOf(camp)` in `../cast.ts` is the source of truth. An actor in neither camp of a
transition cannot be scripted in it.

A cinematic starts from the resting places of `before` and must end on those of `after`:
when it finishes, the game draws the idle camp, and anyone left somewhere else jumps. Walk
everyone `"home"` at the end. An actor the script never mentions needs nothing: it rests
where the picture on screen has it.

An actor who is in `after` but not in `before` waits out of sight until its first step. If
that step is a walk, it walks in from just past the nearer edge of the scene, level with
where it is going. To start it somewhere else, `enter` it there first.

## Places

A step that takes a place accepts any of:

- a point in art pixels, `{ x: 96, y: 104 }`. The scene is `SCENE` wide and tall, with
  the origin top left. A person is placed by the middle of their feet;
- a name from `SPOTS` in `../layout.ts`, such as `"fire"`, `"pile"`, `"forest"`,
  `"forestPath"`, `"byPile"`;
- `"home"`: where the stepping actor rests after the transition;
- `"was"`: where it rested before;
- `"offstage"`: just past the nearer edge, level with the actor;
- `{ rest: "cat", dx: -12 }`: another actor's resting place after the transition, offset;
- `{ by: "goose", dx: 8 }`: wherever that actor or prop is when the step starts, offset.

Positions are followed through the script in the order it is written, so inside a `par`
keep each actor's walks in one branch.

## Facing

Every sprite is drawn facing right and mirrored to face left. A walk faces the way it
travels, and the actor stays facing that way when the walk ends (a walk straight up or
down keeps the facing it had). `face(actor, "left")` or `face(actor, place)` turns an
actor on the spot, and it stays turned until the next walk or `face`. So an actor who
walks right to a spot and must then work facing left needs a `face` after the walk.

The one exception is a walk that ends where the actor rests: it turns the actor the way
the camp has it resting, and once it has nothing left to do there it takes the look and
the seat the camp gives it.

## Steps

Composition:

| step                     | does                                                     | takes               |
| ------------------------ | -------------------------------------------------------- | ------------------- |
| `seq(...steps)`          | one after another                                        | the sum             |
| `par(...steps)`          | all at once                                              | the longest         |
| `stagger(gap, ...steps)` | all at once, each starting `gap` ms after the one before | until the last ends |
| `wait(ms)`               | nothing                                                  | `ms`                |

Actors:

| step                                          | does                                                              | takes                       |
| --------------------------------------------- | ----------------------------------------------------------------- | --------------------------- |
| `walk(actor, place, { pace, ms })`            | walks there with the walk frames, or the carry frames (see below) | distance over pace, or `ms` |
| `enter(actor, place)`                         | puts an actor on stage at a place                                 | nothing                     |
| `exit(actor)`                                 | takes an actor off stage                                          | nothing                     |
| `face(actor, side or place)`                  | turns it                                                          | nothing                     |
| `animate(actor, name, ms, { frameMs, loop })` | plays a body animation                                            | `ms`                        |
| `express(actor, name)`                        | sets the face until changed; `null` clears it                     | nothing                     |
| `emote(actor, sprite, ms)`                    | shows a bubble above the head                                     | `ms`                        |
| `hop(actor, ms, by)`                          | one jump, `by` pixels high                                        | `ms`                        |
| `shake(actor, ms, by)`                        | side to side                                                      | `ms`                        |
| `lean(actor, ms, by)`                         | out and back; negative `by` leans left                            | `ms`                        |
| `bob(actor, ms, by)`                          | down and up, as if working at something                           | `ms`                        |

Paces are in art pixels a second, from `PACES`: `stroll`, `walk` (the default), `hurry`
and `run`.

An animation name is looked up in the actor's `animations` in `../cast.ts`, and failing
that is taken as a single frame. An animation the art does not have leaves the actor in
its resting look, so a script can name frames before they are drawn.

- Every person has `stand`, `walk` and `sit`. The player, the friend and the cat's friend
  also have each action `art/people.ts` lists for them, under its name there: `axe`,
  `dig`, `crouch`, `setDown`, `wave`, `startled`, `guitar`, `mug` for the player;
  `hangLights`, `clap`, `stir`, `laugh`, `mug` for the friend; `strokeCrouch` and
  `strokeSeated` for the cat's friend. One frame of an action is its name and a letter:
  `axeA`, `axeB`.
- `carry` is the player with a log on his shoulder and the friend with the coil of lights.
  `{ inFrame: true }` on a `carry` step says those frames draw the prop, so the engine
  does not draw it again in the hands. While the prop is held that way, a walk uses the
  carry frames and an actor standing still holds the first of them, so the prop stays in
  sight through a pause. An `animate` shows its own frames instead, so use one that draws
  the prop (`setDown`), or `drop` or `remove` the prop first. An actor with no `carry`
  frames gets the prop drawn in its hands as if `inFrame` were not set.
- The cat has `walk`, `run`, `sit`, `sleep`, `greet`, `alarmed`, `eat`, `stroked` and
  `stretch`; the goose `walk`, `carry` (with a fish), `honk`, `dance`, `catch` and `flee`.

`express` takes a name from `FACE_FRAMES` in `art/people.ts` (`smile`, `talkA`, `laughA`,
`surprised` and the rest); the crowd have only `blink` and `smile`. `emote` takes the name
of a grid in `art/emotes.ts`, such as `emoteHeart` or `emoteExclaim`.

`emote`, `hop`, `shake`, `lean`, `bob` and `animate` each take their time in a sequence.
To have one happen during something else, put the two in a `par`.

Props (anything the script brings into the scene, under an id of its choosing):

| step                                         | does                                               | takes   |
| -------------------------------------------- | -------------------------------------------------- | ------- |
| `spawn(prop, sprite, place, { lit, depth })` | puts a sprite in the scene                         | nothing |
| `carry(actor, prop, sprite, { inFrame })`    | puts it in the actor's hands, creating it if new   | nothing |
| `drop(prop, place)`                          | sets it down there, or at the carrier's feet       | nothing |
| `arc(prop, place, { ms, height })`           | moves it there along an arc; `height: 0` slides it | `ms`    |
| `remove(prop)`                               | takes it out of the scene                          | nothing |

Things are drawn back to front by the row they stand on, so a prop is sorted by the `y` of
its place. `depth` on a `spawn` overrides that row without moving the sprite: give it a
larger number than the feet of whatever the prop must be drawn over (a spark in front of
the fire it sits above), or a smaller one to put it behind. It lasts until the prop is
spawned again.

The picture of the camp:

| step              | does                                                                      | takes   |
| ----------------- | ------------------------------------------------------------------------- | ------- |
| `swap({ blink })` | changes the scenery from `before` to `after`; `blink` flashes what is new | nothing |
| `show(id)`        | draws one thing from the `after` picture ahead of the swap                | nothing |
| `hide(id)`        | stops drawing one thing                                                   | nothing |
| `raise(id, ms)`   | shows one thing from the `after` picture, growing from the ground up      | `ms`    |

Scenery ids are the `id`s `things` and `ground` give in `../scene.ts`: `tent`,
`tentFriend`, `axe`, `fire`, `pot`, `moka`, `pile0a`, `water`, `bridge` and so on. Every
script needs exactly one `swap`, at the moment the camp visibly becomes the new one. Remove
a prop in the same instant as the swap that puts the real thing in its place.

The forest's trees are drawn over anyone whose feet are further up the scene than theirs,
so walking a few pixels above `"forest"` takes an actor out of sight without an `exit`.

## A worked example

Fetching the first log, from `axe.ts`:

```ts
seq(
  show("axe"), // the axe may not be in the picture yet
  walk("jordan", BY_AXE),
  face("jordan", "left"),
  lean("jordan", 400, -2), // reach down for it
  hide("axe"), // the one on the ground goes,
  carry("jordan", "axeInHand", "axe"), // and the same sprite is in his hands
  walk("jordan", "forestPath"),
  walk("jordan", "forest"),
  walk("jordan", IN_THE_TREES, { pace: "stroll" }), // the trees draw over him in there
  wait(300),
  chop,
  chop,
  chop, // a mark flashes at the tree line, three times
  carry("jordan", "newLog", "log", { inFrame: true }), // his carry frames draw the log
  walk("jordan", "forest", { pace: "stroll" }),
  walk("jordan", "forestPath", { pace: "stroll" }),
  walk("jordan", "byPile", { pace: "stroll" }),
  face("jordan", "left"),
  animate("jordan", "setDown", 700, { frameMs: 350, loop: false }),
  swap(), // the picture gains the log on the pile,
  remove("newLog"), // so the one he was holding goes
  par(lean("jordan", 350, -2), arc("axeInHand", "axe", { ms: 350, height: 8 })),
  show("axe"), // and the same for the axe
  remove("axeInHand"),
  par(hop("jordan"), emote("jordan", "emoteHeart", 900)),
  walk("jordan", "home"),
  face("jordan", "right"),
  wait(250),
);
```

`chop` is a small script of its own, `seq(spawn(...), wait(220), remove(...), wait(380))`,
reused three times: any step can be a constant.

## How a turn is played

A press makes one transition for the pressed item and one for each earlier item that
grows. `turnOf` in `../turn.ts` compiles each against the camp it would have had if they
played one after another in that order, so `before`, `after` and `when` mean what they
always did. Then it places them in time:

- The pressed item's cinematic plays first, alone.
- The rest start together as soon as it ends, except that two cinematics with a claim in
  common play in order, the later waiting for the earlier. A cinematic claims every actor
  it moves (`walk`, `enter`, `exit`, `carry`, or a resting place that changes with its
  transition) and every piece of scenery it names in `hide`, `show` or `raise`.
  `claimsOf(compiled)` lists them.
- An actor a cinematic only has react on the spot (`face`, `emote`, `express`, `hop`,
  `shake`, `lean`, `bob`, `animate`) is not claimed. If another cinematic is moving that
  actor at the time, the mover keeps the body and the position, and the reaction adds
  its emote, its expression and its nudge, and its animation only while the mover has
  the actor standing still. Write reactions so that they still read if the actor is
  elsewhere, or move the actor a step to claim it.
- The scene at any instant is one camp: each item shows its new picture from its own
  cinematic's `swap` on, and everyone's staging is drawn over that together.

A gathering is the one exception to the order. When the pressed guitar makes it, the other
cinematics play first, side by side, and the gathering starts when the last of them ends,
from the camp they leave. What the crowd brings with it (the tent's `full`, the moka's
`shared`) plays over the gathering's final seconds and ends with it, so nothing follows.
Both only have actors react, which is what lets them play over it.

To shorten a turn, give work to an actor nobody else is moving: two walks by the player
can never overlap, but his walk and the friend's can.

## What goes on by itself

Outside a script, and under one for anyone it leaves alone, the scene idles from the clock
alone (`../idle.ts`): the fire flickers, water shimmers, people blink, the cat flicks its
tail or breathes in its sleep, the player strums, and fish jump once the river is wide. A
member of the cast can give its idle animation a `rhythm` (bouts of it, with rests between) and
a `mood` (a face it wears on and off): the gathering uses both for the stroking, the sipping, the
goose's dancing and the smiles. A script does not need to keep any of that going, but an actor
it holds in an `animate` is the script's until the animation ends.

## Previewing one cinematic

The game page takes a query parameter that draws a single cinematic as a strip of frames
instead of the game:

```
?camp-strip=tent,axe&beat=0&every=250
```

`camp-strip` is the presses that set the camp up, in order, the last of them being the
turn to show. `beat` picks which of that turn's transitions (the strip lists them with
the times each starts and ends in the turn; the default is the first), and `beat=all`
draws the whole turn as it plays, overlaps and all. `every` is the gap between frames in milliseconds. Above the frames
it says whether the cinematic is written or the default, how long it runs, and any loose
ends.

The dev server can serve stale modules, so preview the built site. From
`apps/campsite`:

```sh
pnpm build
node src/components/camp/scene/cinematics/preview.mjs tent,axe --beat 0 --every 250 --out /tmp/axe-log1.png
```

The script serves `dist` on a fixed port, opens the strip in headless Chromium, prints the
strip's notes, writes the image and shuts both down. Read the image: a script that passes
its tests can still look wrong.

## Tests

`cinematics.test.ts` plays every transition a game can reach and fails on any loose end, so
a new cinematic is checked the moment it is registered. Add tests beside it for the beats
that matter in yours (who is where when the picture swaps), using `stagingAt`.
