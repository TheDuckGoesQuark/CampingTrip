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
- `../logs.ts`: `bigLogsOf(camp)` and `smallLogsOf(camp)`, where the camp's logs are.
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

| id              | who                                                          | rests                                                                                                             |
| --------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `jordan`        | the player                                                   | from the first press, by his tent (or where it will stand), or on the left sitting log when it is there           |
| `friend`        | the friend                                                   | on the right sitting log when she has fetched it, or by her tent; beside him at the gathering                     |
| `cat`           | the cat                                                      | in front of a burning fire, asleep at night, and gone once it is out                                              |
| `goose`         | the goose                                                    | by the berries, then in front of the fire; at the camp end of the bridge (`HOMES.gooseOnGuard`) while it holds it |
| `crowd0` and up | the crowd (`CROWD_IDS`)                                      | round the camp                                                                                                    |
| `catFriend`     | the cat's friend, one of the crowd and listed in `CROWD_IDS` | with the crowd                                                                                                    |

The gathering rearranges them, two to a log: the friend sits beside the player on the left log
(`SEATS.left[1]`), the cat's friend has her seat on the right log with the cat at her feet and one
of the crowd beside her (`SEATS.right[1]`), and the goose is at the fire whatever the berries
came to. The friend gets up early in the gathering and walks round the front of the fire to him.

`castOf(camp)` in `../cast.ts` is the source of truth. An actor in neither camp of a
transition cannot be scripted in it.

A cinematic starts from the resting places of `before` and must end on those of `after`:
when it finishes, the game draws the idle camp, and anyone left somewhere else jumps. Walk
everyone `"home"` at the end. An actor the script never mentions needs nothing: it rests
where the picture on screen has it.

An actor who is in `after` but not in `before` waits out of sight until its first step. If
that step is a walk, it walks in from just past the nearer edge of the scene, level with
where it is going. To start it somewhere else, `enter` it there first.

## The logs

`bigLogsOf(camp)` in `../logs.ts` says where the big logs are, and the scene and the cast
both draw from it, so a `when` can too (`when: ({ before }) => bigLogsOf(before).leftSeat`).

- The axe's fourth log is the big one. The player has none before it, one after it, and two
  once the shovel is `wide` (`fetched`).
- The bridge takes one while the shovel is `stream` or `wide` (`bridge`). A stranded camp
  has no bridge.
- Whatever he has left is his spare. By a burning fire it is the left sitting log, scenery
  `seat0` (`leftSeat`), and he rests seated on it. With no fire it lies by the wood pile,
  scenery `bigLog` at `SPOTS.bigLog` (`byPile`), and he rests standing by his tent. With
  none to spare (before the fourth log, or between laying the bridge and the river
  widening) he stands by his tent, fire or no fire.
- The right sitting log, scenery `seat1` (`rightSeat`), is the friend's, and she fetches it
  from the forest: she has it from the first camp in which she is here, a fire burns and the
  forest can be reached, and keeps it after that even once the river cuts the forest off.
  She only comes once a fire burns, so she has it as she arrives or never; without it she
  rests standing by her tent.

`smallLogsOf(camp)` is the count on the wood pile: every log the axe has brought except its
fourth. The second big log is not one of the axe's logs. It arrives with the shovel's
`wide`, so that cinematic is where he fetches it, and the pile never loses a log.

The pile is a pyramid standing on `SPOTS.pile`, the middle of its bottom row: three logs on
the ground from the left, then two on those, then one on top. `PILE_SLOTS` in `../layout.ts`
has where each lies, in that order, so the log a trip adds goes to
`PILE_SLOTS[smallLogsOf(after) - 1]`.

The axe (scenery `axe`) lies on the ground as `axeLying` at `SPOTS.axe` until the pile has a
log, and from then on leans on the pile's left side as `axeLeaning` at `SPOTS.axeLeaning`.

Every trip to the forest for a log, small or big, takes the axe from the pile first
(`takesTheAxe` in `moves.ts`: he hides the scenery `axe` and shoulders it with the `carryAxe`
frames), drops it from his hands as he takes the log in the trees, and stands it against the
pile again (`leansTheAxeBack`) before he goes home.

## The pack

The player walks in on the first press of a game with his pack on his back, and from then on
it stands at `SPOTS.backpack` as scenery `backpack`. Whatever he brings, he takes out of it.
`moves.ts` has the steps:

- `firstPress`, a `when` for a cinematic that plays only on a game's first press;
- `arrivesWithThePack()`, which walks him in from the left and puts the pack down; open the
  first-press script with it;
- `fromThePack(sprite, prop)`, which walks him to the pack, has him rummage in it and lift
  `sprite` out, and leaves it in his hands as `prop` while he stands by the pack.

## Places

A step that takes a place accepts any of:

- a point in art pixels, `{ x: 96, y: SKY + 104 }`. The scene is `SCENE` wide and tall, with
  the origin top left. A band of sky `SKY` tall runs across the top and the ground starts
  under it, so a point on the ground is written `SKY + y`, and moving the ground is one
  change to `SKY` in `../layout.ts`. A person is placed by the middle of their feet;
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

Paces are in art pixels a second, from `PACES`: `stroll` (32), `walk` (46, the default),
`hurry` (62) and `run` (84).

`hop`, `shake`, `lean` and `bob` also take the id of a prop in place of an actor, and move
that prop the same way wherever it is, in the hands of a carrier included:

```ts
seq(
  spawn("crack", "emoteExclaim", AT_THE_TREE_LINE, { lit: true }),
  shake("crack", 400, 2),
  remove("crack"),
);
```

Any id that is not one of the cast in either camp is taken as a prop.

An animation name is looked up in the actor's `animations` in `../cast.ts`, and failing
that is taken as a single frame. An animation the art does not have leaves the actor in
its resting look, so a script can name frames before they are drawn.

- Every person has `stand`, `walk` and `sit`. The player, the friend and the cat's friend
  also have each action `art/people.ts` lists for them, under its name there: `axe`,
  `dig`, `crouch`, `setDown`, `pickUp`, `wave`, `startled`, `guitar`, `mug`, `carryBig`
  (a big log on the shoulder), `carryShovel` and `carryAxe` for the player; `hangLights`, `clap`,
  `stir`, `laugh`, `mug` and `carryBig` for the friend; `strokeCrouch` and
  `strokeSeated` for the cat's friend. One frame of an action is its name and a letter:
  `axeA`, `axeB`.
- `carry` is the player with a log on his shoulder and the friend with the coil of lights.
  `{ inFrame: true }` on a `carry` step says the actor's carry frames draw the prop, so the
  engine does not draw it again in the hands. While the prop is held that way, a walk uses
  the carry frames and an actor standing still holds the first of them, so the prop stays
  in sight through a pause. An `animate` shows its own frames instead, so use one that
  draws the prop (`setDown`), or `drop` or `remove` the prop first.
- `frames` on that step names which animation the carry frames are, for a prop the `carry`
  animation does not draw. It defaults to `carry`, and it only matters with `inFrame`:

  ```ts
  carry("jordan", "bench", "sittingLogLeft", { inFrame: true, frames: "carryBig" });
  ```

  From there his walks and his standing still use `carryBig`. Hold one such prop at a time:
  of two, the one that came into the scene first decides. Where the actor has no animation
  of that name (an animal with no `carry`, an action the art has not drawn yet), the walk
  uses the walk frames and the prop is drawn in the hands as if `inFrame` were not set, so
  give the step a sprite that reads there.

- The cat has `walk`, `run`, `sit`, `sleep`, `greet`, `alarmed`, `eat`, `stroked` and
  `stretch`; the goose `walk`, `carry` (with a fish), `honk`, `dance`, `catch` and `flee`.

`express` takes a name from `FACE_FRAMES` in `art/people.ts` (`smile`, `talkA`, `laughA`,
`surprised` and the rest); the crowd have only `blink` and `smile`. `emote` takes the name
of a grid in `art/emotes.ts`, such as `emoteHeart` or `emoteExclaim`.

`emote`, `hop`, `shake`, `lean`, `bob` and `animate` each take their time in a sequence.
To have one happen during something else, put the two in a `par`.

Props (anything the script brings into the scene, under an id of its choosing):

| step                                              | does                                               | takes   |
| ------------------------------------------------- | -------------------------------------------------- | ------- |
| `spawn(prop, sprite, place, { lit, depth })`      | puts a sprite in the scene                         | nothing |
| `carry(actor, prop, sprite, { inFrame, frames })` | puts it in the actor's hands, creating it if new   | nothing |
| `drop(prop, place)`                               | sets it down there, or at the carrier's feet       | nothing |
| `arc(prop, place, { ms, height })`                | moves it there along an arc; `height: 0` slides it | `ms`    |
| `remove(prop)`                                    | takes it out of the scene                          | nothing |

Things are drawn back to front by the row they stand on, so a prop is sorted by the `y` of
its place. `depth` on a `spawn` overrides that row without moving the sprite: give it a
larger number than the feet of whatever the prop must be drawn over (a spark in front of
the fire it sits above), or a smaller one to put it behind. It lasts until the prop is
spawned again.

The picture of the camp:

| step                          | does                                                                      | takes   |
| ----------------------------- | ------------------------------------------------------------------------- | ------- |
| `swap({ blink })`             | changes the scenery from `before` to `after`; `blink` flashes what is new | nothing |
| `show(id)`                    | draws one thing from the `after` picture ahead of the swap                | nothing |
| `hide(id)`                    | stops drawing one thing                                                   | nothing |
| `raise(id, ms)`               | shows one thing from the `after` picture, growing from the ground up      | `ms`    |
| `redraw(id, sprite, { lit })` | draws one thing as another sprite, centred on its own; `null` undoes it   | nothing |

`redraw` holds across the swap, in whichever picture has that id, until the script gives the
thing its own sprite back with `redraw(id, null)`; one still redrawn at the end is a loose end.
`lit` says whether the new sprite shines through the night, and leaving it out keeps the
thing's own say. It is how a script changes how a piece of scenery looks a moment at a time:
the tent with eyes in its door, a fire sputtering, a tile of the course filling.

Scenery ids are the `id`s `things` and `ground` give in `../scene.ts`: `tent`,
`tentFriend`, `axe`, `fire`, `pot`, `moka`, `water`, `bridge`, the sitting logs `seat0` and
`seat1`, the big log by the pile `bigLog`, his pack `backpack`, the bowl of berries `berries` (`berryBowl`, low
once the goose has had some, empty once it has gone), the brambles `bushForest0` and
`bushForest1` at the forest's edge and `bushNear` by the camp (picked bare once the berries
are out), and so on. `water` is the dug hole (`holeDry`) while the shovel is `bowl` and the
pond while it is `pond`. The course the water takes runs across the scene a tile at a time,
`water0` from the left edge and up (`COURSE_TILES` in `../layout.ts`): while the shovel is
`pond` those tiles are the dry course (`channelDry`) with the pond lying across two of them,
from `POND_TILE`, and from `stream` on they are the stream's or the river's tiles, one id each.
The wood pile is the one id `pile`, drawn as
`woodPile1` to `woodPile6` by its count of small logs, and there is no `fire` in the picture
until the matches light one. Every
script needs exactly one `swap`, at the moment the camp visibly becomes the new one. Remove
a prop in the same instant as the swap that puts the real thing in its place.

The sky:

| step       | does                                                                                 | takes |
| ---------- | ------------------------------------------------------------------------------------ | ----- |
| `dusk(ms)` | brings the night over `ms` from here, where the transition makes it night            | `ms`  |
| `rain(ms)` | covers the sky with a rain cloud and rains over the whole scene, dimming it a little | `ms`  |

The sky is drawn from how dark it is: by day a blue sky with the sun and drifting clouds,
by night a dark one with the moon and twinkling stars, the one fading into the other as the
dark comes. A transition that makes it night darkens over the whole cinematic unless its
script has a `dusk`, which then says when and how fast (night falling has one). Rain eases
in and out over its first and last half second, and hides the sun, moon and stars while it
falls. Neither is scenery: `hide` and `show` do not touch the sky.

The pond fills in sight. In the shovel's `pond` the clouds blow over as props before the
`rain`, and as it pours he runs into his tent, the cat after him if a fire has it here, and
the tent is redrawn with their eyes in its door (`tentPeek`, `tentPeekCat`, blinking with
`tentPeekBlink`). `holeFillA` and then `holeFillB` are laid over the dry hole as props while the
rain carves the course out from it (the course tiles shown early and redrawn `channelWet`), and
the picture swaps to the pond as the last of them goes. A fire sputters in the rain
(`campfireSputterA` and `B`, with `steamA` and `B` rising): a large one roars back as the rain
stops, and one the rules drown sinks to `campfireEmbers` and ends `campfireOut`.

The matches are `drowned` from the moment the turn's rules say so, which can be before the
shovel's rain has played, so a drowned fire burns on in the picture (and the cat stays by it)
while the shovel is still `bowl` (`fireInSight` in `../cast.ts`). Once the pond is there it is
drawn out and unlit, with no glow. A fire the rain soaks but leaves burning, because the
matches play after the shovel that turn, dies in the matches' own cinematic.

The stream fills its course the same way: the pond is redrawn `pondSpill`, and each tile of
the course either side of it goes `streamFillA`, `streamFillB`, then the stream's own, one
after the other outwards, before the swap. When the river widens, the tiles crumble
(`banksCrumbleA`, `banksCrumbleB`) before the swap makes it wide.

The forest's trees are drawn over anyone whose feet are further up the scene than theirs,
so walking a few pixels above `"forest"` takes an actor out of sight without an `exit`.

## A worked example

A later small log, from `axe.ts`, with the steps it shares with the other trips spelled out:

```ts
seq(
  walk("jordan", AT_THE_PILE, { pace: "run" }),
  face("jordan", "left"),
  animate("jordan", "pickUpA", 170),
  hide("axe"), // the axe leaning on the pile goes,
  carry("jordan", AXE_IN_HAND, "axe", SHOULDERED), // and his carryAxe frames draw it on his shoulder
  animate("jordan", "pickUpB", 100),
  walk("jordan", ROUND_THE_TENT, { pace: "run" }),
  walk("jordan", NEAR_BANK, { pace: "run" }),
  walk("jordan", IN_THE_TREES, { pace: "run" }), // the trees draw over him in there
  clunk,
  clunk, // a word flashes over the trees, twice
  remove(AXE_IN_HAND), // nothing is drawn over the log in his arms
  carry("jordan", "newLog", "log", { inFrame: true }), // his carry frames draw the log
  walk("jordan", NEAR_BANK, { pace: "run" }),
  walk("jordan", ROUND_THE_TENT, { pace: "run" }),
  walk("jordan", AT_THE_PILE, { pace: "run" }),
  face("jordan", "left"),
  animate("jordan", "setDown", 320, { frameMs: 160, loop: false }),
  swap(), // the picture gains the log on the pile,
  remove("newLog"), // so the one he was holding goes
  animate("jordan", "pickUpA", 120),
  leansTheAxeBack, // a prop axe goes down against the pile, and `show("axe")` hands it back
  walk("jordan", "home", { pace: "hurry" }),
);
```

`clunk` is a small script of its own, `seq(spawn(...), par(shake(...), ...), remove(...))`,
reused: any step can be a constant.

## How a turn is played

A press makes one transition for the pressed item and one for each earlier item that
grows. `turnOf` in `../turn.ts` plays them strictly one after another, each starting the
instant the one before it ends: the pressed item's cinematic first, then the grown items'
in the order the rules made them. Each is compiled against the camp the ones before it
leave, which is what `before`, `after` and `when` are given. Nothing plays side by side, so
a script has every actor to itself for as long as it runs, and the scene at any instant is
one cinematic over the camp it started from.

A gathering is the one exception to the order. When the pressed guitar makes it, what else
grew plays first, then the gathering from the camp that leaves, and last what the crowd
brings with it (the tent's `full`, then the moka's `shared`), which cannot play before the
crowd is here.

Every game ends at night: the scene draws a finished camp dark whatever its fire did. When the
press that ends a game leaves the camp by day, the turn closes after all its beats with one more
that has no transition, `Turn.closing`, played by `nightfall.ts`: the sky turns to night as a
`dusk` would bring it. In a camp with no fire he puts the guitar down, walks to the empty fire
spot (`IN_THE_COLD` in `../cast.ts`, where he rests from then on) and shivers there in the dark.
A game won already ends at night, so it gets none. `beat=all` in a strip shows it; it has no
`beat` number of its own.

A turn is as long as its cinematics added up, so a second saved in a script that plays on
most turns (fetching a log) is saved on every one of them.

## The guitar in his hands

Once the guitar has been played, the player rests holding it and strums. Whenever a
cinematic other than the guitar's own takes him from where he rests (it walks him, takes
him off or on, hands him a prop, or its transition moves his seat), `cinematicFor` in
`index.ts` wraps the script, written or default: he first bends and stands the guitar by
him, the script plays, and at its end he goes back to the guitar, takes it up and walks
home. A cinematic that only has him react on the spot is left alone, and he keeps playing.

- The guitar on the ground is the prop `GUITAR_SET_ASIDE` (from `guitarAside.ts`). Standing,
  he puts it at `SPOTS.charredGuitar`, against the left edge of where the fire burns; seated,
  by the fire end of his log (`GUITAR_ASIDE` in `../layout.ts` has both offsets).
- While it is down his hands are free: he stands, sits, walks and carries as he would with
  no guitar, and no notes rise. `setAside(actor)` and `takeUp(actor)` are the steps behind
  that, and a script has no need of them.
- So a script must not spawn, carry or remove a guitar of its own for him, must not `animate`
  him with the `guitar` frames, and must not `remove` `GUITAR_SET_ASIDE`. It may move that
  prop (`arc(GUITAR_SET_ASIDE, place)`), as lighting the fire with the guitar does, and he
  will go to wherever it ends up to take it back.
- A script still ends with him walked `"home"`: the wrapper's last walk is from the guitar.
- The script's own times are unchanged, but in the compiled cinematic they start after the
  put-down, so a test should find its moments by clip (`the swap`, `the first carry`), not
  by counting from zero.

## What goes on by itself

Outside a script, and under one for anyone it leaves alone, the scene idles from the clock
alone (`../idle.ts`, `../sky.ts`): the fire flickers, water shimmers, clouds drift, stars
twinkle, strung lights flicker and at night throw a little light round each bulb and on the
ground under them, people blink, the cat flicks its
tail or breathes in its sleep, the player strums, and fish jump once the river is wide. A
member of the cast can give its idle animation a `rhythm` (bouts of it, with rests between) and
a `mood` (a face it wears on and off): the gathering uses both for the stroking, the goose's
dancing and the smiles. A script does not need to keep any of that going, but an actor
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
draws the whole turn as it plays. `every` is the gap between frames in milliseconds. Above the frames
it says whether the cinematic is written or the default, how long it runs, and any loose
ends.

The dev server can serve stale modules, so preview the built site. From
`apps/campsite`:

```sh
pnpm build
node src/components/camp/scene/cinematics/preview.mjs tent,axe --beat 0 --every 250 --out /tmp/axe-log1.png
```

The script serves `dist` on a port of its own (`--port N` picks another), opens the strip in headless Chromium, prints the
strip's notes, writes the image and shuts both down. Read the image: a script that passes
its tests can still look wrong.

## Tests

`cinematics.test.ts` plays every transition a game can reach and fails on any loose end, so
a new cinematic is checked the moment it is registered. Add tests beside it for the beats
that matter in yours (who is where when the picture swaps), using `stagingAt`.
