# Completed Work

History of what's been built, key decisions made, and what was deferred along the way.

<!-- comment-guard: allow — this file's job is to narrate history. -->

---

## Repo: drop PhotoBroom

**Date**: 2026-12-16

**What changed**: `apps/photobroom`, `extensions/photobroom`, the campsite's
PhotoBroom project page (`PhotoBroomPage.tsx`, its stylesheet and the four
screenshots under `public/images/screenshots`) and its `projects.tsx` entry are
gone, with the three root `*:photobroom` scripts and every config line that
named them (`.oxlintrc.json`, `.oxfmtrc.json`, `.gitignore`, `cspell.json`,
`project-words.txt`, `scripts/ds-guard`). README, CLAUDE.md,
`docs/architecture.md` and the `run-locally` skill describe one app. The design
system's Tile and Window stories use CatMaps and Music Production as sample
labels instead.

**Why**: the extension is not coming back, and the references to it kept
turning up in docs, config and backlog items.

**Decisions**:

- The project page went with the code. It told visitors to clone the repo and
  run `pnpm --filter photobroom build:overlay`, which no longer exists, and the
  project was already `listed: false`.
- The flat legacy blog-slug redirect stays: its tests now use `catmaps`.
- The ds-guard baseline was regenerated in the same change; the five entries it
  lost were all PhotoBroom files.
- Backlog items that existed only for PhotoBroom (its polish list, the horizontal
  rail scrollbar, its `Spinner` and `Button`) were dropped from TODO.md.

**Deferred**: `/blog/photobroom` now lands on the desktop like any unknown blog
path; nothing redirects it.

---

## CV: the Joy of React as an Education entry

**Date**: 2026-12-15

**What changed**: the Joy of React is an Education entry after the degree,
dated Jan 2026 to Dec 2026, with Josh W Comeau as the institution. A single
bullet says who Josh W Comeau is and why the course is worth taking, and ends
with the certificate link. A coursework line can now carry a `certificate`, and
can leave out its `subject` to stand as a sentence of its own. The condensed CV prints no coursework, so it links the
certificate from the qualification's line instead. The "Spreading the Joy (of
React)" achievement also links the certificate beside the course, and the CV's
`updated` date moves to match.

**Why**: the course was already claimed in the achievement, and the certificate
is the evidence for it. That achievement is not printed on the condensed CV, so
the Education line is what puts it in front of a recruiter.

**Decisions**:

- A link, not an image: the certificate page offers no image or PDF to embed.
- An Education entry, not a certifications list of its own (the first cut). An
  entry gets the same dates and bullets as the degree.
- The start date, January 2026, is approximate: the exact start is not
  remembered.
- One bullet, not one per module: a bullet per module outweighed the degree
  above it. The bio comes from joshwcomeau.com's about page.
- The condensed PDF still fits its two pages.

**Deferred**: the course is not in the `schema.org/Person` JSON-LD
(`hasCredential`).

---

## Things I think are cool: a tile is an icon, a label and a link

**Date**: 2026-12-02

**What changed**: a `Bookmark` is `icon`, `label`, `link`, with an optional
`hint` and `color`. The Eyezmaze tile opens the GROW post, which is published
and carries the copy and logo of the page the tile used to open. The myNoise
tile opens mynoise.net, with its blurb as the tile's tooltip. The `tool` page
kind is gone: `ToolPage`, the `/blog/tools/` directory, its sitemap entries and
its legacy-slug lookup.

**Why**: the tool page was a blurb and a link on a page of its own, and the
Eyezmaze one repeated the post's opening paragraph.

**Decisions**:

- Every tile shares one shape. Keeping a page for myNoise alone would have
  made `link` either a URL or "has a page".
- The Eyezmaze tile's link is derived from the post's title, so renaming the
  post cannot strand it.
- `/blog/tools/*.html` is left to drop out of the index. A static host has no
  redirect to give it, and an unknown URL already answers with the landing page.
- Two tests asserted on "some post is a draft". With every post published, the
  feed and sitemap checks run over an empty list and the preview check is
  skipped until a draft exists.

**Deferred**: the post's bridge paragraph (see the "content to write" item in TODO).

---

## A favicon, and a landing description in Jordan's words

**Date**: 2026-11-24

**What changed**: the site has an icon, the pixel cat, as `favicon.png` and a
48px `favicon.ico` in `apps/campsite/public`, linked from `index.html`. The
landing page's description reads "Hi, I'm Jordan Mackie. A curious and creative
creator of sound, systems, and solutions." (`prerender/entry.tsx`, and the
fallback in `index.html`).

**Why**: Google showed its default globe beside the site in search results.
`index.html` linked `/favicon.svg`, a file that did not exist, so the URL
served the app's HTML. The description listed the scenery and said nothing
about its owner.

**Decisions**:

- A PNG over an SVG: Google's favicon guidance lists raster formats and asks
  for a square larger than 48px.
- The pixel cat over the portrait or new art: it already reads at 48px.

**Deferred**: requesting indexing of the home page in Search Console, which is
the only way to hurry Google's refresh of the icon.

---

## The CV's `dateModified` carries a time and an offset

**Date**: 2026-11-24

**What changed**: the `ProfilePage` JSON-LD on both CV pages emits
`dateModified` as a full datetime, midnight UTC on the day in `cv.updated`
(`prerender/head.ts`).

**Why**: Search Console reported "Invalid datetime value for 'dateModified'"
on the site's profile pages, which served a bare date. Google types the
property as `DateTime` and its examples all carry a time and an offset.

**Decisions**:

- The time is added where the JSON-LD is built. `cv.updated` stays a plain
  date, because the page prints it.
- `datePublished` on blog posts stays a bare date: Search Console has not
  flagged it.

---

## Public addresses on the domain, forwarded to a private inbox

**Date**: 2026-11-23

**What changed**: the site shows `jordan@jordanscamp.site` in place of a
personal address (`data/cv.tsx`, which every contact link reads). SES receives
mail for `jordan@` and `hello@` at the apex and a function resends it to the
private inbox (`infra/mailbox.tf`, `infra/lambda/mailbox`). The newsletter's
Reply-To is `hello@`.

**Why**: a personal address on a public page is scraped, and it is also the
login name for other accounts. An alias can be retired; the inbox cannot.

**Decisions**:

- Forwarding inside the AWS account, over a third-party forwarder or a hosted
  mailbox: no outside company relays the mail and nothing is paid monthly.
- The forwarded copy is sent from the alias with the sender in Reply-To, since
  the sender's DMARC policy would reject a copy claiming to be them.
- Mail SES marks as spam or a virus is not forwarded. It stays in the bucket
  until it expires.
- Two aliases, so the one on the CV can change without touching newsletter
  replies.

**Deferred**:

- The private address is still the default of `contact_email` and
  `alert_email` in `infra/variables.tf`, and the author of most commits. It
  was left because the commit metadata publishes it whatever the files say.
- Replies leave from the private inbox, so a correspondent learns it.

---

## The site says whose it is

**Date**: 2026-11-23

**What changed**: the landing page's title and first heading are "Jordan Mackie",
its description leads with the name, and it links to the CV. Its JSON-LD is a
`WebSite` named "Jordan's Campsite" (alternate name "Jordan Mackie"), a `WebPage`,
and a `Person`, who shares one `@id` with the `Person` on the CV pages and the
author of each post. That `Person` carries a portrait, and every page carries
the same portrait as `og:image` and `twitter:image`
(`src/prerender/head.ts`, `src/prerender/entry.tsx`, `LandingReader.tsx`).

**Why**: a Google search for "jordan mackie" showed the site nowhere in the
first two pages, and `site:jordanscamp.site/blog/cv.html` matched no documents.
The landing page, the strongest page on the domain, named its owner once in
body text, and the only page titled with the name was the one Google lacked.

**Decisions**:

- The site is "Jordan's Campsite" everywhere a reader or a crawler meets its
  name: page titles, `og:site_name`, the `WebSite`, the feed and the CatNav
  window. It was "Jordan's Camp" in most of those, which reads as a remark
  about a person, not the name of a place, and Google's site-name guidance
  asks for one name used consistently on the home page.
- The preview image is a JPEG copy of the footer's WebP portrait, because link
  unfurlers do not all read WebP. It is square, which suits the `summary` card
  the pages already declare. A wide per-page image is a separate piece of work.
- `/blog` was left alone. It serves the landing HTML, and it is the CatOS
  desktop's own route, so redirecting it to the blog home would break the desktop.

**Deferred**: unknown URLs answer 200 with the landing page (see TODO). Search
Console verification and the profile links on GitHub and LinkedIn happen
outside the repo.

---

## Rain falls as fast as it sounds

**Date**: 2026-11-17

**What changed**: the drops outside the tent fall at 9 to 14.4 units a second,
up from 5 to 8 (`TentScene/environment/RainSystem.tsx`).

**Why**: a visitor reported that the rain on the canvas sounded faster than the
rain outside looked.

**Decisions**:

- The picture moved to meet the recording, since the recording's tempo is fixed.
- The speed was set by eye against `rain-on-tent.mp3`, in two rounds. Nothing
  measures the match, so a new rain recording means judging it again.
- Wind drift is unchanged, so the rain falls a little closer to vertical.

---

## MacMan, a hidden Pac-Man in CatOS

**Date**: 2026-11-05

**What changed**: `/blog/pacmac.html` is an unlisted CatNav tab holding MacMan,
a Pac-Man ripoff, opened by the Konami code on the CatOS desktop. One board
of the classic maze, four ghosts with the arcade's targeting rules and
scatter-chase timings, power pellets, eyes, fruit, three lives and a win
screen. Sound says MackaMackaMacka per pellet through the site's mute and
volume. Scores go to a top-ten leaderboard (`infra/pacmac.tf`, a Lambda and
a DynamoDB table behind `/api/pacmac/scores`) with this browser's own table
as the fallback. Jordan's sprites for MacMan, the ghosts, the eyes and the
cat fruit, and a game-over picture, are in `public/images/pacmac/`.

**Why**: a joke easter egg that reads like a flash game inside the fake desktop.

**Decisions**:

- The game is one folder, `components/pacmac/`, loaded as its own chunk. The
  engine is a pure reducer over phases with a fixed 60Hz tick, and
  `actionsFor` derives the legal actions from the phase; rendering, input,
  sound and scores sit around it and only read state or call actions.
- Drawing goes through a pure draw list, so the board is tested without a
  canvas. Sprites are one PNG strip each, described in a manifest, with
  code-drawn placeholders while a file is missing; a frightened ghost is its
  own sprite tinted blue.
- Frightened ghosts wander on a seeded generator carried in the state, so a
  game replays the same way from the same inputs.
- The leaderboard rejects anything above one board's maximum, 14,800, and a
  game test reads the Lambda's constant to keep the two equal. A daily
  counter caps writes, and a score that would not make the board spends none.

- After a play-test, a turn asked for lapses once MacMan has gone a tile and
  a half without it, and a late turn is taken up to 0.4 of a tile past the
  centre. A direction pressed during READY! is held for the first move, so
  `move` is offered in that phase as well as in play.
- The Caddyfile proxies `/api/pacmac/*` to the Lambda's function URL.
- The initials field has a save button, since a phone keyboard may offer no
  Enter. Once signed, the game-over or win screen shows the top ten in place
  of the picture, the new row in yellow.
- On a touch screen a Game Boy style pad replaces the joystick, which took a
  long drag for every turn. A press holds the turn until MacMan takes it,
  lighting that arm; a key's turn still lapses, since nothing shows it.
- A swipe on the board holds a turn the same way, and a stroke round a corner
  asks for both. A press or swipe ticks under the finger: the Vibration API
  where there is one, and on iPhone, which has none, a hidden native switch
  that Safari ticks for when it toggles. The game's first READY! on a touch
  screen shows how to steer.
- Touch is read for the whole cabinet, so a swipe steers wherever it starts,
  the pad included. The blank area under the board is all pad, cut into four
  by an X through the drawn pad's centre. A tap counts when the finger lifts
  without having moved, so a swipe that starts on the pad never presses the
  arm under it. A tap never pauses on a touch screen, where a missed swipe
  would be one; a pause button in the score row does instead.
- How to steer is shown rather than told: a finger swipes left across a little
  pad and its left arm lights, then a finger taps the up arm. With reduced
  motion each is held on the moment it counts.

**Deferred**: the recorded "macka" clip (the synthesised bite stands in) and a
`frightened.png`; the play-test's smaller notes in TODO.

---

## A failed newsletter check is an alarm, and the confirmation must authenticate

**Date**: 2026-10-21

**What changed**: the `Newsletter check` workflow publishes a failed run's
reason and link to the alerts topic, so it is emailed as an alarm is; the
deploy role gained `sns:Publish` on that topic. The check also holds the
confirmation to the verdicts SES records on receipt: SPF, DKIM for the apex,
DMARC, and the spam scan, read from `Authentication-Results` and
`X-SES-Spam-Verdict`.

**Why**: GitHub's own notice of a failed scheduled run is easy to miss, and
the AWS alarm emails already reach the owner. The DKIM check in the runbook
was a one-off by hand; a probe message showed which header carries it.

**Decisions**:

- The reason is the check's `reason` step output, written by `fail()`; the
  alert step reads it and falls back to a fixed line if the run died earlier.
- The topic ARN is built from the caller's account at run time rather than
  stored as a variable; the name is already a constant in the workflow.
- The DKIM assertion names the apex (`header.i=@jordanscamp.site`), since SES
  signs with its own domain as well and that verdict proves nothing about the
  site's DNS.

---

## The subscriber flow is checked end to end, daily

**Date**: 2026-10-21

**What changed**: a `Newsletter check` workflow subscribes a fresh
`e2e+<run>@e2e.jordanscamp.site` address to the live site, reads the
confirmation out of an inbox bucket, follows its link, waits for Trailhead
to arrive, and unsubscribes through the one-click link. SES receives mail
for that subdomain (`infra/newsletter/inbox.tf`); the deploy role may read
and clear the bucket and manage SES receiving. It runs daily, after each
deploy, and by hand, and a failed run is the alert.

**Why**: nothing told anyone when the subscribe path broke. The alarms watch
function errors and bounce rates, not a confirmation that never arrives.

**Decisions**:

- An inbox on the site's own domain rather than a hosted one (Mailosaur and
  the like): no vendor, no secret, same Terraform. A subdomain rather than
  the apex, so the apex keeps no MX.
- IAM landed in its own PR ahead of the resources, per the first-apply race
  note in TODO.
- The check asserts what the code sets: the redirects, the links, the
  `List-Unsubscribe` headers, and the welcome's `utm_campaign`, whose slug
  it imports from `confirm.mjs`. The subject is logged, not asserted, so a
  retitled Trailhead does not fail it and a different welcome issue does.
- Each run must end by unsubscribing: a row left `active` would get every
  real issue. A fresh address each run, since an active address is answered
  with the same 202 and no second email.
- The AWS CLI reads the bucket, not the SDK: `infra/check` has no install
  step to keep green.
- Each run leaves an `unsubscribed` row and a welcome mark in the table.
  They are inert, and deleting them would need a delete grant for CI.

**Deferred**: asserting SES's own DKIM and SPF verdicts on the received
confirmation, once a real received message shows which header carries them.
Publishing a failed run to the alerts topic, if GitHub's own notification
proves too quiet.

## A post ends with one "Read next" card

**Date**: 2026-10-21

**What changed**: the older/newer pair of cards at the foot of a post became
one raised "Read next" card (date, title, standfirst, tags) for the newer post,
or the older one on the newest post, with the other neighbour as a small link
beneath it.

**Why**: the pair could not stay level, because each card was as tall as its own
title, and neither said when a post was written or what it was about.

**Decisions**: a design spike weighed stretched cards, stacked rows, a ruled
list and a single feature card; the feature card won. Its tags are plain spans,
since the whole card is the link. Hovering the card underlines its title,
because the Card's background step alone did not read as clickable. Under 600px
of window the tags are hidden.

**Deferred**: a reading time on the card. `Post.body` is React elements, so it
means counting words from the prerendered text.

---

## The welcome letter goes out when someone confirms

**Date**: 2026-10-21

**What changed**: following a confirmation link now queues Trailhead for that
one address on the existing send queue, and the worker sends it as it sends
any issue. The subscriber's row records `welcome_queued_at`. Trailhead lost
its `sentOn` and is marked `welcome: true` instead, so it is out of the
public archive and no longer shown under the posts it names.

**Why**: Trailhead is written for someone who has just subscribed, and
nothing sent it.

**Decisions**:

- No new sender: the API function gets `sqs:SendMessage` on the send queue
  and a `QUEUE_URL`, and the worker is unchanged.
- Once only, twice over. The claim on the row is a conditional update made
  before the enqueue, so a second click queues nothing; a failed enqueue
  releases it, and the reader is told they are confirmed either way. Behind
  that, the worker's `ISSUE#trailhead-newsletter` / `SUB#<address>` mark
  refuses a second send to an address that has had it, which covers the first
  subscriber (sent by hand) and anyone who unsubscribes and joins again (a
  new pending row drops `welcome_queued_at`).
- The token index projects keys only, so the claim returns the row
  (`ReturnValues: ALL_NEW`) for the address and unsubscribe token rather than
  widening the index.
- Out of the archive: the archive lists what went to the list on a day, and
  the welcome goes to each reader on their own day. Jordan's call.
- The slug lives in `confirm.mjs`; a site test reads it from source and holds
  it to the issue marked `welcome`.

**Deferred**: the worker sends whatever rendered copy of Trailhead is in S3.
Changing its words means a `test` dispatch of `trailhead-newsletter` to
re-upload it; nothing does that on merge.

---

## The first newsletter issue went out

**Date**: 2026-10-21

**What changed**: Trailhead, leading with the form-engine post, was sent to the
list and marked `sentOn`, so it is in the archive and under each post it named.

**Why it took a fix**: the first real send failed at "Configure AWS
credentials". A job that names an environment is issued that environment as
its OIDC subject, and the deploy role trusted only `main` and `production`,
so the `send` job (in the `newsletter` environment) could never assume it.
The role now also trusts `environment:newsletter`, and that environment was
limited to `main`, so the subject only comes from an approved run on `main`.

**Decisions**: CI's role cannot update its own trust policy, which is right,
so that one change was applied by hand with `-target`; the next CI apply
re-ran green. Nothing was claimed by the failed attempt, so the issue's single
send was not spent.

---

## The form-engine post, with its charts and diagrams

**Date**: 2026-10-21

**What changed**: "Our forms were too slow, so we built five" is published. It
carries four figures drawn for it (the click cascade, the three-way pipeline,
the before-and-after layers converted from the talk's own SVG, and the
render-budget animation), a self-playing before/after form demo, and two
benchmark charts. The charts are a new design-system component, `SheetChart`:
a 1995 spreadsheet window on Recharts, with a sheet tab per metric, 3D bars, a
legend table over the plot, and a bars/lines switch on any metric given per-scale
`steps`. The blog page is now a CSS size container, so a figure can widen past
the post's measure when there is room for it.

**Decisions**: Recharts rather than a hand-rolled SVG, because the legend
overlays a real chart and the DS will show more charts later. The chart's
legend styles are scoped under its window, because the blog's prose `table`
rules outrank a lone module class. `ds/no-inline-icon` exempts an `<svg>` that
is `role="img"` with a name (recorded separately). The old platform's product
name is not in the diagrams' labels; the post names no employer or colleague.

**Deferred**: telling the newsletter list, which is the Trailhead issue's job
(TODO).

---

## `ds/no-inline-icon` tells an icon from an illustration

**Date**: 2026-10-20

**What changed**: the rule skips an `<svg>` that carries `role="img"` and a
literal `aria-label`. Everything else it reported before, it still reports.

**Why**: the form-engine post brought three diagrams drawn as inline SVG (the
click cascade, the five-way pipeline, the before-and-after layers), which was
the third consumer the TODO entry was waiting for. The rule's message argues
about icons: DS sizing, colour tokens, an `aria-hidden` default. An illustration
is the opposite shape, visible and named, so the attributes that make it one are
the exemption.

**Decisions**: the alternative was a DS `Illustration` escape hatch owning them.
Rejected for now: the diagrams are post content, which the DS may not know
about, and an escape hatch with three consumers is a `className` prop by another
name. The two earlier workarounds (the useless machine's clip-path paw, the
shimmer's data-URI) are left as they are; they work.

---

## Campsite — the tent chrome eases in

**Date**: 2026-09-30

**What was done**: the tab bar, scene controls and time-of-day arc fade in and
rise 10px into place when the loader hands over to the tent, staggered in tab
order, instead of appearing in one frame. One CSS module,
`overlays/chromeEntrance.module.css`, holds the entrance; reduced motion keeps
the fade and drops the movement.

**Decisions**: `animation-fill-mode: backwards`, so no transform stays on the
fixed roots once the entrance ends (a transform would become the containing
block for their fixed descendants). The stagger is classes rather than an
inline custom property, because `forbid-dom-props` rejects `style` on a
component with a CSS module.

**Deferred**: the chrome still mounts 200ms after the loader has finished
fading; see TODO.

---

## The Activity Monitor, and the first day of the newsletter and stats in service

**Date**: 2026-09-30

**What was done**:

The first test send and the first GoatCounter install both failed, and both
are fixed. The worker was denied `ses:SendEmail`: while an account is in the
SES sandbox, SES authorises a send against the recipient's verified identity
as well as the sender's, so a grant naming only the domain identity refuses
every sandbox send. Both senders now share one statement, `identity/*` with
`ses:FromAddress` pinned to the bare From address (#200). GoatCounter's
`-user.password` is a plain string flag, so the `-` meant to select stdin was
a one-byte password; the value is passed directly, and the site guard asks
`db show site -find` rather than testing for the database file, since the
rolled-back transaction leaves a file with no site in it (#199). With both
fixed the test issue arrived in the inbox, not junk, and the dashboard is
live and public.

Page views are recorded under the URL a reader sees, `/blog/` rather than
`/blog/index.html` (#201).

CatOS has an Activity Monitor off the cat menu (#202, #203, #204): the site's
visitors per day for a fortnight, the session's "memory" sampled each second,
and every published post as a process with its visits and share, all from
GoatCounter's visitor counter, the one endpoint it serves without a login.
An Admin item beside it opens the full dashboard in a new tab. The graphs are
a design-system component, `MonitorGraph`, because the app forbids inline SVG.

**Decisions**: the counter endpoint over GoatCounter's API, so no credential
ever exists in the browser; the API would need a token behind a Caddy route.
Per-day figures are differences of "from this day to now" counts, because the
endpoint's `end` bound is a midnight and inclusive. The total is fetched first
and alone, so a host that will not answer costs one request. The monitor is a
window of its own kind, as About CatOS is, never a browser tab and never
prerendered.

**Deferred**: a parse check on dimension tokens (see TODO), after an edit that
landed inside a multi-line `calc()` and stretched every desktop icon to the
full height of the desktop, unnoticed by any check.

---

## The newsletter and analytics, owned end to end

**Date**: 2026-09-30

**What was done**:

Readers can subscribe to the blog and be told about new posts, and the site
counts how it is read, both on infrastructure this repo owns. The plan and its
reasoning are in `newsletter-and-analytics.md`; the runbooks are
`infra/newsletter/README.md` and `infra/box/README.md`. It landed as a stack:
the SES identity on the apex with DKIM, MAIL FROM and DMARC, and an alerts
topic (#187); the subscriber table, the subscribe, confirm and unsubscribe
endpoint, the bounce and complaint marker, and the alarms (#189); the form under
every post, its notice pages and the privacy page (#190); issues as data files,
a renderer, and the send path from a hand-dispatched workflow through a queue
to SES, gated by a GitHub environment with a required reviewer (#191); an inline
mode for the design system's `Window` (#193) and MouseMail as compound parts,
so an issue is shown under a post as it arrived and has an archive page once it
has gone out (#194); and GoatCounter on the box at `stats.jordanscamp.site`,
counting a view only after a visitor has scrolled, clicked or typed (#197).

**Decisions**: the list is in DynamoDB, not on the box, because the functions
cannot reach the box's disk. Sends are hand-dispatched with a test mode rather
than feed-driven, so each issue carries a note and a test precedes it. The
unsubscribe link opens a page with a button and only the POST acts, because
mail scanners follow every link. A daily cap on confirmation emails, with an
alarm, is the guard against a bot making the domain mail strangers, and it
holds no IP address. Consent is recorded as the ICO describes a record of it,
timestamps and wording version, no IP. An issue goes public only when `sentOn`
is set by hand after the send. GoatCounter over Plausible or Umami because it is
one binary and a SQLite file on a t4g.micro.

**Deferred**: the IAM first-apply race (its own TODO entry). Making the stats
page a status page (Future). The SES production-access request and the first
real send are Jordan's steps, in the runbook.

---

## The layer walk's tree eases to its section and shimmers where it lands

**Date**: 2026-09-25

**What was done**:

A tree node in `LayerWalk` used to jump: the CatOS window answers any hash
change by placing the fragment instantly, which is right for a page arriving and
wrong for a move within one, and it overrode the frame's `scroll-behavior:
smooth` on every click (a headless probe showed 0 to 3464px inside one frame).
The node's click is now handled by hand: `easeScrollTo` in `utils/` animates the
nearest scroll parent (the window's frame, or the document on the open page)
with a quadratic ease-in-out over 300 to 800ms scaled by distance, honouring the
frame's `scroll-padding-top` and the row's `scroll-margin-top`, and gives the
scroll back to a wheel or touch mid-journey. On landing, focus moves to the row
and the homepage greeting's sweep plays on the layer's words: a copy of the
heading and prose laid exactly over them with the band clipped to their glyphs,
specks riding it, while the contact footer's glint crosses the code block. Both
remount per landing. The copy's elements are spans, `inert` as well as hidden
since the prose carries links, and the type and margins the prose sheet sets by
tag are pinned on wrappers the words and the copy share, so the two lay out the
same box. Reduced motion jumps straight there and hides the sweep. The
prerendered copy has no JS and keeps plain anchors.

**Decisions**: the address does not change on a tree click, so the router's
instant placement never runs. Each frame scrolls with `scrollTo({ behavior:
"instant" })` rather than assigning `scrollTop`: on a frame carrying
`scroll-behavior: smooth`, an assignment is itself animated by the browser,
which dragged behind the curve and then caught up in a rush. A modified click
(meta, ctrl, shift, alt, or a non-primary button) is left to the browser.

**Deferred**: nothing.

---

## CatNav has a bookmarks bar, with the homepage on it

**Date**: 2026-09-25

**What was done**:

`Window` in `@jordanscamp/ds` gained two subparts: `Window.Bookmarks`, a
`nav` landmark named "Bookmarks", and `Window.Bookmark`, a real anchor with a
`label`, an optional `icon`, a `current` flag that sets `aria-current="page"`,
and the same `render` swap `Link` has, so an app on a client-side router keeps
the bookmark as an anchor that routes in place. A window without the subpart has
no bar. CatNav renders one bookmark, `Home Page`, under its address bar, marked
current on `/blog/index.html`; every other page in the browser had no way back
to the homepage short of the tab strip. A divider after the last bookmark
closes the list. The tab and bookmark icons, which hung from the text baseline,
are now flex-centred on the label and lifted a pixel to sit on its capitals.

**Decisions**: a bookmark is a link, not a button, so it can be middle-clicked
and copied; the bar is flat with a bevel on hover, since a row of permanently
raised cells would read as a toolbar. The strip is a subpart of `Window` rather
than a prop on the address bar, matching how the tab strip and toolbar opt in.

**Deferred**: the bar holds one bookmark. The CV, the archive and anything else
worth a permanent way in can join it, which is one of the candidates the
"Work with me? / Get to know me?" item in TODO.md lists.

---

## Blog tags come in two tiers

**Date**: 2026-09-25

**What was done**:

The tag vocabulary is now a tree in `src/types/tags.ts`: three top tags (`ai`,
`code`, `creative`) with the narrower tags filed under `code` and `creative`.
`Post.tags` is typed against it, so an unlisted tag fails `tsc` rather than
quietly minting a page. The homepage rail offers the top tier only; the archive
and every tag page offer every tag in use, top tier first and alphabetical
within each tier. A post's own tags are held alphabetically by `posts`, so no
card sorts.

Every tag not in the new vocabulary (`games`, `making`) came off the posts, and
Jordan chose each post's tags: GROW is `creative, art, fun`; the vibe coding
post is `ai, code, creative`; the designers post is `ai, code, design-systems,
react`.

**Decisions**: a post carries a sub-tag's parent explicitly rather than having
it derived, so a tag page and its count read straight off the data and a test
holds the invariant. The rail keeps one list ordered tier-then-alphabetical
rather than two lists, since the archive has few enough tags for one row to
read. Project and CV tags are a separate vocabulary and were left alone.

**Deferred**: the archive rail inside CatOS lists tags only a draft carries
(`art`, `fun` today), whose static pages do not exist until the draft
publishes. That follows the existing rule that CatOS shows drafts; a rail built
from `published` would fix it at the cost of previewing a draft's tags.

---

## "What vibe coding actually changed" is published

**Date**: 2026-09-25

**What was done**:

The post is out of draft, dated the day it went live. Its thesis is care rather
than quality: the quality argument belongs to the designers post, so this one
argues that freed hours are what pay for the humane parts of software, and that
the choice of what to spend them on is the reader's.

**The close is earned before it arrives.** Each paragraph now sets up the last
line: the opening frames friction as time taken from the person, the machine is
"built for the person reading it rather than the machine serving it", and a new
section, "Where the hours went", says when the humanity left (when the scarce
thing stopped being bytes and became afternoons) so that "back" has a referent.
The two earlier endings ("isn't your day a little brighter?", "worth
prioritising") were cut so the piece closes once.

**Decisions**: the standfirst stays on the docs line, because a slightly
controversial opener pulls in a reader who is not yet thinking creatively. The
closing sentence keeps "that way" after the bold, which pins the humanity to how
the hours are spent rather than to the model. The hurricane-shelter and
Michelangelo detour went; the patient-monitoring line carries that job. The
Christmas-tree anecdote no longer casts the PM as the person it was snuck past.

**Deferred**: the real italic for post prose (TODO, "Blog: a real italic") is
still the fallback text's one `<em>`.

---

## The blog's island is a useless machine

**Date**: 2026-09-24

**What was done**:

`Counter` is gone. The island in "What vibe coding actually changed" is now
`UselessMachine`: the card is a cardboard box, and a cat under it lifts the box
and swats the switch back off. The post argued that a cheap idea is worth trying,
and a button that counted was not making that argument.

**The card is the box.** It is not a card containing a drawing of a box: the
island itself is kraft board with a tape seam and a `THIS WAY UP` stencil it
keeps disproving. It pivots on its bottom-left corner, so what lifts is the thing
the visitor is reading, and what the lift opens is solid black: the only thing
ever visible in the gap is a pair of eyes, which is also why none of the
mechanism underneath has to bear looking at.

**The controls are physical.** A green lamp pushed through a hole torn in the
board, and a big red plunger beside it with its own cap, skirt and travel. The
plunger is a real `<button>`, so keyboard behaviour and ARIA state belong to the
element, but it is not the DS `Button`: there is exactly one of these and the
design system should not grow a red variant to serve a joke. The cost is real
and is paid in the stylesheet, which now owns this control's hover, active and
focus indicator. Measured rather than eyeballed: white on the cap is 6.4:1, and
the board ink had to flip with the theme, because the dark ink that reads 5.8:1
on light kraft only manages 2.7:1 on the dark board.

**Pressing it buys a pause, not a reaction.** The lift carries an
`animation-delay` of 1.8s, so the lamp goes green and then nothing happens at all
before the box stirs. It costs no timer and no phase: the delay is part of the
animation the phase already waits on. The reach itself runs 1.4s on a near-linear
curve, because a rise worth watching should not spend most of its travel in the
first fifth. Both shorten with the mood.

The box's drop has to finish inside the phase that owns it. `retreating` ends
when the paw's withdraw animation does, at `--reach-ms * 0.62`, and the drop was
starting at exactly that moment: the phase changed, the rule stopped applying and
the box snapped flat, so the drop never played at all. That snap was what read as
the box jumping down. It now waits out the whole withdraw and then lands, measured rather than
reasoned about: a script drives a real browser through a full cycle and prints
the box's angle and the leg's height every 50ms, which is how the ordering was
confirmed rather than assumed.

**The phase machine is React's, the clock is the stylesheet's.** `Phase` runs
`idle → lit → reaching → retreating → idle`, and every phase but `idle` ends when
a CSS animation reaches its last frame and fires `onAnimationEnd`. No
`setTimeout` anywhere, so a duration retuned in the stylesheet needs no matching
edit in the component. The moment of contact is the end of the reach rather than
a point inside it, which is what lets the lamp go out exactly when the paw lands.

Which element ends which phase is load-bearing rather than incidental. The box
ends both `lit` and `retreating`; the paw ends only `reaching`. The paw has to be
back under the box before the box comes down on it, so the drop is last, and a
phase that ended on the paw's own withdraw could never have waited for it. Each
handler guards on the phase it expects, which is what makes it safe to hang two
of them on two elements: the paw's withdraw ending mid-`retreating` is simply
ignored.

**The layout is a set of named physical relationships, not measured offsets.**
One angle, `--lift-deg`, is the lift; the wedge of dark under the box is
`tan()` of it, the paw's frame turns by it, and a mood that lifts more never has
to be told to darken more. The reach is `panel-bottom + cap/2 - arm-bottom`,
which is where the cap's centre sits above the box's bottom edge less where the
paw's base sits, so moving the panel moves the target. The paw is centred under
the plunger by construction. A measured `--aim-left: 6px` lived for one commit
and was exactly the kind of fudge this replaces: right at one width and one mood.

The paw rests below the box's edge by its own height, so a reach begins in the
dark and comes up out of it, and the frame it works in drops back under the box
on the withdraw's last frame, before the box comes down. Both were wrong for one
commit: rest sat two pixels above the edge, which is on the cardboard, so the paw
appeared there rather than from anywhere, and the frame stayed on top through
the drop, so the paw was drawn over the box as the box landed. A single contact
frame does not show either; a frame-by-frame of the live cycle showed both at
once, and is now how the cycle is checked.

The paw stands on the floor and emerges from the box's lifted edge, and the
markup says so. Its frame takes the box's angle, because where it comes out is
the edge and the edge rides up with the lift, by the same amount the switch on
the box does. The paw itself is counter-rotated inside that frame, because the
cat is standing on the floor and a leg is vertical. Measured: box at -3.5°, frame
at -3.5°, leg at +3.5° within it, leg at 0° on the page, toes within a pixel of
the cap's centre. A rotating limb was what read as
clunky, and going vertical also means the reach depends only on the box's fixed
height rather than on its fluid width, which is why the landing point no longer
needs tuning per breakpoint. The pad keeps its own size at the top rather than
being scaled, so it cannot squash. `z-index` steps up early: in the dark under
the box to begin with, where fur on void is all but invisible, over the box once
it is in the light.

**A look is a small lift, and the lift is a hinge.** The face sits flush with the
box's bottom edge and behind it, so a flat box hides it completely; peeking
rotates the box and the gap that opens is the only reason anything is visible.
Rotation only, about the bottom-left corner: a `translateY` was tried to
guarantee a gap in narrow columns and had to go, because it lifts the very corner
the box is supposed to be turning about and the hinge stops reading as a hinge.
The face moved next to the lifted end instead, where the gap is deepest. It stays
in until the visitor has seen a full cycle, because a face before that gives the
joke away before anyone has pressed anything.

**The dark is the wedge the lift opens, not a rectangle behind the box.** Its
height comes from `padding-bottom`, which resolves against the containing block's
_width_, so a percentage there is the box's width times the tangent of the lift
angle: the triangle tracks the box's width for free. A `clip-path` runs its top
edge from the pivot up to the lifted corner. It is sized for a little more angle
than the mood asks for, because dark that reaches above the box's own edge is
hidden behind it, while dark that falls short shows the page. As a rectangle it
read as a surface standing behind the box rather than as a shadow under it.

**The face is CatMap's cat, in CatMap's colours**, sampled from
`frontend/apps/mobile/assets/icon.png` in that repo rather than matched by eye:
a `#333c44` head, a `#fdf8ee` blaze and muzzle, a `#343c47` nose, a `#2a343b`
chin and `#eda031` eyes over `#1f2a32` pupils. It is one background image,
because a face this size is paths rather than boxes and inline SVG belongs to the
design system, with the eyes kept as real elements on top since they are the only
parts that move. The ears sit above the head rather than behind it: drawn under
the head shape they showed four pixels of tip and read as a flat cut.

**Mood is derived, not stored.** `presses` is the state; `moodFor` reads
`calm / annoyed / feral` off it at 3 and 5. The moods shorten the durations,
raise the lift, narrow the eyes and put the claws out.

**Reduced motion shortens, it does not remove.** The motion is the content here,
so stripping it would leave a button that does nothing. `prefers-reduced-motion`
sets the durations to `1ms`. Not `none`, and not `0s` on an `animation`: the
phases advance on `animationend`, so an animation removed under that query is a
machine that latches on its first press and never comes back.

**Three things the work turned up:**

- **jsdom has `TransitionEvent` but not `AnimationEvent`.** React reads
  `'AnimationEvent' in window` once at import to choose between `animationend`
  and `webkitAnimationEnd`, so without the constructor every `onAnimationEnd` in
  the app is wired to an event nothing dispatches, and a test that fires one
  passes vacuously against a handler that never ran. `src/test/setup.ts` now
  defines it, beside the `matchMedia` and `ResizeObserver` shims. Nothing else
  in the workspace used animation events, so this fixed a latent gap rather than
  unmasking a live bug.
- **`ds/no-inline-icon` bans every `<svg>` in app code,** though its message is
  about icons: sizing, colour tokens, `aria-hidden`. The paw is an illustration
  whose claws animate separately from its toes, and `ICON_NAMES` is the wrong
  home for that. Rather than take an exemption, the paw is rounded boxes and a
  `clip-path` triangle, which keeps every visual in the stylesheet.
- **`ds-guard` caught the box being called a card.** A local `.card` class reads
  as a local retelling of the DS `Card`, which this is not, so the class is
  `.box`. The guard was right for a reason its message does not give: the name
  was also just wrong.
- **`ds/no-bespoke-control` only fires on a DOM element carrying a control
  `role`,** not on a native `<button>`, which is the right line: the rule exists
  because a `role` is a promise about keyboard behaviour and focus that the
  element does not keep, and a real button keeps it. That is what makes the
  plunger legitimate rather than a dodge.

**Deferred**:

- The post's closing `[DRAFT: …]` beat is still Jordan's to write, and the post
  stays `draft: true` until it is.
- Under 520px the panel takes the box on its own. Checked by rule, not by eye.
- The contact sheet's markup was hand-written beside the component's rather than
  derived from it, and drifted: it grew a fourth toe the component never had, so
  a claw that was missing in the app was present in every frame I checked. The
  measurement scripts drive the real page and do not have this failure mode.
- The paw's pad waits in the dark at the start of a reach, and its beans are
  bright enough to read against the void. It scans as the cat being in there, so
  it stays, but it is a one-line change if it ever looks like a giveaway.
- Under `prefers-reduced-motion` the held beat is kept at 400ms rather than
  removed, on the grounds that a pause is not motion. A full second before an
  instant jump read as a hang, so it is shortened rather than preserved.

---

## The design system catches up with the app

**Date**: 2026-09-24

**What was done**:

Three stacked PRs (#171, #172, #173) and a fix (#178), from Jordan's rule for
the session: the app is what is correct, and the design system is what is out of
date and has to become the source of truth.

**`TextSurface`, for the text a window frames rather than a form labels.** The
desktop's plain-text windows and MouseMail's compose body were the same control
written twice, and `MouseMailForm` carried a comment saying why neither could use
`TextArea`: a compose body shows no label, draws no border and states no height,
because the window supplies all three. `TextArea` is a form field wrapped in a
`FieldShell`, and that shell is most of what it is, so switching it off would
have left `label` and `error` typed but meaningless. `TextSurface` is the
parallel component. `face` picks the type; `fill` says how the control stands to
its window, and padding, background and the focus indicator follow from it. A
label is required in one of the two ARIA spellings, which both call sites were
already doing by hand.

**The monospace line height stayed at 1.7**, the value the notes were set at,
rather than the `body-sm` token's 1.55. That is the rule in miniature: the app
was not bent towards the token.

**`SegmentedControl` deleted.** Nothing used it. The CV's length switch is
`SegmentedNav`, the appearance menu is a `MenuBar.RadioGroup`, and the overlay
tab bar is navigation drawn as a floating pill, so there was no consumer to find
and none worth inventing. The folder and stylesheet took `SegmentedNav`'s name,
two toggle-only selectors went, and `primitives/ToggleGroup.ts` went with its one
consumer.

**`--border-frame`.** `2px solid var(--brand-border-strong)` was written out 33
times, six in `Window` alone. One definition now, and the only literal left in
the source is that definition. `Card` deliberately does not take it: its border
weight is a variant axis, so it sets style, colour and width separately and
`floating` happens to land on the same two pixels. The dark theme needs no copy,
because a custom property substitutes where it is used rather than where it is
written.

**A regression, and what it taught.** The homepage's tag rows stacked one per
line instead of scrolling sideways, from the stylesheet split earlier the same
day. `.rowTags` is a variant that sets `flex-wrap: nowrap` and `overflow-x: auto`
and nothing else; when it and its base ended up in one sheet, the `composes`
pointing at the old file was dropped and the element switched to the variant
alone, so both halves of the pair went at once and there was no `display: flex`
for either property to act on.

**The check in front of it could not have caught it.** It compared declarations
present in the built stylesheet, and every declaration was still there; what
changed was which classes reached the element. Re-run as an element-by-element
computed-style diff between the pre-split commit and the fix, six blog pages and
about 1900 elements came back identical, which also confirmed nothing else in
the split had moved.

**#178's guard reads the stylesheet as text**, because a render cannot show it:
Vitest resolves a CSS-module class name but not `composes`, so `styles.rowTags`
is one class in a test and two in a browser, and a variant that had lost its base
would still satisfy `toHaveClass`. Confirmed to fail with the `composes` line
removed.

**Storybook is hosted again.** Its deploy job had failed on every merge to main
since 2026-09-17 because GitHub Pages was not enabled on the repository, which no
PR could reveal since the job is gated to `main`. Jordan enabled it, and the
first green run published to https://theduckgoesquark.github.io/CampingTrip/.
That is also where the one deliberate visual change of the day shows: design
system components render 2px tighter than they did, because the package adopted
the app's `--space-xs`.

**Deferred**: no `Card.Header`/`Card.Footer`, because two consumers is not three
and the second candidate turned out to be a different visual language. `TextArea`
is now the only unused export, and whether the apps grow a consumer or the
package drops it is in TODO.md, along with the missing rendered-CSS check that
would have caught the tag row.

---

## Syntax highlighting comes from Prism, and code blocks have a gutter

**Date**: 2026-09-24

**What was done**:

Two stacked PRs (#175, #176), from a question about whether thirty lines of
regex still justified not taking a dependency.

`Code.tsx` tokenised with a single regular expression that reached for comments,
strings, custom properties, JSX tags and `name=`/`name:` pairs. Keywords were
invisible to it, and `Code.module.css` already defined `.selector`, `.value`,
`.punct` and `.fn` that the regex could never emit: only LayerWalk's two
hand-built blocks used them. The stylesheet had outgrown the scanner.

It now renders `react-code-block` over `prism-react-renderer`, and both blocks in
LayerWalk gained the same line elements so the four walk panels and the two
hand-built ones match.

**Key decisions**:

- **The theme is empty on purpose.** `prism-react-renderer` applies a theme as
  inline styles, and `<Highlight>` falls back to `vsDark` when none is passed, so
  the default would have painted over every brand colour. `theme={{ plain: {},
styles: [] }}` leaves the token class names as the only styling, which is what
  `Code.module.css` needs. A test asserts no token carries a `style` attribute,
  because the failure mode is silent: the block would simply render in someone
  else's palette.
- **The token rules are ordered, not specific.** A Prism token carries several
  types at once (the `"` in `label="ok"` is `tag attr-value punctuation`), so
  every rule is a single class and the last matching one wins. The types the
  rules name were read off Prism's own output for the posts' snippets rather
  than guessed.
- **Bold is for keywords, not for names.** Mapping `class-name` and
  `maybe-class-name` onto `.element` wholesale made a TSX block mostly bold,
  since it names far more types and components than it has keywords. They keep
  the colour and lose the weight.
- **The gutter is a CSS counter, not an element.** Selecting a block therefore
  copies the code without the numbers, and a blank line still gets one.
- **The hanging indent is the point, not the numbers.** `.line` carries
  `padding-left` with a matching negative `text-indent`, so a wrapped line
  continues under the code rather than under a number it does not have. The
  block still wraps rather than scrolls, for the reason the stylesheet already
  gave.
- **`react-code-block` over its peer alone.** It is a thin wrapper: its own
  additions are line numbers and line/word highlighting. The numbers are not
  worth it on their own, but line highlighting is wanted for future posts, and
  the wrapper costs about 1.5 kB over the peer it requires anyway.

**Cost, measured**: the campsite's main chunk went from 226.5 kB to 255.6 kB
gzipped. Prism ships as one file with its grammars, and there is no lazy
language loading.

**Deferred**: the blog route is not code-split, so the landing page pays for the
highlighter too. Raised in TODO.

---

## One owner per token, and one stylesheet per component

**Date**: 2026-09-24

**What was done**:

Four stacked PRs (#165, #166, #167, #168), from a question about whether the
blog had drifted off the design system.

**The premise was half wrong.** `blog.module.css` was not bypassing the design
system for typography: three `font-size` declarations in 1266 lines, against 72
`display` and 63 `gap`, and the blog components call `<Text>` 78 times. It was a
layout sheet, and it said so in its header.

**The real bypass was a token collision, and it was live.** The campsite carried
a second `:root` token layer loaded after the design system's, and one name
overlapped: `--space-xs` resolved to the app's 4px in the product and the design
system's 6px in Storybook. Every component whose padding uses it, `Button`,
`Tag`, `Badge`, the `Window` tab strip and the form fields, rendered one size in
each. Nothing could have caught it, because oxlint and dependency-cruiser do not
read CSS.

**The design system adopted the app's value rather than the other way round**,
since 4px is what the site was designed against. That left `--space-xxs` and
`--space-xs` both at 4px, so the two collapsed into one rung and `--space-xxxs`
took the freed name: the scale is 2/4/8/16/24/32/48. What remained of the app
layer is the campfire scene's palette and monospace type, which is deliberately
not the brand, so it keeps its values under `--scene-*` where nothing it
declares can shadow a design-system name.

**`ds-guard` learned to read CSS.** `token-shadowed` takes its inventory from
the token sheets, the way the export list already comes from the barrel, and
fails on any other stylesheet redeclaring an owned name on the document. A
declaration scoped to a class stays legal, because that is how `Window` and
`DialogFrame` drop their radius. `raw-colour` enforces, inside the package's own
components, the rule its `CLAUDE.md` had only stated in prose.

**Its first catch was a real defect.** The danger `Badge` set white text with a
hex instead of the token its two siblings take, so in dark mode it sat at 2.66:1
on `#e8836b` where WCAG AA wants 4.5. The token gives 6.95:1 there and is
identical in light.

**No rule for raw px on spacing properties**, though one was proposed. At the
scope the package's rule is written for it has a single candidate, the active
window tab's `padding-bottom: 2px`, which cancels the 2px border of the strip
below it. That is geometry that happens to equal a spacing step, and tying it to
the scale would break the tab the day the scale moved.

**`blog.module.css` became one sheet per component.** Ninety-one of its 95
classes had exactly one consumer, so the file was thirteen private stylesheets
sharing a name. What stayed behind is what more than one page uses.

**Two elements were relying on emission order, and one was already wrong.** A
CSS-module class is hashed per file, so a rule can only select classes its own
file declares, and two equal-specificity rules on one element are settled by
whichever sheet the bundler emitted second. `composes` does not fix this: with
`.cvCondensed` composing `.cv`, the built stylesheet put `.cv` second and its
640px was beating the condensed CV's 720px. The condensed CV now states its own
declarations and takes no base class, and the homepage's scrolling tag row moved
next to the `.tagList` it overrides, where source order is the ordinary CSS
contract.

**`Card` gained `padding="none"`,** which is what `FeedPanel` needed in order to
stop hand-drawing the design system's own chrome: its bands each reach the
border, and the padding axis offered only `sm` and `md`. The panel's element
resolves to the declarations it had before.

**Verification was by comparison, not by eye.** For the token work, every
changed stylesheet was compared before and after with token names substituted
for their values: the only difference in the tree is an `@import` filename. For
the split, the built stylesheet was compared with the module hashes stripped, at
the level of at-rule context, selector and declaration: nothing lost, nothing
reselected. What is added is the condensed CV's two now-explicit declarations
and one duplicate copy of `shimmer.module.css`'s `.palette`, because two sheets
compose from it instead of one.

**Deferred**: no `Card.Header` or `Card.Footer`, because two consumers is not
three and the second candidate turned out not to be one. The framed-box chrome
is still restated inside `Tile`, `Window`, `DialogFrame` and `TransferProgress`,
which is now in TODO.md. The Storybook deploy's failure on `main` predates all
of this and is also in TODO.md.

---

## Dropped the music post, and linked the CV to the post that replaced it

**Date**: 2026-09-23

**What was done**:

`recordsForBuildingATentTo` is gone. It was a seeded draft with one written
paragraph and a `[DRAFT: ...]` beat, and it carried the only `music` tag on the
blog.

**Three tests named `music` because that post existed**: `tags.test.ts` and
`blogPages.test.ts` asserted against a tag with posts behind it, and
`LaptopScreenOverlay.test.tsx` opened `/blog/tags/music.html` in a browser tab.
All three now name `making`, which two posts carry. The `titleOfBlogPage` and
`iconOfBlogPage` cases still say `music`: they build the page object themselves,
so the string is a label rather than a lookup.

**The CV's "Enabling AI-Native Workflows" achievement now links to its post.**
`Achievement` gained an optional `postSlug`, rendered on the achievement's own
name row, pushed right by `justify-content: space-between` so it reads as the
achievement's rather than the last facet's. The slug is
`slugify(ourDesignersWriteTheUi.title)`, not a literal, so retitling the post
moves the link with it.

**The printed CV linked to a preview server that no longer exists.** A
root-relative `href` resolves against whatever served the page, and the PDF is
printed by Playwright against `vite preview`, so the CV's narrative shipped a
`http://localhost:4173/blog/projects/catmaps.html` to anyone who clicked
CatMaps in the PDF. `SiteLink` now carries the origin in the `static` render
target and routes in place in the `live` one, and both the narrative's CatMaps
link and the new post link go through it.

**A guard in `render-cv-pdf.mjs` rather than a note somewhere.** It reads the
link annotations back out of the PDF it just printed and fails the build if any
of them points at the preview origin. The check was confirmed to fire by
pointing it at the live origin, where it named all three on-site links.

**`SITE` and `SITE_ORIGIN` moved to `data/site.ts`.** They lived in
`blogPages.ts`, which imports `cv.ts`, so a component importing the origin and
being used from `cv.ts` closed a cycle: `cv` was `undefined` at module init and
three test files failed to collect. The new module imports nothing.

**The tape-deck callout went with it.** A tag with no posts resolves to `null`
and never renders a feed, so the `tag === "music"` branch at the foot of
`FeedPage` could not run. `Callout` had no other caller, so the component and
its styles are gone too. The `cassette` icon stays in the design system, which
does not need a caller to justify an icon.

**The LayerWalk rows centre their two columns.** `align-items: center` in place
of `start`: the code blocks run from two lines to a dozen, and a short one beside
a long paragraph read as a layout fault.

**The tests read their tag off the data now.** Swapping one literal for another
would have failed the same way the next time a post moves, so `tags[0].tag` is
the subject: the busiest tag, which exists as long as any post carries one.

---

## The design-system post, and the blocks it needed

**Date**: 2026-09-23

**What was done**:

`ourDesignersWriteTheUi` went from a seeded outline to a finished post, and the
blog grew the building blocks it needed on the way: a `LayerWalk` figure, a
shared `Code` block, and prose styling for lists, tables and inline code.

**`LayerWalk` is a dependency tree over a walk through its layers**: six layers
from raw tokens up to the application, each a row of prose beside a code block.
Above them sits a hand-drawn tree showing the real shape, which is not a chain:
raw tokens feed semantic tokens, semantic tokens feed the Tailwind variants, and
the variants and the Base UI primitives both feed components. Every node is an
anchor that scrolls to the row explaining it.

**It is drawn in CSS grid, not Mermaid**: Mermaid 12 unpacks to ~124MB and
renders at runtime, which would have taken the diagram out of the prerendered
HTML. The connectors are borders on grid-placed divs, the junction is three
sides of one box inset to the two column centres, and the whole thing costs no
dependency. An earlier version had a sticky scroll-spy rail; it was dropped in
favour of the tree, which carries the same orientation with no JS at all.

**No `Island` wrapper, deliberately**: the prose, code and diagram are real
content, so they render server-side and reach a crawler. Only the earlier
scroll-spy needed the client, and it is gone. A test asserts the component
renders without a browser.

**Three invalid-nesting bugs the dev server was hiding**: a `blockquote` inside
a `p`, a `ul` inside a `p`, and a `table` between `li` elements. React builds
the DOM directly, so all three looked fine in dev; the built site serialises to
HTML and the browser's parser force-closes the `p`, stranding the following text
outside any paragraph. Each is now a sibling, or lives inside the `li` it
belongs to. Verified against `vite preview` of `dist`, not the dev server.

**Deferred**: the `[DRAFT: …]` beats in the other three posts are untouched, and
they stay `draft: true`.

---

## CatMaps gets a page that says what it is, and one spelling

**Date**: 2026-09-21

**What was done**:

The CatMaps project page carried a single sentence ("Identifying and helping
track down missing pets."), so a visitor who opened it learned nothing the tile
had not already told them. It now carries four paragraphs in the same shape the
JordansCamp.Site and PhotoBroom entries use. The project was also renamed from
`CatMap` to `CatMaps`, which the repo had been spelling both ways.

**The product facts came from the CV; the reasons came from Jordan**: the
`CvProject` entry in `cv.tsx` already held the product description, the Rust and
React Native choice, the state-machine testability argument, the app-store
status and the AI-assisted-workflow experiment, none of which the project page
had ever used. What it could not supply was a personal origin, which is what the
other two entries open on. A first pass invented a stand-in (a missing-cat
poster on a lamppost) and said so; Jordan then supplied five real anecdotes and
the piece was rewritten around them. The invented opening is gone.

**The opening is the cats on the cycle to work**: knowing where each one sits
and roughly when, noticing when one stops being there, and having nowhere to put
the worry. The close returns to it in two lines. This is the same autobiographical
shape as the winter tent (JordansCamp.Site) and the Google Photos annoyance
(PhotoBroom), which the stand-in version could not manage.

**The collarless cat is what makes the product sound hard**: an affectionate cat
with no collar is usually not lost, so taking it to a vet to read its chip can
be the act that removes it from its own territory. That paragraph is where the
CV's "user safety is core to the product philosophy" bullet actually landed, as
a story rather than a claim.

**The product thinking leads and the tech follows, after a rejected draft**: an
earlier version bridged straight from the collarless cat into the stack, and
Jordan called the bridge weak, which it was, because it asserted a link between
the safety problem and the tech rather than earning one. The middle of the page
is now the design work: the scenarios that had to be walked (no demand for
personal details, no publishing where a pet reliably is, no catalogue for
anyone minded to steal one), and the incentive problem underneath them, which is
that a map of sightings only exists if people contribute and people only
contribute to something they already open. The answer he landed on is a QR code
on the missing posters that already go up on lampposts: whoever prints one
registers their pet in the act, and a stranger reading it can join the search.

**The stack is third from last, and its reason changed**: the CV's
framing was learning systems programming on a product with real stakes. Jordan's
own reason is reliability and a duty of care, wanting something he is
comfortable being relied on for the safety of animals and sometimes of people,
and a codebase an AI-assisted workflow can be held to because there is a right
answer to check against. The learning-systems-programming motive is off the
page; it remains on the CV, where it is true.

**The community loop answers the opening**: the app tells you when a cat you
photographed got home, and tells you when an animal you have photographed before
is reported missing, on the grounds that you are the person most likely to see
it again. That second notification is the thing the first paragraph is aching
for, so the page sets up a problem in its opening and answers it in its middle
without pointing at the fact. It also completes the incentive argument the QR
paragraph only half makes: posters explain how somebody arrives, notifications
explain why they stay.

**The shelter and policy ambition sits after the stack, not before it**: it had
been a 28-word paragraph wedged between two heavy ones, and it was the weakest
thing on the page despite carrying the largest claim. Moved below the stack it
has a job, which is to come back to the animals after the technical detour and
widen out a last time, so the closing line can snap back to a single cat on a
single wall. It was rewritten for that position: the old "Further out" had no
referent once the paragraph moved.

**"CatMaps" everywhere, reversing an earlier call**: a previous entry recorded
"CatMap keeps its title", but its stated reason was only that the rename had not
been explicitly requested and that tests referenced the slug. Asked and
requested this time. `cv.tsx`, the domain `catmaps.me` and the CV all said
CatMaps already, so `projects.ts` was the outlier.

**The slug changed with the title**, as it did for Camping Trip: slugs derive
from titles by design, so `/blog/projects/catmap.html` now 404s and the page
lives at `/blog/projects/catmaps.html`. Nothing in the repo links to the old
path; an external link would need a redirect. The `CATMAPS_PROJECT_SLUG`
constant in `cv.tsx` exists precisely so the CV's inline link cannot silently
drift from the title, and it moved with it.

**Design-system fixtures keep saying "CatMap"**: `Tile`, `Window` and
`DesktopIcon` stories and tests use it as sample label text with no tie to the
real project, and `docs/architecture.md` uses `catmap` for the AWS account
neighbour's real resource tags. Neither was touched.

**Three Strava share cards sit under the paragraph they are evidence for**: the
page now carries the journey, which is that before any app existed he
photographed every cat and every missing poster and tried to cross-reference
them out of his own camera roll. Posting the runs to Strava got closer, because
a run carries its route, so a sighting arrives already knowing where it
happened. What defeated it was reach: the person who would recognise the cat is
in a local Facebook group, not in a small Strava following. The cards are that
manual version, so they read as a proof of concept rather than decoration. They
are Strava's own export, so pace, time and distance are burnt into the image and
nothing restates those figures in markup, where they would drift from the
picture. Each card links to its activity.

**The wider value is a thing other people told him**: the paragraph about a pile
of sightings being worth more than one cat at a time now opens "When I told
people I was doing this, I realised", which is the order it actually happened
in. It follows the cards rather than preceding them, so the sequence is the
manual attempt, the evidence, then what talking about it revealed. Its old
closing sentence, that his own photos and Strava were "that same data from the
other side, sitting where nobody can use it", was cut: the journey paragraph now
says that at length, and keeping both said it twice.

**No `Island` here, despite being asked for one**: an Island exists so a live
component can replace a static fallback once JS runs, and its fallback is all a
crawler gets. Linked images need no JS, so wrapping them would buy a lazy chunk
and a hydration boundary in order to render the same markup twice. The Island
machinery does reach project pages, which was the question behind the request:
`ProjectPage` renders a non-string `description` as-is, and `prerender/entry.tsx`
puts project pages in the `static` render target exactly as it does posts.

**The links did not pair with the images in the order given**: three deeplinks
were shared as being in order and only the middle one was. Resolving each
`strava.app.link` (they redirect client-side, so the canonical URL comes out of
the page body) and reading each activity's `og:title` gave Lunch, Evening,
Morning against images labelled Morning, Evening, Lunch. Each run type appears
once on each side, so the mapping is forced rather than guessed. They run oldest
first on the page.

**`projects.ts` became `projects.tsx`**: JSX cannot live in a `.ts` file, which
is why `cv.tsx` has always been `.tsx`. Every import of it was extensionless, so
the rename touched nothing else. `projects.test.ts` asserted every description
was a `string`, stricter than the `string | ReactNode` the type has always
allowed, and now asserts only that one is present.

**The identifiable front doors are fine, asked and answered**: two of the cards
show a specific doorway and a specific new-build frontage, which sits oddly
beside the paragraph four above them about not publishing where a pet reliably
is. Jordan's call, in his words: a front door is not really someone's address.
The photographs were already public on Strava and stay as they are.

**Deferred**:

- **The "See this on my CV" link is now unblocked.** It was deferred pending a
  name mapping between `projects.tsx` and the CV; CatMaps no longer needs one,
  though JordansCamp.Site and "Jordan's Campsite" still would.

---

## Credits a visitor can open, and prose that stops sounding machine-written

**Date**: 2026-09-18

**What was done**:

The JordansCamp.Site project page lost its Source button, the art credits gained
a home on the site itself, every em dash in reader-facing prose was replaced with
the mark that names the join, and the project description was rewritten to a
four-beat story shape.

**The credits had to move before the link could go**:

Dropping `github` from the JordansCamp.Site entry orphaned the sentence saying
the art was "all credited in the GitHub repo", and the models are CC-BY, where
attribution is a licence condition rather than a courtesy. So the credits are now
`credits.txt`, the last item on the CatOS desktop, built from a `MODEL_CREDITS`
list rather than hand-copied prose.

That leaves the same facts in two places, the README table and the desktop file,
because they serve two readers. A test reads the README table and asserts it
names exactly the models `MODEL_CREDITS` names, so the two cannot drift. The test
was checked against a deliberately altered model name before being kept.

**Em dashes**:

Removed from prose a visitor reads: project and bookmark descriptions, the
notepad, blog posts, the PhotoBroom page, form and error copy, the meta
description. Each one took the mark its relationship called for rather than a
blanket substitution, so a list took a colon, a landed thought took a full stop,
an interrupting aside took brackets and a loose continuation took a comma.

Deliberately kept: window titles and control labels (`Volume — 40%`,
`Jordan's Camp — CatNav`), where the character is the Mac title separator rather
than punctuation; code comments and planning docs, which no visitor reads; and
the minimise glyph in PhotoBroom's overlay, which is an icon.

The rule itself lives in GlobalKnowledge, not here: a new `emdash` rule in
`comment-guard.py` that reads every line of a code file rather than comment lines
only, since prose in a React app lives in string literals and JSX text. A
`comment-guard: allow-line` marker exempts a single line for the glyph cases.

**Deferred**:

- Whether the window-title separators should go too. They are test-coupled and
  read as chrome rather than voice, so they were left.
- The bulk of the em dashes in code comments and in this file. No reader, and the
  hook now catches new ones.

---

## A page the browser opens places itself, and a card lands on its CV entry

**Date**: 2026-09-18

**What was done**:

CatNav's page scroll is now placed on navigation, the window frame compensates
its own inset when an anchor lands, and the homepage's professional cards link to
the CV entry each one is about rather than the top of the CV.

**Three bugs, one of them the cause of another**:

- **A page opened at the last page's offset.** `Window.Body` is one scroll
  container reused across every navigation, and nothing reset it — so following
  "See my full CV" from partway down the homepage opened the CV with the name
  scrolled off the top. Measured at 556px of carry-over from a homepage scrolled
  to 900.
- **An anchor landed flush against the chrome.** `scrollIntoView` brings a target
  to the scrollport's edge, which sits _inside_ `.body`'s padding, so the role's
  title touched the address bar with nothing above it.
- **The professional cards all pointed at `/blog/cv.html`** with no fragment, and
  the CV's project entries had no ids to point at.

**Key decisions**:

- **`scroll-padding-block-start` on the frame, not `scroll-margin-top` on the
  targets.** The frame owns the inset, so the frame owns the compensation; it is
  the same token as the padding it offsets, and it holds for every anchor in
  every window rather than for the entries someone remembered to mark.
- **One effect covers both the reset and the fragment.** A router navigation
  moves the address without the browser's own fragment handling running, so the
  fragment case needed JS anyway — and "scroll to the fragment, else to the top
  of the page" is the same sentence a real browser's rule is.
- **`behavior: "instant"`.** `.body` sets `scroll-behavior: smooth` under
  `prefers-reduced-motion: no-preference`, which is right for a move _within_ a
  page and wrong for one arriving: the smooth version animates the new page past
  content the visitor never asked to see.
- **The thesis card is derived from the CV's project entry**, filtered the way
  `FEATURED_ROLES` filters roles, rather than hardcoded. A card whose anchor the
  CV no longer renders now fails in `work.test.ts` instead of becoming a dead
  fragment no type can catch.
- **`WorkItem` carries `anchor` beside `to`, not a spelled-out fragment.** A
  built page holds the reader's copy of every id as well as the app's, so which
  of the two a link should name is a fact about the render — `useWorkHref` in
  `HomePage` resolves it through `useDocumentId`. Spelled into the data instead,
  the prerendered homepage linked `#role-lindus-health` while the prerendered CV
  only carried `#reader-role-lindus-health`: three fragments that worked under
  the router and went nowhere for a reader without JS. `semantics.test.ts` now
  resolves cross-page fragments against the page they name, which is what catches
  that; it previously checked same-page ones only.
- **`Element.prototype.scrollIntoView` stubbed in `src/test/setup.ts`.** jsdom has
  no layout and so ships no scrolling at all — the method is absent, not inert.

**Deferred**:

- **The personal column keeps its project pages.** Asked and decided: those pages
  carry more than the CV does, and PhotoBroom and Music Production have no CV
  entry to land on. A "See this on my CV" link from a project page to its entry
  is the version worth revisiting, and it needs a name mapping —
  `projects.ts` says "CatMap" and "JordansCamp.Site" where the CV says "CatMaps"
  and "Jordan's Campsite".
- **No scroll restoration on Back.** A real browser returns you to where you were
  in the page you are going back to; this returns you to its top.
- **The address bar drops the fragment**, since `browserPath` is the pathname
  alone. Showing it would be one more piece of the illusion.

---

## The contact footer reshapes on one threshold per stage

**Date**: 2026-09-17

**What was done**:

`.contact` in `blog.module.css` is a three-column grid rather than a row of
wrapping flex items, and the container queries move children between those
tracks instead of restyling a line flexbox had already broken.

**The bug**: flexbox decides a wrap on each item's `flex-basis`, not on what the
item could live with, so `flex: 1 1 18rem` on the text column put the wrap at
`132 + 24 + 288 + 24 + 156 = 624px = 39rem` — a sum over child widths. The
container query that restyled the wrapped rail said `34rem`, derived by hand and
under-counted, since it omitted the rail and one gap. Between 34rem and 39rem the
rail had dropped to its own line but kept `width: auto` and
`margin-inline-start: auto`, so it hung alone at the right edge under the links.
Jordan hit it at a footer width of about 37.8rem.

**Key decisions**:

- **Grid over moving the 34rem to 39rem.** The one-number fix was measured and
  works, but leaves the same shape: a literal derived from child widths, which
  goes stale the moment a mail preset gets a longer label. With explicit tracks
  no threshold is computed from anything, and a band where one has fired and the
  other has not cannot exist.
- **The queries style children, never the container.** A container query cannot
  restyle its own container in the queried axis — Chromium silently ignores a
  `grid-template-columns` change applied to `.contact` from inside
  `@container contact-footer`, which leaves the layout two-column and overflowing
  below 18rem. Both stages reposition via `grid-column` on descendants.
- **Thresholds are statements, not sums.** 38rem is "below this the text column
  is no wider than the rail beside it"; 27rem is "no room for the portrait beside
  the text either".

**Verified**: stepped a `vite preview` of `dist` from 1400px to 320px on
`/blog/cv.html` and `/blog/index.html` — the rail never sits on its own row at
less than full width, and neither the footer nor the document overflows at any
width. Reshape points land at 37.75rem and 26.75rem, each one event rather than
two. Jordan confirmed it by hand in the preview.

---

## The CV comes in two lengths, off one data module

**Date**: 2026-09-17

**What was done**:

- **A second CV page**, `cvCondensed`, at `/blog/cv-condensed.html` (Caddy also
  answers `/cv-condensed`), prerendered like every other blog page and printed to
  `/cv-condensed.pdf` by the same `build:pdf` step. Everything is a bullet: no
  narrative, no achievement facets, no commendations.
- **A switch on both CVs.** `CvHeader`, extracted from `CvPage`, carries the
  identity block, the matching PDF link and, out at the end of the name's line, a
  switch between the lengths built on the design system's `SegmentedNav`.
- **Four fields on the existing types** rather than a second data module:
  `Cv.profile`, `Role.short`, `Achievement.short` and `CvProject.short`.
- **`build:pdf` enforces the two-page budget** and prints the file before it
  judges it, so a failure leaves the document to look at.
- **A parity test**, `src/prerender/cvParity.test.tsx`, asserting the
  prerendered copy and the app's own render of each CV carry identical text and
  identical off-page links, and that the static copy's ids are exactly the
  live ones under a `reader-` prefix.

**Key decisions**:

- **Two URLs, not one page with a control.** A static host serves one file per
  path, so a `?view=` or a JS toggle would hand every crawler, unfurler and
  printer the same document — and a toggle holding both copies in the DOM would
  put the CV on the paper twice. This is the constraint `cv-design.md` already
  recorded for the other toggle, applied here.
- **`Achievement.short` doubles as the selection.** An achievement reaches the
  condensed CV by carrying a `short` and leaves it by losing one, so narrowing
  the document is an edit in `cv.tsx` rather than a rule elsewhere guessing
  which of Lindus's twelve matter.
- **A role with no achievements falls back to its `highlights`**, which are
  already one line each, so nothing had to be written twice to get those roles
  onto the page.
- **Both pages stay `schema.org/ProfilePage` and self-canonical.** They are two
  documents about the same person, not two copies of one, and an ATS landing on
  either still finds the `Person`.
- **The print-density rules are scoped to `.cvCondensed`.** The full CV's
  layout is untouched, so the open TODO about its length is still open and
  still measures what it measured.

**Deferred**:

- Gravity Sketch contributes six bullets to the condensed CV against Lindus's
  seven, because the fallback takes all of its `highlights`. That resolves when
  the roles below Lindus get the structured form — see the TODO item.

**Verified**: `pnpm -r test`, `pnpm -r exec tsc -b`, `pnpm lint`, `pnpm fmt`, and
a full `build` + `build:pdf` — `/cv-condensed.pdf` renders inside its two A4
pages, and a script checked its text against `cv.tsx` for every org, title,
skill, project, qualification and `short` with nothing missing.

---

## The design system gets a segmented control

**Date**: 2026-09-17

**What was done**:

- **`SegmentedControl`** — a Base UI toggle group, styled as one track of
  segments. Takes a single `value`/`defaultValue`/`onValueChange` string where
  Base UI takes an array, and reports only a real choice, so the control cannot
  land on nothing when the chosen segment is clicked again.
- **`SegmentedNav`** — the same look over a set of addresses: a `nav` of links,
  the one in view a `span` with `aria-current="page"`.
- **`src/primitives/ToggleGroup.ts`**, shimming `@base-ui/react/toggle-group` and
  `@base-ui/react/toggle`, since only `primitives/**` may import Base UI.

**Key decisions**:

- **Two components, not one with a mode.** The DS rubric sends a different ARIA
  role to a parallel component rather than a variant, and the difference here is
  exactly that: a group of toggle buttons reporting `aria-pressed` against a set
  of links reporting `aria-current`. One is a state, the other an address, and
  only the second survives with scripts off.
- **One stylesheet across both**, because the visual is a single idea and
  splitting it would guarantee drift.
- **Promoted at one consumer, against the rule of three**, deliberately and with
  Jordan's call: the tracker already holds a second consumer in the
  "Work with me? / Get to know me?" toggle.
- **No `size` axis.** Nothing needs a second size yet, and a speculative variant
  is API to keep correct forever.

**Verified**: `pnpm -r test`, `pnpm -r exec tsc -b`, `pnpm lint`, and
`pnpm check-deps` — the Base UI chokepoint rule passes, which is what proves the
primitive shim is carrying the import rather than the component.

---

---

## Design-system enforcement gets a third layer, for reinvention

**Date**: 2026-09-17

**What was done**:

- **`scripts/ds-guard/`** — a Node-only checker that reads the DS's exported
  names from its barrel and compares them against the names app code claims for
  itself (declared components, plus the CSS-module classes a file actually
  references). Reports `reinvented-component` (a name matching a DS export the
  file never imports), `missing-primitive` (a control the DS has no export for)
  and `unused-export`, then closes with two coverage numbers.
- **`scripts/oxlint/ds-plugin.mjs`** — an oxlint JS plugin with
  `ds/no-bespoke-control` (a control `role` on a plain DOM element) and
  `ds/no-inline-icon` (a literal `<svg>`), wired through `jsPlugins`. Both are
  errors at top level with an opt-out override for the DS package, tests, and a
  named grandfather list of three files.
- **A baseline ratchet.** `baseline.json` accepts today's findings; CI fails on
  anything new _and_ on any accepted entry that no longer occurs, so paying off
  debt means deleting its line.
- **Wired into `pnpm validate` and CI** beside the dependency-graph step, with
  fixtures and tests under `node --test`.

**Key decisions**:

- **A third layer rather than more lint rules.** Reaching past the DS (raw
  utility class, inline style) and reaching around it (importing the library the
  DS wraps) are both defined by something _present_ in a file or an import edge,
  which is why oxlint and dependency-cruiser catch them. Reinvention is defined
  by an _absence_ — no banned token, no import edge at all — so it needs the DS's
  export list held against the consumer tree, which is a cross-file question.
- **Head-noun matching, and compound exports matched only whole.** A `photoCard`
  is a card; a `cardBody` is a body. Matching every word buried the real findings
  under their own modifier classes. Indexing a compound export under its head
  noun made `TextArea` claim `PicnicArea` and `MenuBar` claim `ProgressBar`.
- **A style belongs to a file only if the file references it.** Stylesheets are
  shared across a directory here, and attributing every class in
  `blog.module.css` to every file in `blog/` blamed `formatDate.ts` for building
  a Card.
- **Composition is explicitly not reinvention.** A file declaring `PhotoCard`
  while importing `Card` is doing the intended thing, so the import suppresses
  the finding.
- **Zero new dependencies.** oxlint's `jsPlugins` carries the per-file rules and
  plain Node carries the rest, so the checker runs the same in a repo on ESLint.

**Deferred**:

- The baselined findings are real and unfixed — see the TODO entry.
  `SceneControls` is the worked example: a `<div role="switch">` with a
  hand-written keydown, a local `ControlButton`, and four inline glyphs.
- `missing-primitive` names the controls the DS never grew (switch, slider,
  spinner, menu, pill). Each is a DS PR, not a lint fix.

---

## The footer's CV row stands upright, and GitHub takes it back on the CV

**Date**: 2026-09-17

**What was done**:

- **`IdentificationCard` replaces `ReadCvLogo`.** Phosphor draws its CV glyph
  tilted, which read as a mistake beside an upright envelope and LinkedIn mark.
  The card is upright and landscape, so it matches the footprint of the two
  above it — a portrait page glyph sat visibly narrower.
- **The row says `CV`.** It matches the page's own title, its tab label and the
  URL, and it reads as a label beside `LinkedIn` rather than an invitation.
- **GitHub returns on the CV.** `waysToTalk` gives GitHub's row to the CV link
  everywhere the link has somewhere to go, and hands it back on the CV itself.

**Key decisions**:

- **Three rows on every page, rather than a strip that shortens.** With the CV
  link hidden and GitHub filtered, the CV's own footer came up a row shorter
  than the portrait beside it — the same imbalance that took GitHub out in the
  first place, in the other direction. Trading the row keeps both pages level.
- **`Resume` was considered and dropped.** Clearer to US readers, but it splits
  from the page title and the URL, and reads as an American import on a site
  whose prose is linted for British English.

**Verified**: the footer's suite covers both pages and asserts the strip is the
same height on each. That height assertion was checked against a deliberately
broken `waysToTalk` to confirm it fails when it should, since a count read off
an empty query passes vacuously. Driven in a browser against a `vite preview` of
`dist`: `CV` on a post, `GitHub` on the CV, three rows either way.

---

## The contact footer carries a link to the CV, and drops GitHub

**Date**: 2026-09-17

**What was done**:

- **`ContactFooter` offers `Read my CV`** as a third item in its profile list,
  beside the email address and LinkedIn. A `ReadCvLogo` glyph and a `RouterLink`
  to `blogPaths.cv` — no `offsiteLinkProps`, because the CV is a page on this
  site and a new tab for it would be wrong.
- **It is absent on the CV itself.** `BlogPageView` passes the `BrowserPage` it
  already resolved down to the footer, and the item renders only when
  `page.kind !== "cv"`.
- **GitHub left the strip.** A profile of Jordan's code is no answer to "let's
  talk", and a fourth row ran on past the portrait beside it. It is filtered out
  of `cv.links` in the footer alone, so the CV's own header row and the
  `schema.org/Person` still carry it.

**Key decisions**:

- **The page comes in as a prop, not off `useLocation`.** Reading the router
  would have been prop-free, but the app's URL is not always the page the footer
  is under: opening MouseMail moves the location to `/blog/desk/mousemail` while
  the CV stays rendered behind it, and the link would reappear on the page it is
  meant to be absent from.
- **In the profile list rather than the pill rail.** The rail is labelled "Ways
  to get in touch" and every pill on it opens MouseMail; a page link there would
  break that promise. The list is already a set of places to find Jordan.
- **GitHub is filtered, not deleted.** `cv.links` is the single source the CV
  header and the page head both read, so dropping the entry there would have
  taken GitHub off the CV and out of `sameAs` as well. The footer narrows the
  list instead. `glyphFor` lost its GitHub branch with it, since no URL reaching
  it can be a `github.com` one any more.

**Verified**: the footer's own suite, `tsc -b`, and the prerendered output —
`dist/blog/index.html` and `dist/blog/posts/index.html` carry the link,
`dist/blog/cv.html` does not. `build:pdf` still renders, so the footer is still
off the paper. Driven in a browser against both a `vite preview` of `dist` and
the dev server: the link navigates in-tab and opens a CatNav tab, the same as
the homepage's `See my full CV`.

---

## The desktop's icons wrap into columns instead of running off the bottom

**Date**: 2026-09-17

**What was done**:

- **The CatOS icon field wraps.** Icons fill the first column downwards, and a
  column with no room left for another icon starts a new one to its right. The
  container is `display: grid` with `grid-auto-flow: column` and
  `grid-template-rows: repeat(auto-fill, <cell>)`, which divides the field's
  definite height (it is absolutely positioned top-to-bottom) into as many cells
  as fit.
- **`.rail` became `.iconField`.** It is two-dimensional now, and the old name
  described a single column.
- **The cell size is a design-system token.** `--desktop-icon-width` and
  `--desktop-icon-cell-height` live beside `--menubar-height` in
  `tokens/dimensions.css`; `DesktopIcon` takes its width from the first, and the
  app's grid takes both. The height is a `calc()` over `--tile-lg`, `--space-s`
  and the `body-sm` type scale rather than a measured constant, so it cannot
  drift from the icon it is sizing.

**Why**: on a short viewport the seven icons ran past the bottom of the screen,
and the container composed the design system's `hidden` scrollbar class — so the
overflow was scrollable but nothing on screen said so. The Bin and
`DO_NOT_OPEN.txt` were simply gone.

**Key decisions**:

- **Grid, not `flex-flow: column wrap`.** Column-wrapping flex lays the columns
  out but does not grow the container's width to hold them, so wrapped columns
  paint outside the box and take its hit-testing with them. Grid sizes implicit
  columns correctly, and `width: max-content` then keeps the box exactly as wide
  as the columns it grew.
- **Wrapping rather than a scrollbar.** A scrollbar would have answered the
  literal report, but a desktop that scrolls its icon field is not a desktop.
  Wrapping also retired the workaround in `desktopItems.ts` that kept the way
  out high in the list because anything low was below the fold.
- **The bar is now `classic`, not `hidden`.** Wrapping leaves overflow possible
  only on a screen too short for a single cell, and silently clipping there is
  the failure this layout exists to prevent.
- **Windows may cover a wrapped column.** They are draggable and closable above
  768px, which is how any desktop recovers an icon under a window. Below 768px a
  window is fixed and covers the field entirely — unchanged, and already
  recorded as accepted behaviour.

**Verified**: measured in Chromium against a `vite preview` of the built site at
1440x900, 1440x600, 1280x420 and 900x300 — 2, 3, 4 and 7 columns respectively,
every icon fully on screen in all four. Vitest runs with `css: false` here, so a
unit test asserting any of this would pass vacuously.

**Deferred**: nothing.

---

## Prose is British English, and the editor and CI now agree on it

**Date**: 2026-09-17

**What was done**:

- **`cspell.json` is the single rule.** The VS Code Code Spell Checker
  extension and the new `pnpm spell` read the same file, so the editor cannot
  disagree with CI. That is why cspell was chosen over a faster Rust checker:
  the extension _is_ cspell, and nothing else can stop it flagging British
  spellings in the editor. oxlint was considered and cannot do it — its rule
  set has no spelling plugin.
- **`language: "en-GB"` stops British spellings being errors, but does not
  enforce British.** cspell's `en-GB` dictionary _accepts_ most American forms
  rather than rejecting them; only `behavior`, `defense` and `analyzing` fell
  out of it unaided. Enforcement is therefore a curated `flagWords` list in
  `us:gb` form, so the editor offers the British spelling as the fix.
- **Prose was corrected across the tree**, most of it in `data/cv.tsx` — the CV
  said `utilizing`, `prioritization`, `prioritize`, `participant behavior`,
  `Standardized Self-Serve Data Exports`, `analyzing`, `standardized`.
  `ARCHITECTURE.md` and the design system's component README followed. A second
  pass fixed the `center`/`colors` that sit in `.ts`/`.tsx` comments, which the
  linter deliberately cannot see.
- **`paralax` was a genuine misspelling**, not a dialect choice: `paralaxMul` in
  `CameraController.tsx` and the `ARCHITECTURE.md` line naming it. Renamed to
  `parallaxMul`.
- **Gating is editor, pre-commit and CI.** `pnpm spell` joins `.githooks/pre-commit`
  and `validate`, and gets its own CI step after Lint. It runs the whole tree in
  under two seconds, which is what made the pre-commit hook affordable.
- **`project-words.txt` is tracked, and `.vscode/settings.json` points the
  extension at it** with `scope: "workspace"`. Accepting a word from the
  editor's lightbulb therefore writes to the repo, not to a personal dictionary
  that would still fail CI for a fresh clone.

**Key decisions**:

- **Five Americanisms are deliberately unenforced: `color`, `center`, `gray`,
  `license`, `normalize`.** cspell applies one rule to an identifier, a CSS
  property and a comment alike, and cannot tell prose from code inside a source
  file. Banning these would flag `align-items: center`, photobroom's `gray`
  button colour, `String.prototype.normalize` and the MIT License. The list and
  the reasoning are commented in `cspell.json` so the absence does not read as
  an oversight.
- **Markdown gets the full list, including `color` and `center`.** It is the one
  place code and prose are syntactically separable, so fenced blocks, inline
  code and link targets are excluded by pattern and what remains is English.
- **`centered` stays American wherever it is the DS Modal's variant value.** It
  is in the public API (`ModalVariant = "centered" | "takeover" | "bare"`) and
  the matching CSS class. The component README now backticks the values instead
  of naming them in prose, which is both accurate and invisible to the checker.
- **`COMPLETED.md` and `docs/planning/archive/` are exempt.** They quote the
  real symbol names of code that no longer exists — a Django app's
  `serializers`, a `visualization` panel — so correcting them would make the
  record wrong rather than British.
- **`behaviour` is enforced despite the platform spelling it `behavior`.** Two
  ignore patterns carve out the CSS properties (`overscroll-behavior`,
  `scroll-behavior`) and the DOM option bag (`scrollBehavior`,
  `behavior: "smooth"`), which is cheap because the repo has only a handful.

**Deferred**:

- Prose inside `.ts`/`.tsx`/`.css` still relies on review for those five words.
  Closing it needs a checker that parses TypeScript and walks only comments,
  string literals and JSX text. Filed in `TODO.md` under Backlog. Not urgent —
  the whole repo held only fifteen Americanisms when the rule went in.

---

## The Lindus Health experience is written from evidence, and the CV takes Commendations

**Date**: 2026-09-16

**What was done**:

- **The Lindus Health role is rewritten from its source material** — a Linear
  work map, the monitoring plans and e-signature technical docs, and the ePRO
  correction proposal — rather than from memory. Eleven structured achievements and two plain lines replace seven bullets,
  ordered systems first, then the function Jordan founded, then the
  company-wide work. Form-level monitoring, the form-engine rebuild,
  e-signatures, the ePRO correction proposal and the visual-QA CI workflow were
  absent from the CV entirely and are the largest things in it.
- **The work is structured, not prose.** `Achievement` in `types/cv.ts` tells
  every piece of work the same way — Outcome, Feature, Difficulty, Approach —
  under its own name, rendered as a two-column `dl` with `dt`/`dd` arriving as
  fragments so each is a direct grid child. Outcome leads because it is the
  point, and a reader taking only the first facet of each still has the whole
  role. `Role.highlights` survives alongside it for the lines that are not
  projects: a course taught, a club founded.
- **Only `outcome` is required.** The Fire Team was a function rather than a
  feature, so that pair is absent rather than empty, and a test holds it.
- **Clinical vocabulary carries its own gloss.** Source data verification,
  drug-safety reporting, MedDRA, participant diaries and the export work are all
  written so a reader outside trials learns what they are in the clause that
  names them, and outcomes replaced feature lists where the features were the
  jargon.
- **The regulatory `[DRAFT — …]` beat is filled**, and the frameworks live in
  the Validate skills group — Good Clinical Practice, 21 CFR Part 11, ICH
  E6(R3), EMA Annex 11, MHRA GxP data integrity, ALCOA++ — where a screener
  looks for them, rather than inside a sentence.
- **Role and project chips are gone**, along with `Role.tags`, `CvProject.tags`,
  `TagRow` and the print rule that hid them. The homepage keeps its own tags in
  `work.ts` and never read these.
- **A Commendations section** (`Commendation` in `types/cv.ts`, last in
  `CV_SECTIONS`). `figure` holds the quote and its attribution, with the
  attribution in a `figcaption` outside the `blockquote` because it is about the
  quote rather than part of what was said, and the name is never a `cite` — that
  element names a work, not a person. The em dash is a CSS `::before`, so it
  stays out of the PDF's text layer like the rest of the page's flair.
- **The section renders only when `cv.commendations` has entries**, so the
  scaffolding could land ahead of the quotes without publishing an empty heading
  to the live page and the PDF.
- **`break-inside: avoid` came off `.cvRole`.** A role taller than a page cannot
  honour it and only ends the preceding page early; the first three children now
  take `break-after: avoid` and individual bullets stay whole instead. The PDF
  went from seven pages back to six while the content grew.

**Key decisions**:

- **No sponsor study is named.** The count (more than 25) is the asset; the
  names are Lindus client relationships, and this page is indexed and printed.
- **Ticket and project counts stay off the page.** 426 issues and ~50 projects
  read as throughput, which argues the opposite of the seniority case; studies
  led, studies touched and date spans carry it instead.
- **Empty beats an honest placeholder here.** The existing `[DRAFT — …]` beats
  are one line inside a section that is otherwise real; a whole section of them
  is not the same trade.

**Deferred**: the quotes themselves, a print-density pass on the six-page PDF,
and every experience entry below Lindus Health — all in TODO.md.

---

## The CV is repositioned for senior/staff roles, and shaped for the parsers

**Date**: 2026-09-15

**What was done**:

- **Positioning.** The headline and a three-paragraph Summary say what the CV is
  for: reliable systems for regulated, high-stakes domains, owned from discovery
  to operation, and what Jordan wants next. Two claims are set in `<strong>`.
  The years of experience are derived (`yearsSince` in `formatDate.ts`) rather
  than typed, so the figure cannot go stale on its own.
- **Section order and headings** follow what resume parsers map most reliably:
  Summary, Skills, Experience, Projects, Education, pinned as `CV_SECTIONS` in
  `CvPage.tsx` and held by `CvPage.test.tsx` along with the single `h1` and the
  month format.
- **A Projects section** (`CvProject` in `types/cv.ts`) for CatMaps, this site
  and PhotoBroom, in authored order rather than by date so CatMaps leads.
- **Skills are the software lifecycle**: Research, Design, Build, Test,
  Validate, Operate across the grid, with a full-width `Collaboration` row
  (`SkillGroup.fullWidth`) closing it under a double-headed arrow.
- **Organisations carry their mark and a link.** `Role.url` / `Role.logo` and
  the same on `Education`; `work.ts` now reads the homepage's logos from the CV
  rather than keeping its own copy, and `cv.test.ts` fails the build if a named
  logo is missing or a URL is not `https`.
- **Two links out of the Summary.** `Lindus Health` jumps to that role's card
  (`RoleAnchorLink` + `roleAnchorId`, through `useDocumentId` so the built page's
  two copies cannot collide), and `CatMaps` routes to its project page.
- **A narrow layout of its own.** Under 600px of window the six stages become a
  numbered pipeline, the numerals drawn with a CSS counter so no digit reaches
  the markup, the PDF or a screen reader. `@container window-page`, so a dragged
  window answers as well as a small screen — which meant publishing that same
  named container on the prerendered reader in `index.html`.

**Key decisions**:

- Order and headings come from fetched guidance on Greenhouse-style parsers:
  single column, plain standard headings, standard month-year dates, no icons or
  tables in the text layer. Verified by reading `dist/cv.pdf` back with
  `pdftotext` — one comma-joined list per stage, no chips, no interpuncts, no
  numerals.
- Decoration is drawn, never written: section separators, the lifecycle arrow
  and the pipeline numerals are all CSS, so the paper form stays a plain
  document.
- Icons on section headings were tried and dropped in favour of those
  separators.
- All pre-2020 material kept in full, by decision: this is the reference
  document, not the one-pager.
- `yearsSince` is read when the module loads, so a deploy is what moves the
  count on.

**Deferred**: two `[DRAFT — …]` beats only Jordan can fill — the Lindus
regulatory-compliance work and CatMaps' current status. Published as they are,
by decision, and recorded in TODO.

---

## "Things I'm working on" splits into personal and professional, and offers the CV

**Date**: 2026-09-15

**What was done**:

- **Two columns** under the section heading — `Personal` (the listed projects)
  beside `Professional` (the featured CV roles) — stacking to one, with a rule
  between the groups, when the section is narrower than `30rem`.
- **`data/work.ts`** reconciles the two sources into one `WorkItem` row shape.
  The personal column maps `listedProjects`; the professional column is written
  out, with each role's `org` checked against `cv.experience` so the homepage
  cannot advertise a job the CV does not list.
- **`ProjectRow` became `WorkRow`**, and the project title dropped from `h3` to
  `h4` to sit under each column's new `h3`. Rows carry no date.
- **Logos** at `public/images/projects/`: `lindus-health.webp`,
  `gravity-sketch.webp`, `st-andrews.webp`, each 104px (2× the 52px `--tile-md`)
  and under 3.2kB. CatMap's tile went white — its mark is dark and was
  unreadable on the old `#1a1a1a` fill.
- **Tags** are `Kebab-Case` throughout both columns, and scroll sideways rather
  than wrap: every strip is 27px tall whatever it holds.
- **A `See my full CV →` footer** under the grid — the feed panel's `All posts →`
  type, bold `body-sm` with the arrow, but none of its bar — and every
  professional row lands on `/blog/cv.html` too.
- **Tests**: `work.test.ts` pins both columns' contents — the role check drops a
  miss rather than throwing, so without it a renamed org would silently shrink
  the column — and asserts every named logo exists under `public/`.

**Key decisions**:

- **A container query on `.homeSection`, not `window-page`.** The room the grid
  has is whatever the feed beside it leaves, which on a wide window is far less
  than the window: the page container was 780px wide in a case where the section
  was 470px, and a `window-page` query would have put two columns where there was
  room for one.
- **Each tile's colour is its logo's own background** — black for Lindus, white
  for Gravity Sketch and St Andrews — so the square reads as one mark rather than
  a logo pasted onto a swatch.
- **The card says `Lindus`, the CV says `Lindus Health`.** `org` is the key into
  the CV, `label` is what the card shows: a CV names the employer in full, a card
  has room for what people call it.
- **The homepage's tags are not the CV's.** These say what the work was to a
  reader skimming; the CV's say what it was to a recruiter. The two sets differ
  on purpose.
- **MultiAgent Systems is written out in `work.ts`** rather than derived. It is
  the MSc thesis, and the CV carries it as one line under Education rather than
  an entry of its own, so there is nothing to look up.
- **The tag strip hides its scrollbar.** A persistent one (Windows, Linux —
  macOS overlays) would add its own height back to every card, which is the thing
  the strip exists to prevent. It still scrolls by wheel, trackpad and touch.

**Deferred**:

- All three professional rows land on the top of the CV. Anchoring each at its
  own role wants ids through `useDocumentId`, and a cross-document fragment into
  the client-side router is not something the dev server can prove — see the
  TODO item.
- The scrolling tag strip is not keyboard-scrollable. Giving it `tabindex` would
  put interactive content inside the `<a>` the card already is, which the HTML
  spec disallows. Every tag is also on the page the card links to, so nothing is
  only reachable by scrolling.

---

## The homepage's project list gets faces, and says what it is

**Date**: 2026-09-14

**What was done**:

- **`Tile` draws an image or a glyph** before falling back to the initial, with
  the same `icon` / `glyph` precedence `DesktopIcon` already uses. An image gets
  an empty alt: the tile is decorative and its label sits beside it.
- **`note` glyph** in the `Icon` set — a beamed pair of quavers, stroked like the
  rest.
- **`Project.icon` and `Project.url` are optional**, and `Project.glyph` is new.
  A project page with no `url` shows no visit button.
- **Section retitled** "Things I'm working on"; the intro's "This website is
  trying to do both" line is gone.
- **Data**: Camping Trip is now `JordansCamp.Site` (`react`, `three.js`,
  `creative`) with a 104px WebP crop of the tent scene at
  `public/images/projects/`; CatMap (`rust`, `react-native`, `product`) reuses
  `images/logo.webp`, the same file the laptop in the tent shows on its screen;
  Music Production (`guitar`, `drums`, `ableton`) is new, with the `note` glyph
  and no URL.
- **Tests**: `projects.test.ts` checks every named icon exists under `public/`;
  the overlay and prerender tests follow the slug from `camping-trip` to
  `jordanscamp-site`.

**Key decisions**:

- **Reuse the laptop's logo rather than downsize a copy.** It is already
  fetched for the scene, so the blog gets it from cache, and there is one CatMap
  logo in the repo rather than two that can drift.
- **PhotoBroom is unlisted, not removed.** Its project page is routed off the
  same `projects` array as the section, so `listed: false` keeps the page and
  the legacy `/blog/photobroom` redirect while `listedProjects` leaves it off
  "working on".
- **Bookmark tiles take their image too.** myNoise's mark is a 128px WebP;
  Eyezmaze's is its native 76px PNG, since upscaling pixel art gains nothing.
  `bookmarks.test.ts` checks the files exist, as `projects.test.ts` does.
- **CatMap keeps its title.** The request wrote both CatMap and CatMaps; the
  existing slug is referenced by several tests and the title matched the logo,
  so only the explicitly requested rename (Camping Trip) was made.
- **The slug changed with the title.** Slugs are derived from titles by design,
  so `/blog/projects/camping-trip.html` now 404s. Nothing in the repo linked to
  it; an external link would need a redirect.

- **Whole-card links, as `PostSummaryCard` does it.** Each project row and each
  tool chip is a `Card` rendered as a `RouterLink`, so the DS's own hover and
  focus affordances apply and the heading sits inside the link that names it.
  The tool grid is a wrapping flex row, so a chip is as wide as its label.
- The "Things I keep coming back to" note under the tools heading is gone.

**Deferred**:

- A redirect from the old `camping-trip` slug, if any inbound link exists.
- Music Production has nothing to link to yet; add `url` when there is.

---

## CatOS gets a light / dark / system switch

**Date**: 2026-09-14

**What was done**:

- **`MenuBar.RadioGroup` + `MenuBar.RadioItem`** in `@jordanscamp/ds`, on Base
  UI's radio menu parts: `menuitemradio` roles, a tick in a fixed-width slot so
  labels stay in one column, closes on a pick like `MenuBar.Item`. Stories
  (`WithRadioGroup`, folded into `AllVariants`) and tests.
- **`appearance`** on the session store (`light | dark | system`, default
  `system`), persisted with the rest of it.
- **`useColorScheme`** resolves that to the DS's two schemes, following
  `prefers-color-scheme` live when set to `system`.
- **`AppearanceMenu`** on the CatOS menu bar between Touch grass and the volume:
  a sun or a moon for the scheme in effect, dropping the three choices.
- **`<Brand>`** replaces the bare `<BrandProvider>` in `main.tsx`, applying the
  scheme only while the laptop is focused.
- `MENU_GLYPH_PX` shared between the two glyph menus rather than declared twice.

**Key decisions**:

- **The blog was light-only before this, not system-following.** `BrandProvider`
  defaulted to light and nothing read `prefers-color-scheme`; the dark tokens
  existed unused. `system` is therefore a new behaviour, and it is the default
  because a fresh visitor's OS is the best guess we have.
- **Scoped to CatOS, not the app.** The preference is the laptop's; the tent has
  its own night from the time-of-day arc, and its overlays would otherwise flip
  to dark for a setting chosen somewhere else. `data-theme` still goes on
  `<html>` (the DS needs that for body-portalled popups), so the scoping is by
  _when_ it is set rather than _where_.
- **Radio items, not three plain items with a check glyph.** `menuitemradio`
  carries `aria-checked`, which is what a screen reader needs to say which one
  is on; hand-drawing the tick would have said nothing.

**Deferred**:

- Leaving CatOS while dark reverts to light at the start of the takeover's 150ms
  exit fade, so the desktop lightens as it goes. Holding the scheme until the
  fade ends would need the modal to report when it has actually gone.
- `MenuBar.Menu` always aligns its popup to the trigger's start edge; on the
  right of the bar Base UI's collision handling keeps it on screen, but an
  `align` prop would place it deliberately.

## The send dialogs become design-system components

**Date**: 2026-09-14

**What was done**:

- **`AlertDialog`** in `@jordanscamp/ds` — compound slots `AlertDialog.Title` /
  `.Icon` / `.Body` / `.Actions`, matched by type so order does not matter.
- **`LoadingDialog`** — the same frame with no actions, for a wait nobody can
  act on.
- **`TransferProgress`** moved out of campsite into the DS beside `Window` and
  `DesktopIcon`, with `caption`, `from`, `to` and `durationMs` as props.
- **`DialogFrame`**, unexported, shared by both so the chrome cannot drift.
- **Stories and contract tests** for all three, and `SendDialog` rebuilt on top
  of them — the sent and failed states now carry a mark on the left, and an
  `AllVariants` story puts every body shape on one screen.
- **`DialogFrame` squares off its own contents**, scoping `--radius-*` to none
  the way `Window` does, so the buttons are hard-edged wherever the dialog is
  put rather than only inside a window.
- **The failure copy loses two lines.** "Your note is still behind this,
  untouched" went, and the helper text under the copy button went with it — the
  button now says "Copy the full message and paste into your email client",
  which is what the helper was for.

**Key decisions**:

- **Not a `Modal` variant, and the component says so.** `Modal` portals to the
  body, backdrops the viewport and traps focus. These cover their nearest
  positioned ancestor and trap nothing, because a dialog of this era blocked its
  own application rather than the machine. Building them on `Modal` would break
  the CatOS illusion, so the constraint is written down where someone
  "simplifying" it would read it. The cost is a contract on the call site:
  without a `position: relative` ancestor the scrim escapes to the page.
- **Two components over one.** They differ only in body content and whether
  there are actions, so one composable dialog would have covered both — but the
  call sites read better apart, and the shared frame is what stops the chrome
  diverging.
- **The animation duration is a prop, not a constant in two places.** It was
  1.6s hard-coded in CSS with a comment pointing at `SEND_FLOOR_MS`. That
  coupling could not survive the move into the DS, so `durationMs` sets a custom
  property and `SendDialog` passes `SEND_FLOOR_MS` in. The `steps(20)` and the
  gradient stops still cannot be derived from it.
- **`tone` colours the icon only.** Colour never carries the outcome by itself;
  the title and body do. A `tone` with no `AlertDialog.Icon` therefore shows
  nothing, which is the honest result rather than a bug.
- **No tone axis at all.** It began as info/success/danger, moved to `Badge`'s
  neutral/brand/accent/danger, and then went entirely: the mark is always
  `--brand-solid`. A prop whose every value renders the same colour is worse
  than no prop. What happened is carried by the title, the body and the glyph's
  own shape — a tick and a warning triangle are told apart by outline, not hue,
  which is also why the icon stays `aria-hidden`.
- **The copy button's label is short, and confirms.** A sentence-length label
  wrapped and stranded the icon, which briefly justified an `align` axis on
  `Button`; "Copy email contents" fits on one line, so that axis went too. On
  click it swaps to a tick and "Copied" for two seconds, then offers the copy
  again — Mantine is not a dependency of this workspace despite the stale note
  in CLAUDE.md, so there is no `useClipboard` to reach for. It sits in the
  actions row as the solid primary, with "Back" beside it.

**Deferred**:

- MouseMail's own three states are still only reachable through `MOCK_CONTACT`
  and a server restart. Standing up Storybook in campsite was considered and
  not taken — the DS stories cover the shapes, and a second Storybook is a
  second thing to maintain.

---

## The contact footer sits on the floor of whatever holds it

**Date**: 2026-09-14

**What was done**:

- **`BlogPageView` wraps the page in one `.page` element** (`flex: 1`) above
  `ContactFooter`, so the two containers that render it have exactly two
  children to lay out, whatever the page itself returns (`FeedPage` and `CvPage`
  are fragments).
- **CatNav's `.pageBody` is a column filling its body** — `min-height: 100%`,
  `display: flex`, `flex-direction: column`. The body is a flex item of a
  pixel-sized `.window`, so that percentage resolves.
- **The static document grows a height chain** under `html:not(.js)`: `body`
  is a `100dvh` column, and `.jc-brand` and `#reader` are `flex: 1` columns
  passing it down.
- **Verified on both surfaces** against the dev server and a `vite preview` of
  `dist`: on a page shorter than its container the footer's bottom edge equals
  the container's, the body reports no overflow so the grow box stays plain,
  and a page taller than the container still scrolls with the footer last.

**Key decisions**:

- **The slack goes into the page, not the footer's margin.** `margin-top: auto`
  on the footer would have replaced its `--space-xl` gap; a `flex: 1` sibling
  keeps that gap as the minimum and absorbs the rest.
- **Not `position: sticky` or `fixed`.** Sticky never engages on a footer that
  is already in view, and fixed would float over the window's content and
  ignore its scrollbar.
- **The no-JS chain stays behind `:not(.js)`.** The tent's shell relies on
  `overflow: hidden` at 100% height; the reader's document is a different
  layout and keeps its own rules.

---

## MouseMail is its own window, with its own URL

**Date**: 2026-09-14

**What was done**:

- **MouseMail's window id is now `/blog/desk/mousemail`** — a desk item's path
  like Smittens or the bin — instead of the pathless `"mail"`.
- **Two bugs fall out of that.** It now comes to the front when it is pressed,
  and it survives CatNav closing instead of being swept away with it.
- **The `mail` desktop-item kind stopped being a launcher.** `LaptopScreenOverlay`
  lost its mail branch entirely — the `OpenWindow` union, the `openMail`
  callback, the `pathFor` `Exclude<>` and the render fork all collapsed — and
  `CatosWindow` gained a `case "mail"` beside image, text, video and bin.
- **`sceneStore.openMail` became `setMailPreset`.** Opening the window is a
  navigation now; the store only carries the template the visitor asked for.
- **Regression coverage** for both symptoms, plus the invariant they rest on
  (`pathForWindow(WINDOW_MAIL, …)` returns a path). All four new overlay tests
  fail against the old pathless id.

**Key decisions**:

- **Both symptoms were one cause.** Every window operation in CatOS is expressed
  as a navigation: raise calls `pathForWindow` and navigates, close navigates to
  whatever is behind. A window with no path returns `null` from both, so raise
  did nothing and close fell back to bare `/blog` — the one address that means
  "empty desktop", which `applyOverlayState` honours by closing everything. So
  CatNav never owned MouseMail; the fallback URL wiped the desktop.
- **The original "deliberately no URL" was not load-bearing.** It reasoned that a
  route would be prerendered and a prerendered form cannot send. But prerendering
  is driven by `blogUrls()`, which already omits desk items and `/blog/about` —
  both of which have paths and windows. Verified against a built `dist`: no
  `blog/desk` file, nothing in `sitemap.xml`, and the `mailto:` fallback intact.
- **`/blog/desk/mousemail` rather than a new `/blog/mail`.** Desk paths are
  already excluded from the tab strip by `isBrowserPath`, so they are already
  independent windows — which is exactly what MouseMail wanted to be. It also
  fixes a latent bug: that path already resolved to a desk page whose window
  rendered `null`, leaving an invisible frame in the stack.
- **The template stays out of the URL.** A preset is what the visitor is part-way
  through saying, not a place, and a shared link that put words in a stranger's
  draft would be a strange thing to send. It lives in `mailPreset`, set by the
  footer just before it navigates, and cleared when the window closes.
- **`MOUSEMAIL_LABEL` lives in `data/mailPresets.ts`**, a leaf module, so
  `routing/windows` can derive the slug without importing the desktop — which
  reaches back round through `routing/navigation` to the scene store.

**Deferred**:

- The CatOS menu bar still has no MouseMail entry, and the homepage's "let me
  know" still routes through the contact footer rather than the window's own URL.
  Both are in TODO.md.

---

## A failed send says which failure, and hands the note over

**Date**: 2026-09-14

**What was done**:

- **`submitFeedback` reports a reason** rather than a bare `{ ok: false }`:
  `busy` (429), `refused` (other 4xx), `server` (5xx), `offline` (no answer).
- **`useCompose` names the one refusal a person can trip.** It keeps the moment
  it posted, so a `refused` that beat the dwell floor becomes `hasty`.
- **The dialog explains, per reason.** Where trying again would help, the
  sentence says so — "Back to my note" already leads to a Send that works, so
  there is no second button.
- **One copy button** puts `To:`, `Subject:` and the note on the clipboard as a
  block to paste into any mail client. The `mailto:` link is gone, and with it
  the `mailto` prop through MouseMailWindow → MouseMailForm → SendDialog.
- **Shorter confirmation copy**, in Jordan's words, turning on whether a reply
  address was left.
- **The dev mock answers any status**, since the copy now turns on which.

**Key decisions**:

- **The status line is not a secret.** `submitFeedback`'s old comment said a
  reason would tell a bot which check it tripped. True of the _endpoint_, which
  still answers all of its checks with the same 400 — but not of this wrapper: a
  bot reads the raw response and never runs our TypeScript.
- **No stored "already sent" timestamp.** Nothing limits how often one visitor
  may post — `reserved_concurrent_executions = 2` counts messages in flight
  across everyone — so a local guess would be wrong in the common case. The
  status answers it directly, and `busy` copy never implies a personal limit.
- **Clipboard, not a rendered block.** The draft is already on screen behind the
  dialog, so repeating it would only make the dialog tall. When the clipboard is
  refused — no secure context, or permission denied — the text appears as a
  selected read-only block instead, which is not a path the happy case pays for.
- **The note is trimmed but its inner newlines are kept**: those are the
  visitor's paragraphs. No `From` line, since the client they paste into
  supplies their own address.

**Deferred**:

- The confirmation no longer quotes the reply address back, so a typo in it
  goes unnoticed. Jordan's copy, deliberately — worth revisiting only if
  someone reports a reply that never arrived.
- Nothing rate-limits one sender. See the TODO item.
- **MouseMail's window id is now `/blog/desk/mousemail`** — a desk item's path
  like Smittens or the bin — instead of the pathless `"mail"`.
- **Two bugs fall out of that.** It now comes to the front when it is pressed,
  and it survives CatNav closing instead of being swept away with it.
- **The `mail` desktop-item kind stopped being a launcher.** `LaptopScreenOverlay`
  lost its mail branch entirely — the `OpenWindow` union, the `openMail`
  callback, the `pathFor` `Exclude<>` and the render fork all collapsed — and
  `CatosWindow` gained a `case "mail"` beside image, text, video and bin.
- **`sceneStore.openMail` became `setMailPreset`.** Opening the window is a
  navigation now; the store only carries the template the visitor asked for.
- **Regression coverage** for both symptoms, plus the invariant they rest on
  (`pathForWindow(WINDOW_MAIL, …)` returns a path). All four new overlay tests
  fail against the old pathless id.

**Key decisions**:

- **Both symptoms were one cause.** Every window operation in CatOS is expressed
  as a navigation: raise calls `pathForWindow` and navigates, close navigates to
  whatever is behind. A window with no path returns `null` from both, so raise
  did nothing and close fell back to bare `/blog` — the one address that means
  "empty desktop", which `applyOverlayState` honours by closing everything. So
  CatNav never owned MouseMail; the fallback URL wiped the desktop.
- **The original "deliberately no URL" was not load-bearing.** It reasoned that a
  route would be prerendered and a prerendered form cannot send. But prerendering
  is driven by `blogUrls()`, which already omits desk items and `/blog/about` —
  both of which have paths and windows. Verified against a built `dist`: no
  `blog/desk` file, nothing in `sitemap.xml`, and the `mailto:` fallback intact.
- **`/blog/desk/mousemail` rather than a new `/blog/mail`.** Desk paths are
  already excluded from the tab strip by `isBrowserPath`, so they are already
  independent windows — which is exactly what MouseMail wanted to be. It also
  fixes a latent bug: that path already resolved to a desk page whose window
  rendered `null`, leaving an invisible frame in the stack.
- **The template stays out of the URL.** A preset is what the visitor is part-way
  through saying, not a place, and a shared link that put words in a stranger's
  draft would be a strange thing to send. It lives in `mailPreset`, set by the
  footer just before it navigates, and cleared when the window closes.
- **`MOUSEMAIL_LABEL` lives in `data/mailPresets.ts`**, a leaf module, so
  `routing/windows` can derive the slug without importing the desktop — which
  reaches back round through `routing/navigation` to the scene store.

**Deferred**:

- The CatOS menu bar still has no MouseMail entry, and the homepage's "let me
  know" still routes through the contact footer rather than the window's own URL.
  Both are in TODO.md.

---

## MouseMail sends over a wire, and says what happens next

**Date**: 2026-09-14

**What was done**:

- **"Not sent" is now "Draft".** The old label named a failure that had not
  happened; a message nobody has sent yet is a draft.
- **The wait is drawn.** Sending replaces the compose surface with a 1995
  file-copy dialog: a tower at one end, a globe at the other, an envelope hopping
  a dotted line between them over a bar that fills a block at a time. Everything
  steps rather than eases, on one 1.6s clock.
- **The confirmation turns on the reply address.** Leave one and it is quoted
  back with a promise to use it; leave none and the note is called a message in a
  bottle, which is what it is.

**Key decisions**:

- **The sending phase is held open at a floor** (`SEND_FLOOR_MS`), because an
  endpoint answering in 200ms would flash the bar and be gone. This is a
  different floor from the endpoint's anti-spam dwell, which stays where it is —
  holding the visitor there would punish someone who simply types fast. Under
  reduced motion there is no animation to buy time for, so the floor is zero and
  the graphic is hidden by the same media query that hides the blog's shimmer.
- **A progress bar rather than an envelope folding and flying off.** Both were on
  the table. The bar covers a wait of unknown length natively and lives entirely
  inside the form body; the flight is a fixed-duration flourish that would have
  to play after the response lands, leaving the wait itself still blank, and
  would have to escape `Window.Body`'s overflow to fly anywhere.
- **The bar fills by clipping, not by growing.** Its gradient is sized off its own
  box, so a growing box would squash its blocks instead of uncovering them.
  `clip-path: inset()` under `steps(20)` reveals one block per step.
- **The live region is the transfer element itself**, not a wrapper around it.
  A wrapper is another box between the window's page and the graphic, and that is
  what its `min-height: 100%` then resolves against — which pinned the whole
  transfer to the top of an otherwise empty window until it was removed.
- **The character count now shows only while editing.** With the writing surface
  gone during sending, "how much room is left" is a question about a window
  nobody can type into.

**The send outcome is a dialog over the draft, not a replacement for it**:

- Sending puts a small window over MouseMail's page — its own title bar, the
  transfer inside it — and switches the draft beneath to `inert`. The desktop
  behind stays live: a file-copy dialog blocked its own application, not the
  machine, and MouseMail is deliberately a window rather than a dialog.
- The confirmation and the failure both land in that same small window. `OK` on
  the confirmation closes MouseMail, the errand being done.
- Because the draft is switched off rather than unmounted, a failed send now
  hands the words back — "Back to my note" returns to them intact. That was one
  of the two problems this work had previously logged in TODO.md; the other
  (a closed-and-reopened MouseMail showing a stale confirmation) is now moot for
  a successful send, which closes the window rather than leaving it.
- Focus moves into the dialog on open but is not trapped, which follows from the
  desktop staying live: there is nowhere it would be wrong to go.
- The panel is app-local rather than a `Window`. That component earns its
  geometry by being something you can drag, resize and maximise, and a transient
  send dialog is none of those.

**Deferred**:

- The failure copy is a placeholder pending separate work on failure handling.
  It keeps the `mailto:` the old failure screen offered, so the path that always
  works has not gone anywhere in the meantime.

---

## The contact footer asks, and MouseMail is a compose window

**Date**: 2026-09-13

**What was done**:

- **The footer's reasons rail.** The invitation was a sentence ending in a link
  called "here". It is now four reasons — Bug report, Feedback, Working together,
  Other — in a column at the footer's right edge, each one a template.
- **MouseMail composes rather than collects.** A To/From/Subject header band over
  a writing surface, Send at the far end of the template bar, the phase and the
  character count in the status bar. The frame grew to `lg` to hold it.
- **Templates prefill both fields.** Picking a reason writes that template's
  subject and body. The rail downstairs and the pill row upstairs are one list
  (`data/mailPresets.ts`), so the reason clicked is the pill selected.
- **The subject reaches the inbox** as a line of the mail body, with its own
  length cap enforced at the endpoint.

**Key decisions**:

- **The subject is not the mail's `Subject`.** SNS was chosen over SES precisely
  so that nothing a stranger typed reaches a header field; putting the typed
  subject there would hand back the mail-injection surface that choice removed.
  It goes in the body, where a newline is harmless.
- **Every trigger stays a real `mailto:`.** Each reason's anchor carries that
  template as `?subject=&body=`, so a visitor with no script gets the same
  template in their own mail client from the same click. The prerendered page
  runs none of MouseMail, and a prerendered form is a form that cannot send.
- **A template replaces prefill, never typing.** Each field remembers whether the
  visitor has edited it. Swapping reasons freely rewrites text a template put
  there and never touches a word someone typed.
- **One rail shape at every width** — always a column, right-aligned while there
  is room beside the text and full-width when there is not, where the portrait
  centres over it too. A grid of reasons was the alternative; a single rule is
  easier to hold and to keep true, and it costs only a taller footer on a phone.
  Which state applies comes from a container query the footer declares for
  itself, because the same footer renders on the open page and inside a CatOS
  window the reader can resize, and neither says anything about the other. The
  cells carry a 44px floor there, being aimed at with a thumb as often as a
  pointer.

**Also fixed**:

- `Tag.module.css` reset the native control font with the `font` shorthand, which
  also cleared the `font-size` and `font-weight` the file set two declarations
  earlier — and from a rule that outranked them. Every `Tag` rendered as a link
  or a button, the blog's tag rails included, drew at the inherited 16px/400
  rather than 12px/700, while a `<span>` tag beside it drew correctly. `.base`
  already names every font longhand, so the reset was redundant as well as
  harmful and simply goes. Not unit-tested: the design system's tests run with
  Vitest's `css: false`, so no stylesheet reaches jsdom and any assertion on
  computed type passes whether the rule is there or not.
- `FieldShell` ran the optional marker onto the end of the label in the
  accessible name — "Emailoptional" — because the flex `gap` between them is
  layout rather than text. A whitespace child fixes it and, being whitespace-only
  in a flex container, changes nothing on screen.

**Deferred**:

- Declaring the footer a container also makes it what `--text-title-1-size`'s
  `cqi` resolves against, so "Let's talk" now sizes to the footer rather than to
  the page around it. Inside a window the two are within a pixel of each other;
  on the open page the heading is smaller than it was. Left as is — a heading
  sized to its own band is the more defensible of the two.

## The Caddyfile exists once

**Date**: 2026-09-11

**What was done**:

- **`infra/templates/user_data.sh` stopped carrying a second Caddyfile.** The
  34-line heredoc is now `${caddyfile}`, and `ec2.tf` injects
  `file("${path.module}/Caddyfile")` into the `templatefile` call it already
  made. The two copies were directive-for-directive identical at the time of the
  change, but the baked one had lost every explanatory comment, and the only
  thing holding them together was a note asking the next editor to remember.
- **`ignore_changes` grew `user_data`**, which is the half that removes the
  restart. See below.
- **`var.domain_name` is no longer passed to the template** — it had no other
  use there — and a `precondition` asserts the Caddyfile names it, so the
  variable cannot silently disagree with the config Caddy serves.
- `docs/architecture.md` and `.claude/skills/new-site.md` both instructed the
  next person to write the server block in two places. They no longer do.

**Key decisions**:

- **Injection plus `ignore_changes`, not a boot-time S3 fetch.** TODO.md
  recommended fetching, on the grounds that rendering both from one
  `templatefile` would leave every Caddyfile edit bouncing production. That is
  true of injection on its own and was the real objection — the contact-endpoint
  merge took the site down for about half a minute this way. It stops being true
  once `user_data` is ignored: the field then produces no plan diff at all, so
  nothing restarts.
- **Ignoring `user_data` costs less than it looks.** Cloud-init runs once per
  instance, so the stored script is only ever read at creation, and
  `ignore_changes` substitutes prior state only where an object already exists —
  a replacement still boots from the current config. The restart it removes was
  never applying anything. The genuine cost is that a `user_data.sh` edit now
  produces no plan diff either, so a future bootstrap change will not announce
  itself; it was already not being applied, but it was at least visible.
- **Fetching would not have fixed the restart on its own.** It takes the
  Caddyfile out of `user_data`, but a `user_data.sh` edit still bounces the
  instance. `ignore_changes` was wanted either way.
- **`file`, not `templatefile`, for the Caddyfile itself.** Rendering it would
  let Terraform interpolate `var.domain_name` and the contact Lambda's function
  URL, but `deploy.yml` ships that same file to S3 unrendered — a template there
  would put literal `${...}` on the box.

**Deferred**:

- **The contact Lambda's function URL is still pasted by hand** into the
  `reverse_proxy` line, with `output "contact_function_url"` existing to be
  copied from. Terraform knows the value, but having Terraform write the
  Caddyfile to S3 would race `deploy.yml` — the same race already in TODO.md.
  Fixing it means taking the Caddyfile out of `deploy.yml` entirely, so it waits
  on that item.

---

## MouseMail can actually send

**Date**: 2026-09-11

**What was done**:

- **An SNS topic, a Node 22 arm64 Lambda and a public Function URL** (#131), with
  `/api/contact` proxied to it by Caddy on the site's own origin (#135). The
  handler validates, publishes one string, logs nothing and returns 204.
- **The CI roles gained the permissions to manage them** — `lambda:*`/`sns:*`
  scoped to `jordanscamp-prod-*` on the apply role, `Get*`/`List*` on the
  read-only plan role, and `/aws/lambda/*` added to the log-group scope.

**Key decisions**:

- **SNS over SES.** The whole message is one body string, so no caller-influenced
  value reaches a header field and mail injection cannot exist in this path. It
  also skips domain identity and DKIM. The cost is no working Reply-To: the
  address, when given, sits in the body. SES is a later upgrade needing no
  frontend change.
- **`reserved_concurrent_executions = 2` is the cost ceiling**, since a public
  unauthenticated URL can be called as often as anyone likes. Caddy fronting it
  removes CORS, not the need to validate.
- **An explicit `aws_lambda_permission` for `lambda:InvokeFunction`.** A `NONE`
  auth URL needs two resource-policy grants, not one; the provider adds the
  other, and adds this one only from 6.28. Without it the URL answers 403 after
  an apply reporting success.
- **Three `depends_on` from the resources to the CI policy that authorises them**,
  because Terraform draws no edge from a policy document to the API calls it
  permits.

**Deferred**:

- The provider pin, the Caddyfile's second copy and the deploy/apply race are all
  in TODO.md. The last two bit during this work: a `user_data` edit restarts the
  instance, and the concurrent deploy failed against the stopped instance.
- **Anti-spam stays a honeypot and a dwell check.** `mountedAt` is client-supplied
  and a bot can lie about it, so this only costs the naive ones. Turnstile is the
  answer if it is ever actually abused.

---

## The masthead and contact shimmer run on one brand colour

**Date**: 2026-09-11

**What was done**:

- **`rainbow.module.css` → `shimmer.module.css`**, with `--rainbow-*` renamed to
  `--shimmer-*` throughout. Six hand-tuned stops per theme collapse to a single
  `--shimmer-colour: var(--brand-solid)`, which already carries its own light and
  dark values — so the module no longer needs a `[data-theme="dark"]` block.
- **A shared `--shimmer-band`**, the transparent → colour → flat middle that the
  `.sheen` wash and the masthead's `.sweep` both build their gradient from. The
  two described the same bar in two places before.
- **`.brighter` is plain `color`**, not a gradient clipped to the glyphs. That
  drops its `@media (forced-colors: active)` carve-out with it: forced colours
  substitutes a system colour for `color` on its own, which is exactly what the
  clipped fill had to be talked into doing.
- The warm/cool sparks are untouched.

**Key decisions**:

- **Sea-green over amber.** `--brand-solid` is the documented primary; amber is
  the accent. It also decides the contrast question for free — "brighter." is a
  permanent 34px word, so it is held to 3:1, and sage-6 clears that on ivory
  where amber-6 does not.
- **The band keeps its geometry.** Angle, travel, duration, delay and the
  44%/61% shoulders are what made the sweep the reveal boundary for
  "brighter." at any wrap; only the stops inside it changed.
- **The file was renamed rather than left named `rainbow`.** Two consumers, so
  the rename was cheap, and a module named for a palette it no longer has is a
  comment that lies.

**Deferred**: nothing.

---

## The laptop can be turned down without leaving it

**Date**: 2026-09-10

**What was done**:

- **One master level, in the session store.** `volume` (0–1, persisted,
  clamped in the setter) sits beside the existing on/off flags: they choose what
  plays, it chooses how loud all of it is.
- **Two families of source, two ways of answering to it.** The synthesised ones
  — `soundEffects`, `campfireSynth`, `useTypingSound` — now connect to
  `audio/masterVolume`'s `getMasterBus()` in place of `ac.destination`, a single
  gain node ramped over 20ms so a level change mid-note does not click. The
  sampled ones are Howls mixed in Howler's own context, so `audio/howlerBus`
  puts the same number on `Howler.volume()`, which multiplies every Howl on top
  of its own gain — a bed keeps its place in the day/night mix and a fade
  already in flight still lands scaled.
- **A tray volume in the CatOS menu bar**, left of the clock. The trigger is a
  Phosphor speaker whose waves follow the level and whose accessible name
  carries the reading; the panel holds a quiet speaker, the ramp, a loud
  speaker, and the percentage.
- **A volume row in the tent's gear panel**, above the toggles it governs.
- **`MenuBar.Panel` in the design system**, over a new `Popover` primitive. A
  `MenuBar.Menu` would have sat the slider in a `menu`, where a range is not a
  `menuitem` and the menu's roving focus eats its arrow keys.

**Key decisions**:

- **A level, not a fourth toggle.** The complaint was reaching the tent's gear
  cluster from behind a full-screen takeover, which a duplicate mute button
  would have answered too — but the beds, the music and the one-shots had three
  unrelated fixed gains and no way to trim any of them.
- **Silence is the mute.** The bottom of the fader's travel is 0, so there is no
  second control to explain and no remembered level to restore.
- **Each surface in its own idiom, one control underneath.** `VolumeSlider` is
  the wiring — a native range, for its arrow keys, Home/End and value
  announcement — and each surface skins it: the desktop gets the 90s tray ramp,
  a right-angled triangle filled as far as the level reaches, drawn as two
  polygons so the fill needs no clip path; the tent keeps its rounded
  lantern-amber slot. Neither draws a handle it does not need — the desktop's
  reading is the filled area, so a cap riding it would be a competing answer.
- **`Howler.volume()` rather than scaling each bed.** Multiplying the level into
  the day/night mix meant re-mixing on every drag, and the fade time that suits
  a dawn crossfade is a second — far too slow for a fader.
- **The end glyphs are decorative.** They say which way is louder; the state is
  the fill, the bar's glyph and the percentage.

**Deferred**:

- The video window's YouTube embed is outside both buses — see TODO.

---

## The tent stops drawing when the blog covers it

**Date**: 2026-09-10

**What was done**:

- **`<Canvas frameloop>` is now driven by the route.** `SceneRoot` passes
  `paused={covering}` to `TentScene`, which maps it to
  `frameloop={paused ? "never" : "always"}`. R3F cancels its `requestAnimationFrame`
  loop on `"never"` while leaving the WebGL context, compiled shaders and
  uploaded textures resident, so the mount latch keeps its whole point — closing
  the overlay is still instant — without paying for frames nobody can see.
- **The measurement, so the claim is not a guess.** Playwright against a
  `vite preview` of `dist`, with every WebGL draw entry point and
  `requestAnimationFrame` wrapped as counters. Before: the blog route ran at
  60fps and ~10,200 draw calls/sec, more than the tent's ~9,800, while five
  hit-tested points across the canvas all returned CatOS elements — every one of
  those pixels was behind an opaque wallpaper. After: 0fps and 0 draw calls
  under the blog, ~9,200 draw calls/sec once back in the tent, one WebGL context
  created for the whole journey, and 10ms from `history.back()` to the first
  frame drawn again.

**Key decisions**:

- **`"never"`, not `"demand"`.** The scene is genuinely continuously animated
  when visible — nine `useFrame` callbacks across the camera, lighting, campfire,
  rain and cat — so `"demand"` would need `invalidate()` every frame anyway and
  buys nothing over `"always"`.
- **Mounted and drawing are now separate ideas.** The latch that keeps the scene
  mounted across a covering route was deliberate and stays; the bug was that
  `showTent` never consulted `covering`, so there was no way to express
  "resident but idle".
- **Route-driven, not visibility-driven.** `isCoveringRoute` already encodes
  which overlays are opaque, so the pause reuses it rather than introducing a
  second notion of what covers the tent. `/music` is not covering and keeps
  drawing, which is correct — the tent shows through it.
- **The clock reset is a non-issue here.** `setFrameloop` zeroes
  `clock.elapsedTime` and restarts it, so resuming hands `useFrame` a jumped
  delta. Nothing in the scene reads absolute clock time (`grep` for
  `elapsedTime` finds no hits outside R3F itself), and a one-frame delta jump on
  return was accepted rather than smoothed.

**Deferred**:

- A cold load to `/blog` was checked and does _not_ render: no WebGL context, no
  frames, no draw calls. It does still pull 4.1MB of GLB models plus the 752KB
  Draco decoder on idle for a page that shows none of them, with no main-thread
  cost (Draco decodes in a worker, `totalBlockedMs: 0`). Logged under
  "Campsite — what the blog still pays for" rather than fixed here.

## MouseMail, and the text inputs it is built from

**Date**: 2026-09-10

**What was done**:

- **The contact footer invites a reply.** Beside the links: "Feedback? Spotted a
  bug? Just want to tell me this put a smile on your face? Let me know here."
  Both `here` and the email address open MouseMail. The invitation is not a
  fourth entry in `cv.links` — that array is the one source shared with the CV's
  header row and the `schema.org/Person` in the page head, and a non-link entry
  would corrupt all three. `contactEmail.ts` reads the address off it instead, so
  the footer, MouseMail and `personOf` cannot disagree.
- **MouseMail is a CatOS window, not a dialog.** `WINDOW_MAIL`, an id that is not
  a path, beside `WINDOW_BROWSER`. It renders in the same stack as CatNav with an
  envelope launcher on the desktop rail, and `openWindows` now carries a window
  that shows no page.
- **`TextField` and `TextArea` in the design system**, on a new `Field` primitive
  shim so Base UI supplies the label association and the `aria-describedby` /
  `aria-invalid` wiring. Grouped under `components/form/` with one shared CSS
  module, mirroring how `desktop/` groups its chrome.
- **An `envelope` in the drawn glyph set**, because `DesktopIcon` draws only from
  that closed set.
- **The Modal unmount report closed as not reproducible** — its own entry above.

**Key decisions**:

- **A window rather than a dialog, because the site is boxy.** A rounded card
  floating over a faux desktop fights the aesthetic. As a window it stacks with
  CatNav, leaves the desktop clickable and closes from the red light. The cost is
  that Escape and focus-return become the desktop's job rather than Base UI's,
  which is correct for a window and something the desktop already does.
- **MouseMail has no URL, deliberately.** `blogUrls` prerenders every route, and
  a prerendered form is a form that cannot send. Session state, like the tab
  strip.
- **The trigger is a `mailto:` anchor that JS takes the click off**, not a
  button. The href is what makes the prerendered pages work with no script, and
  it keeps right-click-copy-address; a modified click is left to the browser.
  `Link render={<button/>}` was the alternative and is not viable —
  `Link.module.css` sets no background or padding reset, so it draws native
  button chrome in brand colours, and an app cannot restyle it.
- **`label` is a required string on both inputs**, so an unlabelled field is not
  expressible; `error` is a caller-supplied string, so the DS owns the ARIA an
  error implies but holds no validation rules.
- **`md`, not `sm`, for the window.** `sm` caps at 420x320, which the message
  field, the address field and its hint do not fit inside without the body
  scrolling before anything is typed.
- **The footer wraps rather than answering a breakpoint.** It sits inside a
  resizable CatOS window, so how much room it has says nothing about the width of
  the screen.

**Deferred**:

- The endpoint. Every send currently fails to the `mailto:`, which is the
  designed failure path rather than a stub — the client is the real one.
- No CatOS menu-bar entry for MouseMail; the desktop icon and the footer are the
  only ways in.
- The homepage's "let me know" still jumps to the footer rather than opening
  MouseMail, so reaching it from the landing page is two hops.
- No `danger` tone on `Text`, which is what would let the form's label, hint and
  error all compose through it instead of restating `--text-*` in CSS.
- Border and focus-ring contrast, which no token currently satisfies — left in
  TODO.md as a token decision rather than patched behind a local hex.

---

## The contact banner shimmers when you reach it

**Date**: 2026-09-10

**What was done**:

- **The greeting and the banner share one rainbow.**
  `blog/rainbow.module.css` holds the six themed stops, the two spark images,
  and the travelling window they ride in — everything the effect is except the
  clip. The masthead composes `palette sparks play` and clips its bar to the
  greeting's glyphs; the contact banner composes `palette sheen sparks` and lays
  the same bar over the whole panel. One `@keyframes`, one set of stops, one
  band geometry, so tuning either one cannot drift them apart. Verified against
  the built CSS that no masthead declaration changed value in the move.
- **`.play` is why the classes are inert.** Every animation is declared `paused`
  and started by a separate class. Without that the effect could only ever fire
  on load, which is right for a greeting and wrong for a banner nobody has
  scrolled to yet.
- **The banner shimmers on every arrival, not just the first.** `useArrivals`
  counts the times its element has been held in view for 500ms uninterrupted
  having been away since the last, and `useAnchorFollows` adds the other way in:
  a click on any link to the banner's own hash, delegated from the document
  because `hashchange` never reports the same hash twice. The wait is what
  separates arriving from passing through — `Window.Body` scrolls smoothly, so
  the target is in view for most of the journey to it — and it is also why a
  followed link cannot count twice, since the click and the scroll answering it
  restart one timer. A `rootMargin` of `-10%` at the bottom stops a banner whose
  top edge has only just appeared from counting as arrived.
- **The shimmer is an element, not more pseudo-elements on the banner.** A CSS
  animation starts over only when its element does, so `ContactFooter` mounts one
  overlay per arrival, keyed by the count. Nothing imperative, and the greeting's
  own `.sweep` was already a real element for the same reason.

**Key decisions**:

- **A sheen over the panel, not a text sweep on the heading.** The greeting's
  bar is clipped to glyphs, which can only light up text; a banner is a
  portrait, a heading and a link list. So the footer's bar travels over the
  whole surface instead, ending transparent at both ends so it passes rather
  than arrives.
- **Over the content, not under it.** Under it the bar would vanish behind the
  portrait and reappear the other side. Over it at `0.3` opacity the wash moves
  ink and its background by roughly the same amount, so text stays comfortably
  readable while the bar is on it — and the bar crosses the photo, which is what
  a glare does.
- **`:target` is gone.** It marked the banner with an accent top border and a
  background flash, and because the hash stays in the URL the orange border
  stayed with it — a permanent mark left by having once followed a link. The
  shimmer says the same thing and then stops saying it.
- **Reduced motion and forced colours drop the whole thing.** Unlike
  "brighter.", which is colour rather than motion and stays, none of the
  banner's shimmer is load-bearing, so both branches take all of it.

**Deferred**:

- The band is a fixed fraction of whatever block it crosses, so on a banner far
  wider than the greeting it reads as a broad wash rather than a narrow bar.
  Narrowing it per-site means parameterising the gradient's stops, which is not
  worth the machinery for two callers.

---

## A closing Modal does unmount, and two instruments that say otherwise

**Date**: 2026-09-10

**What was done**: Probed the reported stuck `[role=dialog]` before building a
contact modal on top of `Modal`. It does not reproduce against
`@base-ui/react` 1.6 on either variant, on any exit route: Escape, the close
button, CatOS's "Touch grass" control, a route-driven `open` flip, five
consecutive open/close cycles, or a close issued inside the 150ms opening
transition. Each leaves nothing behind.

The reported node carried `data-closed` and `data-ending-style` — Base UI
waiting on an exit transition that never reports finishing. `centered` and
`bare` were never strong suspects: both transition `transform` alongside
`opacity`, so the transform change fires a `transitionend` even when opacity is
already settled. `takeover` animates opacity alone, making it the plausible
one, but the `pointer-events` guard in `Modal.module.css` gives that wait
somewhere to land.

**Key decisions**:

- **Headless Chromium is the only instrument that can see this class of bug.**
  Two cheaper ones give a confident wrong answer. jsdom stubs CSS modules, so
  no transition exists for Base UI to wait on and the popup always unmounts —
  `Modal.test.tsx` asserts exactly that and passes regardless of the truth. The
  browser pane is worse than blind: it reports `document.hidden`,
  `requestAnimationFrame` never fires, and the popup then sticks in
  `data-starting-style` at opacity 0 with Escape registering no close at all.
  That signature reads as the bug and is not it — stuck _opening_, not closing.
  `tabs_select` does not clear it; the pane stays hidden.
- **`/blog` drives CatOS without WebGL.** It is a covering route, so a cold
  load there skips the 3D scene chunk entirely — the takeover can be exercised
  headlessly without the tent rendering.
- **No fix committed.** There is nothing to fix in the tree as it stands, and a
  speculative change to transition handling would be a change with no failing
  case to justify it.

**Deferred**: no regression test. Pinning this behaviour needs a real browser in
CI, which the design system's `vitest` + jsdom setup cannot provide; the
campsite's Playwright is the closest existing tool but lives in the wrong
package. Worth revisiting if the design system grows other transition-dependent
behaviour that wants covering, rather than standing up a browser runner for one
assertion.

---

## The invitation to get in touch has somewhere to go

**Date**: 2026-09-10

**What was done**:

- **The homepage's offer is shorter and pressable.** "let me know via the
  medium of your liking*" is now "let me know*", with "let me know" an anchor
  to the contact banner. The footnote marker and its note are unchanged.
- **Every page CatNav renders ends in a contact banner.** One row — a
  bevel-framed portrait at the mascot's 128px, then "Let's talk" at the
  greeting's own `title-1` over a stacked list of links, each with its glyph —
  so the CV's own header row,
  the `schema.org/Person` in the page head and this strip cannot disagree about
  how to reach me. Appended in `BlogPageView`, which already switches on the
  page kind, rather than by each page.
- **An icon set, at last: Phosphor.** The design system had seventeen
  hand-drawn stroked paths and no library, so a GitHub glyph had to be invented
  — and a hand-drawn git-branch standing in for GitHub read as homemade.
  Mantine's icons guide names Phosphor as its own recommendation, and
  `@phosphor-icons/react` ships the brand marks: `Envelope`, `LinkedinLogo`,
  `GithubLogo`, at `weight="bold"` to hold up against the display face. Added
  to the design system and re-exported from `@jordanscamp/ds/icons`, its own
  entry point so nine thousand names stay out of the barrel. Tree-shaking
  holds: the main chunk grew about 16KB for three glyphs.
- **`cv.links` carries the address and the LinkedIn profile.** The email's
  label is the address itself, not the word "Email". `personOf` sorts them
  without change: the `mailto:` becomes the `schema.org` `email` and the
  profile joins `sameAs`, and both reach `/cv.pdf`, where a link is useless but
  a printed address is not.
- **`Window.Body` publishes its page inset.** `--window-page-inset-block` and
  `--window-page-inset-inline` name the padding the body applies, so a child
  that has to reach the frame's edges can cancel it without restating the
  value. `index.html`'s `#reader` publishes the same two names, so the
  prerendered document behaves identically.
- **`Window.Body` takes a `flush` page.** The frame keeps a transparent
  16px cell above the grow box so the scrollbar ends one cell early; a page
  whose last element is its own full-bleed foot needs that cell filled, not
  reserved, or the banner stops short of the frame. `flush` drops it, and the
  scrollbar runs to the corner — where it also ends in a window with a status
  bar. Only CatNav passes it.
- **Arriving is gentle and marked.** `Window.Body` scrolls smoothly for anyone
  who has not asked for less motion, and `.contact:target` keeps an accent top
  border and, again only without a motion preference, flashes the banner once
  before settling.
- **Every hand-written id is namespaced per render target.** `useDocumentId`
  prefixes the prerendered half's ids with `reader-`.
- **`offsiteLinkProps` is shared.** The `mailto:` gets no `target`/`rel`;
  everything else opens in a new tab. `CvPage` had this inline and now calls it.
- **The banner is hidden on paper, and `build:pdf` proves it.** The CV's header
  already prints its links, so a second copy would waste an inch of an A4. The
  render script asserts `CONTACT_HEADING` — exported from the component through
  the SSR entry the script already imports from — is absent from the PDF text.
- **Two new structural tests.** `semantics.test.ts` asserts every
  `a[href^="#"]` in the prerendered HTML resolves to an `id` on the same page,
  and that each such href is `reader-`-prefixed. Both were verified by breaking
  the thing they assert and watching them fail.

**Key decisions**:

- **The anchor was dead before the id fix, and would have shipped that way.**
  Booting the app does not remove the prerendered `#reader` — printing renders
  it, so `index.html` only hides it — which leaves both copies of a page in the
  document and two elements answering to `contact`. The browser resolves a bare
  `#contact` to the first, the hidden one, so the link scrolled nowhere. It
  reproduced only against a built `dist`, never against the dev server, which
  has no reader block. The pre-existing footnote marker had the same dead
  anchor and is fixed by the same change.
- **The prerendered half takes the prefix, not the live half.** A URL already
  shared as `…/blog/index.html#contact` still lands on the app's banner.
- **A full-bleed banner rather than a measured column.** The first attempt
  capped the footer at the 640px measure a post and the CV read at, which meant
  matching a width that differs per page: on the homepage the reading column is
  whatever the feed beside it leaves, so the footer's rule sat 116px shorter
  than the section rule above it and read as a bug, and under the CV's centred
  column it sat flush left. A banner in the feed panel's sunken green sidesteps
  the question — it belongs to the frame, not to the article, so no page's
  measure has to be answered.
- **The banner's content sits at the frame's left inset on every page,** rather
  than tracking the centred column a post and the CV use. It reads as the
  frame's floor, and it needs no per-page rule.
- **`:target` rather than a class and a timer.** No script, and a deep link
  into a prerendered page marks itself. A repeat click still re-scrolls — a
  same-fragment navigation runs the scroll again — but does not re-flash, since
  the element is already the target. The accent border is what stays.

**Deferred**:

- **The seventeen hand-drawn glyphs are still in use** across CatOS (`house`,
  `cat`, `grass`, `cassette`, `door-arrow`, `trash`, the chevrons). Both sets
  are current. Moving the generic ones onto Phosphor is a visual change to the
  whole desktop and wants its own review.
- **`LandingReader` hand-lists GitHub** in its "Read" section and does not read
  `cv.links`, so the no-JavaScript landing page will not pick up a new profile.
- **React's `useId` ids are still duplicated across the two renders.**
  `FeedPanel`'s `aria-labelledby` is the one in play; both copies carry the same
  heading text, so there is no user-visible effect, but it is the same latent
  defect `useDocumentId` fixes for hand-written ids.

---

## The blog's greeting arrives on a rainbow

**Date**: 2026-09-10

**What was done**:

- **The homepage masthead title animates in.** It rises 6px into place over
  0.45s, then a band of rainbow glides left-to-right across it once and leaves
  "brighter." coloured behind it. Specks of four-pointed sparkle ride the band.
- **The greeting is rendered twice, stacked.** The `h1` is the finished state
  and never animates: ink, with "brighter." already rainbow. Over it sits
  `.sweep` — the same words, same type, `inset: 0`, `aria-hidden`, not a
  heading — whose gradient runs transparent → rainbow → ink and travels. Ahead
  of the bar the copy is opaque ink and the heading beneath is not seen; behind
  it the copy is transparent and the heading shows through, rainbow word and
  all.
- **The rainbow is one sweep across the block, not one per line.** The gradient
  is painted on `.sweep` and clipped to the glyphs inside it with
  `background-clip: text`. The painting area is the whole block, so a title
  that wraps onto two or three lines gets a single slanted bar crossing all of
  them at the same offset, rather than the bar restarting per line.
- **The sparkles are masked by the same travelling window.** `::after` on the
  wrapper carries seven star images spread across the block, masked by a
  gradient with the identical `300%` size and `100% → 0` position animation, so
  a speck can only light up while the bar is actually over it.
- **The intro's thesis got its own weight, and the invitation its own
  paragraph.** "This website is trying to do both." is `<strong>` and now ends
  the opening paragraph; the offer to get in touch, and the footnote marker
  that hangs off it, start a new one.

**Key decisions**:

- **The reveal is the bar, not a second animation.** Earlier attempts gave
  "brighter." its own animation — a timed fade, then a one-way wipe in the
  word's own coordinate space — and both had to guess where in the block the
  word sat. That moves with every rewrap, so the reveal ran late on a wide
  window and early on a narrow one, and the timed version let the word fall
  back to ink between the bar leaving and the fade starting. Stacking two
  copies makes the ink/transparent boundary of the sweep's own gradient the
  thing that uncovers the word: correct at every width, and nothing to retime.
- **The real heading is the one underneath.** It is in flow, so it sets the
  height the overlay is `inset: 0` against; it is the only `h1`, so the outline
  and the accessible name are unchanged; and it is what selection and find-in
  page reach, the copy being `user-select: none` and `pointer-events: none`.
- **The words are written once.** `GREETING_LEAD` / `GREETING_TAIL` in
  `HomePage.tsx`, because two copies that disagree stop lining up.
- **The stops are themed and contrast-bounded.** Each is fully saturated, then
  taken only as dark (light mode) or as light (dark mode) as it must be to
  clear 3:1 against its own surface — the ratio a 34px heading is held to.
  Spending lightness rather than saturation is what keeps them vivid. Yellow is
  the stop that pays for it, since a yellow that reads on paper is gold.
- **Saturated sparkles with a white core.** A pale cream speck is what a
  sparkle wants to be and is invisible on ivory at twelve pixels wide. The
  outer star is amber or violet so it reads on the page; the white core is what
  reads when it lands on a glyph.
- **Reduced motion and forced colours both just drop the copy.** With the
  overlay gone what is left is the finished heading, which is the right answer
  for a reader who does not want motion. Forced colours additionally takes the
  word's rainbow, which it must: that mode strips the background the fill is
  showing through while leaving `-webkit-text-fill-color` transparent.

**Deferred**:

- The sweep runs once, on mount. Replaying it on hover would need the animation
  restarted, which CSS alone does not do cleanly.
- The stacked copies paint the same glyphs twice while the overlay is opaque,
  so the ink text carries a little extra edge weight for the second or so
  before the bar passes. Not visible at this size; worth knowing if the
  treatment is ever reused at body sizes.
- The sparkle images are fixed amber and violet in both themes. On paper they
  sit around 2:1, which is thin for a decoration; theming them would mean four
  data URIs rather than two.
- Roughly the first and last fifth of the 1.8s is the bar travelling off-screen.
  Harmless, since the title just sits still, but the timing could be tightened
  by narrowing the gradient's dead zones.

---

## Narrow viewports keep only the gear in the scene controls

**Date**: 2026-09-09

**What was done**: The tab bar is centred and the scene controls are pinned
right, so on a phone the two ran into each other — measured at 375px, the pill
ended at x=246 and the three-button cluster started at x=239, a 7px collision.
Below 640px the two popover duplicates (visual effects, ambience) now hide and
the gear stands alone; the same measurement gives 81px of clearance.

- **The duplicates were the ones to drop.** They exist only because they are
  what people reach for mid-visit; the popover behind the gear still carries
  ambience, sound effects and visual effects, so nothing becomes unreachable.
- **CSS, not `matchMedia`.** `display: none` under a media query takes the
  buttons out of the accessibility tree too, and avoids a first-paint flash of
  the wrong cluster. The rule is declared after `.button` so it wins the
  cascade — both are single-class specificity.
- **`ControlButton` grew an optional `className`.** The alternative, a
  `hideOnNarrow` boolean, would have put a layout concern in the component's
  API for one caller pair.
- **640px picked to match the app's existing breakpoint** in
  `PhotoBroomPage.module.css` — the repo has no breakpoint tokens. At 641px the
  three-button cluster returns with 126px of clearance, so nothing snaps back
  into a collision at the boundary.

**Deferred**: no test. jsdom does not evaluate CSS-module media queries, so the
only assertion available is that the buttons carry a hashed class name — a test
of the implementation, not the behaviour. The existing SceneControls suite still
covers both buttons and every popover row.

---

## The intro says what I'm for, and the way out is a control you can press

**Date**: 2026-09-09

**What was done**:

- **The homepage intro is rewritten.** It led with "I build software for a
  living and make odd little things for the fun of it" and an explanation of the
  computer-inside-a-campsite joke. It now opens on what I'm for — making
  people's lives easier, and solving complex problems with easy-to-follow
  systems — and invites contact. The writing paragraph loses the specific
  examples and names the range instead: music, physics, Flash game mechanics.
- **The invitation carries a footnote.** An asterisk after "the medium of your
  liking" links to a small, muted aside below the prose offering the campsite as
  the other option. `<sup>` is hand-positioned rather than left on
  `vertical-align: super`, which grows the line box and would loosen the one
  line holding the marker against the rest of the paragraph.
- **The aside offers a control, not an instruction.** `EscapeHatch` draws the
  way out as whichever control the reader actually has — a keycap where there is
  a keyboard, the menu bar's own `→ Touch grass` button where there is not —
  and both are the same link to the tent, so the aside is pressable rather than
  a note about a key. The keycap is a `.key` chip: mono, sunken, thick bottom
  border, `line-height: 1` so it does not stretch the line it sits in.
- **The bin window lost its status bar.** "Items in the Bin are kept for 60
  days" was a second joke stacked on the one already in the body, which is the
  funnier of the two and the one that reads as the bin's own voice.

**Key decisions**:

- **The swap turns on `pointer`, not on a width.** A width query gets this
  wrong in the direction that matters: CatNav is resizable, so a narrow window
  on a laptop still has an Esc key and would have been told to tap a button.
  `(pointer: coarse)` asks whether there is a keyboard, which is the actual
  question.
- **CSS rather than `isMobile`.** `isMobile` is a module-load constant, and
  every blog URL is prerendered — `typeof window` is `undefined` there, so a JS
  branch would bake the keyboard copy into the static HTML and flip it on
  hydration for phone visitors. Shipping both branches and letting the device
  choose has no mismatch to reconcile.
- **The verb moves with the control.** "Hit Esc a few times" is true of layered
  Escape, which closes the front window before it leaves; a tap on Touch grass
  does it once. The swapped span carries its own verb so neither reading lies,
  and the rest of the sentence stays single-sourced.
- **A link, not a button.** It is a real navigation to `/` with a URL, and its
  accessible name stays the visible text so it satisfies label-in-name; the
  menu bar's own `title` explains the destination.
- **The footnote marker is named.** A link whose entire text is `*` fills a
  screen reader's link list with punctuation, so it carries
  `aria-label="Footnote"` and the aside's matching `*` is `aria-hidden` — the
  same treatment `MenuBar` gives its shortcut hints. No back-link from the
  aside: with one footnote two lines under its marker, it would be clutter.

**Deferred**: the `.key` chip lives in the blog's CSS module. If a second use
turns up it belongs in `@jordanscamp/ds`, with `MenuBar.Item`'s shortcut hint
rendering it too, so there is one keycap look rather than two. The aside's link
also skips the `playSoftClick()` the menu bar's button plays, on the grounds
that it is prose rather than chrome.

---

## A window's scrollbar, drawn in the frame's own hard edges

**Date**: 2026-09-09

**What was done**: A `Window`'s page drew whatever the OS draws — a rounded grey
overlay bar inside a 2px-bordered frame that squares off every radius its
children bring. `scrollbars.module.css` gained a second opt-in class beside
`hidden`, and `Window.Body` composes it.

- **`classic` is the new class**: a 2px-dithered sunken track, a bevelled thumb
  and a clickable arrow end cap at each end, all in `--brand-subtle` with
  `--shadow-bevel-out` — the material the title bar, tab strip, toolbar and
  status bar already share. Opt-in per scroller, like `hidden`: `Window.Body`
  takes it, and the modal, the plain-text surface and PhotoBroom's horizontal
  rail are left for a deliberate decision.
- **The arrows are gradients, not glyphs or SVG.** `content` does not render
  inside a scrollbar pseudo-element, and a data-URI SVG cannot read a custom
  property — so each arrow is a 90° `conic-gradient` wedge in `--brand-text`,
  which re-themes with the rest.
- **The grow box became the foot of the bar, but only beside one.** It is 16px
  at the frame's bottom-right and so was the bar's bottom end cap, which put
  the sizing hatch across the arrow. A transparent `border-bottom` shortens the
  bar by one cell — a scrollbar is laid out across the padding box, so a border
  is what moves its end — and the box becomes a bevelled cube in the buttons'
  material, so the column reads ▲ / thumb / track / ▼ / grip. Same fix as
  publicobject.com's Swing `ScrollPaneLayout`, which reserves `CORNER_HEIGHT`
  at the foot of the vertical bar for the same reason.
- **The plain-text window scrolls as one document.** A `textarea` is its own
  scroll container, so the file drew the platform's bar inside the frame while
  the window's own bar sat idle. `field-sizing: content` sizes the control to
  its text instead — Baseline as of June 2026 — with `min-height: 100%` keeping
  a short file filling the window, so growing the file is what brings the
  window's bar and the grip cube in. `overflow-y` and the composed `classic`
  class stay for a browser that cannot size a field to its content, where the
  textarea keeps its own bar in the brand's palette rather than the OS grey.
- **Without a bar it stays bare hatching**, which is what it always was. A cube
  beside a page that is not scrolling is a cell with nothing above it — the
  image viewer showed this plainly. Both the reserved cell and the cube hang
  off `.body[data-scrolls]:has(+ .growBox)`: all three conditions have to hold
  — a bar to shorten, a corner adjacent to it, and a frame that resizes — or
  the corner is a gap for nothing.

**Key decisions**:

- **Two mechanisms, one gated behind the other.** Blink discards every
  `::-webkit-scrollbar` rule if any standard `scrollbar-*` property is set on
  the element, so the two are mutually exclusive rather than additive. The
  Firefox colours sit inside `@supports not selector(::-webkit-scrollbar)`,
  which tests for the pseudo-element rather than naming an engine. Getting this
  wrong is silent: the bar renders as the browser's own overlay.
- **Buttons are opted into, not carved out.** WebKit lays out four button slots
  per axis and starts all four at `display: none`, so a slot exists only once
  named. Naming the two outer ones (`:vertical:start:decrement`,
  `:vertical:end:increment`) leaves the inner pair off with no rule to switch it
  back off. Confirmed in the running app by colouring all four slots.
- **The page answers for its own overflow.** Whether a bar is showing is not a
  question CSS can ask, so `Window.Body` measures it and writes `data-scrolls`
  on itself — a sibling selector then reaches it, rather than threading a prop
  or the frame context through. It measures against the live box, so the answer
  stays true of the render it describes even though the reserved corner is part
  of that box: both states are fixed points, and each reports the bar Chrome is
  actually drawing.

**Deferred**:

- Firefox draws a flat bar in the same palette — it has only `scrollbar-color`,
  so no bevel, no dither, no end caps. The `Scrolling` story says to check both.
- The end caps' click-to-scroll is Blink's own behaviour and was not exercised:
  the preview pane would not accept clicks in this session.
- Re-measuring took a rendering page to confirm: a backgrounded one runs no
  animation frames, so `ResizeObserver` never delivers there and the attribute
  looks stuck. Confirmed once the pane was foregrounded — the answer flips as a
  frame settles, and as the text window's file grows past its page.
- The modal and PhotoBroom's horizontal rail still draw the platform bar.

---

## The way back to the campsite, from inside the blog

**Date**: 2026-09-09

**What was done**:

- **The exit names a place, not a mechanic.** The cat menu's "Shut down" became
  "Touch grass". Both label a departure, but grass is somewhere to arrive, and
  the joke lands literally — there is grass and a picnic area outside the tent.
- **The way out is drawn on the menu bar.** `MenuBar.Action` is a new subpart —
  a bar entry that acts instead of dropping a menu, wearing the trigger's bare
  styling — carrying a new `door-arrow` glyph and the same label, in the bar's
  right slot beside the clock. The slot became a flex row to hold both. A menu
  item is only found by someone who already suspects it is there, and the glyph
  is the half that reaches a stranger: a shape showing a way out of somewhere
  says there is an outside, which the label cannot without spoiling it.
- **A "Touch Grass" desktop icon**, with a new `grass` glyph, high in the rail.
  It is the joke and the reward for moving a window, deliberately not the
  reliable door: CatNav opens at `xl` and centres, so it covers half a rail icon
  at 1280px and, under 768px where a window locks to maximised, all of them. A
  cold deep link always arrives with a window already open, so that is the
  normal case. The `app` kind now carries its own `glyph`, since what an app
  launches is not a fact about apps, and a rail item pointed at the tent takes
  the shut-down path rather than the window-opening one.
- **The campsite project links to the tent.** It is one of the projects, and its
  action opened `https://jordanscamp.site/` in a new tab — a full reload of the
  site the reader is standing in. Recognised by comparing the URL to
  `SITE_ORIGIN` rather than by a flag on the project, so the two cannot
  disagree. `SITE_ORIGIN` is now declared once in `blogPages.ts`, with
  `head.ts` and CatNav's address bar reading it.
- **The landing story plays on the way out.** Arriving anywhere under `/blog` or
  `/notes` used to mark the welcome completed and persist that, so the story at
  `/` was spent without ever being shown and the sound choice was never offered
  — while `soundEnabled` defaults to on. `deepLinkSkipsIntro` now spends the
  intro only for an arrival the tent shows through (`/music`), where the
  backdrop would otherwise be blank. A covering arrival leaves it owed, so
  leaving CatOS by any route — the bar, the menu, the desktop icon, Escape, the
  project link — lands on `/` and plays the story, revealing the tent behind it.
  `isCoveringRoute` moved from `SceneRoot` to `routing/navigation` alongside it,
  since both are route policy rather than layout, and both are now asserted.
- **A launcher's glyph fills its frame.** `Icon` gained an `xl` size
  (`--icon-xl`, 48px) and `DesktopIcon` uses it. A glyph sat at 24px in a 72px
  box while the other two things that can fill that frame — an image, and a
  `Tile`'s letter — both filled it, so a glyph launcher read as a smaller
  object than its neighbours. A new enumerated size rather than a local
  override, because the DS takes no `className`.
- **The grass glyph is a tuft, not a sprig.** Seven blades — five tall, two
  short outer stubs — converging at a wide base and fanning out, from a
  reference Jordan supplied. Stroked, so the blades cannot taper the way a
  filled outline's do; this is as close as the set's one-path-per-glyph shape
  reaches. It only ever draws at `xl`, since an app is never a window and so
  never a tab.
- **A closing Modal no longer swallows clicks.** Found while checking the
  reveal in a browser: the takeover fades out at `--layer-modal` over a welcome
  screen at `z-index: 100`, so the story's buttons were not clickable. Both the
  popup and the backdrop drop their hit area under `[data-ending-style]`. The
  popup needs its descendants named too — `pointer-events` inherits, but
  `Window`'s frame sets `auto` to be clickable through its layer, and takes hits
  back unless outranked.

**Key decisions**:

- **The door is chrome, not scenery.** A still of the tent behind the CatOS
  window was the strongest existence signal on offer and was rejected as too
  visually busy. So the burden falls on the bar, where it cannot be covered.
- **Two capitalisations of one phrase, on purpose.** "Touch grass" in the bar and
  menu, where entries are sentence case; "Touch Grass" on the desktop, where
  they are app and file names. The tests name both exactly rather than matching
  a case-sensitive regex, so the difference is stated rather than incidental.
- **The reveal costs the laptop's pull-away shot.** Leaving now cuts to the
  story instead of flying the camera back from the laptop. Traded knowingly:
  suspense for a visitor who has never seen the tent beats a transition they
  have no context for.
- **`/blog` stays the front door.** Every canonical URL, the sitemap and the
  feed point there, and the reader-first alternative — CatOS as something you
  enter rather than arrive inside — was left alone: the story at `/` is what
  earns its place as the root.

**Deferred**:

- A closing Modal never unmounts; the guard makes the leftover node harmless
  rather than absent. Its own TODO entry.
- The prerendered reader still has no way up, which is hygiene for crawlers and
  no-JS readers rather than discoverability, and has to reckon with the CV PDF.
  Its own TODO entry.
- Copy throughout is Jordan's to change.

---

## Two type faces, split by job — and a title that scales with its column

**Date**: 2026-09-09

**What was done**:

- **`--text-title-1-size` is a `clamp()` on `cqi`.** One fixed 32px served the
  phone and nothing else: the same size against a 68ch column on a wide window
  read undersized. The floor is the old 32px, so mobile is untouched; the ceiling
  is 2.75rem. Measured in the running app: 32px at a 371px container, 35.2px at
  716px, 42.1px at 1148px.
- **`--text-title-1-step` added for fixed boxes.** `Tile`'s `lg` size drew its
  letter from the heading token, and a letter that grew with the window would
  outgrow the 72px square `DesktopIcon` puts it in. The step is the clamp's floor,
  so the tile is unchanged.
- **Homepage masthead copy.** "Hello, you found the laptop." became "Hello, let's
  see if we can make your day brighter."

**Key decisions**:

- **`cqi`, not `vi`.** The blog renders inside `Window.Body`, which is already a
  named `window-page` container — a window can be dragged narrow on a wide screen,
  and it is the window the title has to answer to. With no query container in the
  ancestry the unit falls back to the viewport, which is the right answer for a
  page rendered directly, so no fallback declaration is needed.
- **Fluid in the token, not in `blog.module.css`.** Page titles on the CV, a post,
  the archive and PhotoBroom all use `title-1`; a per-page override would have
  fixed one heading and left four.

- **`--font-text` split off `--font-sans`.** Paragraph text read loose, which was
  Nunito's own fit rather than a spacing bug: rounded terminals sit wide and give
  every letter a similar oval silhouette. Nunito Sans squares those terminals and
  fits tighter. `<Text>`'s three body variants and `.blog-prose p` take the new
  token; titles, labels, buttons, tags, badges and tiles keep Nunito. Body md went
  16px/1.6 → 17px/1.62 with it.
- **`Link` inherits its family instead of pinning `--font-sans`.** A link inside a
  paragraph is part of that sentence, and a pinned family switched the face
  mid-line the moment two faces existed. Chrome links sit inside something already
  on `--font-sans`, so they resolve unchanged — verified across the homepage's
  fourteen links.
- **The masthead eyebrow is gone.** "Jordan's Camp" sat above the title in a window
  whose own title bar and tab already say it twice.

**Key decisions**:

- **A variable text face, not static cuts.** Reading text needs 400 for paragraphs,
  600 for an inline link and 700 for `<strong>`. One 31KB axis file beats three
  ~16KB cuts, and `unicode-range` in the package keeps the unused subsets off the
  wire.
- **Nunito Sans, not a serif.** Source Serif 4 was the bigger readability jump and
  was specimened, but a serif inside a pixel-art CatOS window changes what the site
  is rather than how it reads. Keeping Nunito on the headings means the page still
  reads as the same brand with only the paragraphs changed.
- **`--font-text` on the variant, not on a wrapper.** `.body-lg`/`.body`/`.body-sm`
  each set it directly, so a body `<Text>` inside a `Modal` — which pins
  `--font-sans` on its root — still resolves to the reading face.

**Deferred**: a real italic for the text face, and moving Nunito itself to a
variable axis. Both in TODO; the weight audit behind the second is recorded there,
because splitting the faces freed no Nunito weight.

**Side effects worth knowing**: `Button`'s `md` label follows
`--text-body-md-size`, so button text went 16px → 17px with the body. Feed item
titles are `<Text variant="body" as="h3">`, so they now render in the reading face
beside their standfirsts rather than in Nunito.

---

## Stacked PRs are GitHub-native now, not Graphite

**Date**: 2026-09-09

**What was done**:

- **`CLAUDE.md` names the stack tool.** The Conventions list now records
  GitHub-native stacked PRs via `gh stack`, alongside the install line. Nothing
  in the repo had said which tool the stacks were built with — the only mention
  lived in a CI comment, which is not where a contributor looks for it.
- **`terraform.yml`'s trigger comment renamed the tool.** The comment explains
  why the `pull_request` trigger has no `branches` filter, and that explanation
  rests on stacked PRs being based on their parent branch rather than main —
  which is equally true of `gh stack`, so only the tool's name changed.
- **Cleared the local Graphite state from `.git/`.** `.graphite_repo_config`,
  `.graphite_cache_persist` and `.graphite_pr_info` are per-clone and ignored by
  git, so they are invisible in a diff — but they are the tell a tool-detecting
  agent checks first, and would have kept pointing at `gt` whatever the tracked
  files said.

**Key decisions**:

- **Put the convention in `CLAUDE.md`, not the README.** The README is project
  context — architecture, stack, commands. Which PR tool to reach for is
  agent/contributor workflow, which is what `CLAUDE.md` already holds.
- **Verified the Graphite cache before deleting it rather than trusting the
  file's absence.** It held no surviving multi-level stack — every branch was
  the trunk, parented directly on `main`, or already `BAD_PARENT_NAME` — and no
  PR was open, so nothing reconstructable was lost.
- **Trimmed the CI comment's history narration while renaming the tool.** It
  recounted which PR numbers had skipped the workflow and how many there were.
  Both load-bearing facts survive — a `branches: [main]` filter only matches the
  bottom of a stack, and the `apply` job's gates are what make an unfiltered
  trigger safe.

---

## The blog's markup says what it means, and the header got a cat

**Date**: 2026-09-09

**What was done**: Two things that turned out to share a diff. The homepage
masthead gained a pixel-art tuxedo cat beside the title, and every blog page's
markup moved from anonymous `div`s onto real sectioning elements, with the
heading outline fixed and both layers of enforcement wired up behind it.

### The cat is a self-hosted GIF with a credit, not a hotlink

Jordan picked a GIF from Giphy — pixel art by @victorbasso, originally Instagram
`vitu.pixel` — which happens to look a great deal like Smittens. No licence is
stated anywhere on it, so the two honest options were hotlinking Giphy's own CDN
(the channel the artist chose, but a third-party request on every page load, and
against the precedent set by self-hosting the Draco decoder) or self-hosting with
a visible credit. Jordan chose self-hosting, and the credit under the frame is
load-bearing rather than decorative: the picture is art resembling the cat, not a
photograph of him.

An interim attempt drew the cat from scratch as an animated SVG sprite to sidestep
the licence question entirely. Jordan preferred the original — "they nailed the
tail flick" — so it was dropped rather than kept as dead code.

The source art is 32x32 upscaled 6x to 192px, so the frame renders at 128px: an
exact 4x, which `image-rendering: pixelated` keeps hard-edged. That also forced
`box-sizing: content-box` on the image, because under the global border-box the
2px frame ate into the 128 and left a 124px picture at a fractional scale. The
figure is held to the frame's own width so the credit wraps beneath the picture
instead of setting the figure wider than the thing it captions.

The GIF carries an opaque cream background of its own, which is why it is framed
as a picture rather than floated on the page — unframed it reads as a pale block
on the dark theme. A still WebP of the first frame is served through
`<picture><source media="(prefers-reduced-motion: reduce)">`, because CSS cannot
pause a GIF and a rule was never going to be enough.

### Flex, not grid, for the masthead

The title and the cat share a wrapping flex row with the intro running the full
column beneath both. Only the heading shares the row: a paragraph held to the
width the cat leaves is a 35-character measure.

`<header>` owns the width for everything inside it — one `max-width`, and the
masthead row and both paragraphs fill it. So the cat's right edge and the
paragraph's right edge are the same edge, and all four elements measure the same.
An earlier attempt shrink-wrapped the row instead, which made the masthead
narrower than the prose and, via `max-width: fit-content` on the title, gave
`justify-content` free space to act on and indented the whole masthead away from
the prose's left edge.

Grid was considered and rejected. Two explicit grid columns never collapse to one
without a media or container query, and `repeat(auto-fit, minmax(...))` would give
the cat an equal share of the width. Intrinsic wrapping is what `flex-wrap`
already is. The alignment falls out of three declarations: `align-items:
flex-start` puts the title at the top, `align-self: center` on the figure opts it
alone out of that, and `justify-content: center` centres the cat on the line it
wraps onto while staying inert on the shared line, where the title's `flex-grow`
has already taken the free space.

Wrapping rather than a container query, too: the room the masthead gets is
whatever the 280px feed leaves it, not the width of the window, so the window can
be wide while this column is not.

Where the title breaks is left to the browser. Non-breaking spaces were tried, to
force the break after "Hello,", and must not be retried: gluing the clause makes
it unbreakable, and at the widths this column actually gets, the text then runs up
to 74px into the cat. Greedy line breaking also means no single glue gives the
same break at every width.

### Sectioning, and the two heading levels that were missing

`CvPage` was already semantic and served as the pattern; the rest of the blog was
`div`s. Now: `header`/`section`/`article`/`nav`/`aside`/`footer` throughout, every
run of posts, tags and projects is a real list, dates are `time` elements with
machine-readable `datetime`, and the cat is a `figure` with its credit in a
`figcaption`.

Two pages had **no `h1` at all** — `ProjectPage` opened at `title-2` and `ToolPage`
at `title-3`. Both now pass `as="h1"` while keeping the visual size, which is the
`variant`-versus-`as` split the DS `Text` component exists to allow. The homepage
skipped `h1 → h3`, and the CV skipped `h2 → h4`.

Section rules moved out of the DOM: an `<hr>` next to a `<section>` announces a
break the element already makes, so the rule is the section's own top border now.

### Enforcement, in two layers, because they catch disjoint things

`jsx-a11y` is on in `.oxlintrc.json`. Three rules are off with the reason stated
in the config: `anchor-has-content` and `control-has-associated-label` fire falsely
against the DS's polymorphic `render={<a/>}` API — they read an element in
isolation and cannot see that its accessible name comes from the wrapping
component's children — and `prefer-tag-over-role` insists an arc-shaped
time-of-day dial should be an `<input>`. The alternative, a per-file exemption
list, grows with every new consumer and protects new code least.

The other layer is `src/prerender/semantics.test.ts`, which parses the real
prerendered HTML of every page. A linter cannot see a heading that skips a level,
a `ul` full of `div`s, an unnamed `nav`, a nested `main`, or an `aria-labelledby`
pointing at nothing — those are facts about a document, not an element. It earned
itself immediately by failing on two heading skips in files this work had not
touched: the no-JS landing page and PhotoBroom's folded-in project page. Both
fixed, and `.blog-prose` gained the `h2` style whose absence had pushed the
landing page's sections down a level in the first place.

Globally, the `semantic-html` skill was installed into GlobalKnowledge from the
skills.sh registry, with the two-layer enforcement note added to the global
`CLAUDE.md` — the half a third-party skill does not carry.

### Deferred

The tape deck's seek bar is a bare `div` with an `onClick` reading `clientX`, so
it is mouse-only. It is grandfathered in `.oxlintrc.json` with an entry to delete
once fixed, and tracked in TODO.

---

## DO_NOT_OPEN.txt pays off with a video, not a punchline

**Date**: 2026-09-09

**What was done**: The desktop's warning file used to open a text window reading
"Told you." It now opens a media player that starts the Rick Astley video on its
own. The filename stays `.txt` — a text file that opens a player is the joke, and
the mismatched cassette icon on the rail is the only tell the visitor gets.

### A new desktop kind, not a special case on the text window

`DesktopItem` gained `{ kind: "video"; videoId; caption; duration }` and
`VideoWindow` joined the `CatosWindow` switch. This follows the pattern the
dispatcher's own comment describes — a kind of window means a case plus a
component, and nothing in the design system moves. The alternative, embedding an
iframe inside `TextWindow`, would have put a player behind a `textarea` and left
the revert control claiming to apply to a video.

The player wears the image viewer's chrome deliberately, so the two read as one
OS. Its transport buttons are inert for the same reason the viewer's zoom is: the
embedded player owns playback.

- **Autoplay is a request, not a guarantee, and the code is written to survive
  being refused.** A cross-origin frame only gets it where the embedder delegates
  the permission (`allow="autoplay"`) _and_ the top document already has user
  activation. A visitor who clicked the icon gets the payoff; one who arrives on
  `/blog/desk/do-not-open-txt` cold gets a paused player, because the browser
  never handed out the activation. Both were acceptable; a frame that refuses to
  load was not.
- **The scene's own sound preference governs the video.** `soundEnabled` off
  means `mute=1`. A site that offers a mute toggle and then ignores it for one
  file is a bug wearing a joke's clothes.
- **`prefers-reduced-motion` suppresses autoplay entirely.** The player still
  loads and still plays on a click.
- **The player's own controls stay visible.** Audio that starts unprompted needs
  a visible way to stop it (WCAG 1.4.2), and that control bar is the only one on
  the page — hiding it for a cleaner frame would have removed the sole remedy.
- **The `src` is frozen at mount.** Recomputing it from the live store would swap
  the iframe's URL and restart the video every time the visitor touched the
  scene's sound toggle.
- **Embedded from `youtube-nocookie.com`.** The same player without tracking
  cookies until playback starts, which keeps a static site with no consent banner
  honest.
- **The sandbox suppresses an oxlint warning on purpose.** `iframe-missing-sandbox`
  rejects `allow-scripts` with `allow-same-origin` as an escape, which holds for a
  same-origin frame able to drop its own sandbox. This frame is cross-origin, the
  token preserves YouTube's origin rather than ours, and the player will not run
  without both. What the sandbox buys is the tokens left out: the frame cannot
  navigate this page away or claim its storage.

**Deferred**: the icon set is closed and has no film or play glyph, so a video
shares `cassette` with tool pages. Adding one is a design-system change for a
single desktop item, and the borrowed glyph reads correctly on a retro desktop.

---

## The cat menu replaces the loose "Back to tent" button

**Date**: 2026-09-09

**What was done**: The way out of CatOS moved from a bare button sitting on the
menu bar into a pull-down behind the cat glyph, which is where a desktop of this
vintage keeps it.

### `MenuBar` grew pull-downs

`MenuBar` was pure chrome — a left slot and a right slot. It is now compound:
`MenuBar.Menu` (a trigger plus a portalled popup), `MenuBar.Item` (with an
optional right-aligned `shortcut` hint, hidden from assistive tech) and
`MenuBar.Separator`. Behaviour comes from Base UI's `Menu`, added as
`primitives/Menu.tsx` — roles, roving focus, typeahead, Escape and outside-press
dismissal, focus-return.

- **The popup is portalled to the body, so it escapes the takeover's stacking
  context.** CatOS is a Base UI `Dialog` popup at `z-index: 201`; a menu opened
  from inside it lands in a body-level sibling and was painted underneath. The
  z-index goes on the _positioner_, not the popup — the anchoring engine leaves
  the popup `position: static`, where a z-index means nothing.
- **Stacking order became a token layer.** Four component stylesheets each held
  a hand-written `z-index`; adding a fifth for the menu would have made the
  ordering unreadable. `tokens/layers.css` now names them
  (`--layer-menubar`, `--layer-window`, `--layer-modal-backdrop`, `--layer-modal`,
  `--layer-popup`) and every one of those five reads from it. Adding a new
  `@import` to `tokens.css` needs a Vite restart, not just a reload.

### The About box is a route, not an alert

"About CatOS" opens a real CatOS window at `/blog/about` — it stacks, drags and
closes like everything else on the desktop. That meant a new `BlogRef`/`BlogPage`
kind rather than a nested modal, which would have been the one thing on that
desktop behaving like the real web. The exhaustive switches made the compiler
find every site that needed the case.

`isBrowserPath` (path-level) gained a page-level counterpart, `isBrowserPage`,
because "not a tab" was being re-derived in the browser window and again in the
prerenderer.

Its body is a centred spec stack, with a live uptime counting from
1997-09-17T21:00+01:00 — Jordan's birth, to the minute. The offset is written
into the timestamp rather than left as local wall-clock time, so every visitor
counts from the same instant instead of from 9pm wherever they happen to be.
The figure is mono and tabular so a ticking second does not shuffle the line
under it.

### The menu's three items

`About CatOS`, `Close all windows` (disabled on an empty desktop), and
`Shut down` — which keeps the `Esc` hint the old button had, shown only when no
window is left to close, since Escape closes the front window first.

**Deferred**: a battery indicator beside the clock, dropped from this change.
The Battery Status API is Chromium-only, so it needs a decided fallback for
Firefox and Safari before it is worth building.

A screen-off fade before returning to the tent was built and then removed at
Jordan's request — `Shut down` navigates straight out.

---

## The desktop's text files are editable, and notes.txt is now words_with_friends.txt

**Date**: 2026-09-09

**What was done**: `TextWindow` renders a `<textarea>` where it rendered a `<pre>`,
so a visitor can type into a file on the CatOS desktop. Typing goes to
`useSessionStore.textEdits`, keyed by the file's slug. The toolbar's "read only"
label is replaced by a `Revert` tool button. `notes.txt` was replaced with
`words_with_friends.txt` — six lines lifted from Jordan's group chats — which
changes its slug, and so its URL, from `notes-txt` to `words-with-friends-txt`.

**Key decisions**:

- **Edits persist, in the session store rather than component state.** A window
  unmounts when it closes, so component state would lose a visitor's typing the
  moment they hit the red light — which reads as a bug, not as a scene. The store
  is already `persist`-wrapped, so edits survive a reload too.
- **Revert instead of Save.** With no server there is nothing to save to, and a
  Save button that only wrote to `localStorage` would be theatre. Revert is the
  one control that is honest about what the window can do, and it renders
  disabled until there is something to revert — the same handler-less-means-
  disabled pattern `PreviewWindow`'s zoom controls already use.
- **The caret is the focus indicator.** `.textBody:focus-visible` drops the
  outline: a ring around the whole page would read as a selected object rather
  than as a document, and a caret is what a text field is expected to show.
- **`.textSurface` is gone.** A textarea is its own scroll container, so the
  wrapper it needed as a `<pre>` had nothing left to do.
- **`DO_NOT_OPEN.txt` became editable too**, since editability is a property of
  the text window rather than of one file. Overwriting "Told you." is a fair
  thing to let a visitor do.

**Deferred**: nothing. Worth knowing: a visitor's edits are per-browser and
invisible to anyone else, and there is no undo beyond the browser's own
textarea history plus Revert.

---

## Smittens is a photograph now, not a drawing

**Date**: 2026-09-09

**What was done**: `SmittensPhoto` shipped an inline SVG cat because the repo
carried no cat photo. It carries one now:
`apps/campsite/public/images/smittens.webp`, referenced through `asset()` like
every other public-directory asset. `PreviewWindow` was untouched, which is what
the old component's comment promised would happen.

**Key decisions**:

- **The source was cropped, not the CSS.** The photo is 4:3; the viewer window
  is sized for the ~1.58:1 shape the SVG occupied. Dropped in at 4:3 the figure
  ran 43px past the window body and the caption was clipped. Cropping the source
  to 1600 × 1015 puts it back inside the frame with no styling change and a
  smaller file, rather than adding an `object-fit` crop the frame would then own.
- **WebP at q80, 1600px long edge** — the convention `images/screenshots/README.md`
  already sets for this repo. 87 KB.
- **`cwebp` strips EXIF by default**, so no camera or GPS metadata ships with it.
- **The desktop item's `label` stays `smittens_047.jpg`.** It is the in-world
  filename shown in a fictional OS's title bar, not a claim about what the repo
  serves. `dimensions` and `size` were updated, because those read as facts.

**Deferred**: nothing.

---

## The tape deck, the light rig's test, and a stale audio doc

**Date**: 2026-09-09

**What was done**: Three recorded loose ends, all in the campsite's audio and
scene layers.

### The music player had no music

`songs.ts` named three mp3s under `public/audio/songs/` and none of them were in
the repo, so every track 404ed and the transport did nothing visible. The
playlist is now empty, which is what the repo actually holds — the overlay
already had both empty states ("No songs yet" in the list, "No track" in the
now-playing view), so the player reads as empty rather than broken. Emptying it
exposed the arithmetic underneath:

- **A zero-length playlist wrapped to `NaN`.** `next()` and `prev()` computed
  `(index ± 1) % songs.length`, and a `NaN` index went into `musicStore` and
  stayed there — no later track can ever equal it, so `togglePlay`'s
  "same track already loaded" check would never be true again. All three modulo
  sites go through one `wrapIndex`, which returns `null` for an empty playlist
  and stops each caller before it writes.
- **`musicPlayer` had no tests at all.** It has 11 now, over a mocked Howler:
  the empty-playlist guards, wrapping past either end, `prev()` restarting a
  track more than 3 s in, Howl reuse, and progress publication on the 250 ms
  interval.
- **Deferred**: whether the deck gets recordings. Adding one is an entry in
  `songs.ts` plus the file. The blog's music-tag callout still promises songs it
  hasn't got — that copy is Jordan's to write, and is now in TODO.

### `Lighting.test.ts` asserted on copies of the component's arithmetic

It declared its own `AMBIENT_INT` and `MAIN_INT` arrays, transcribed from
`Lighting.tsx`, and asserted on those — so the file never imported the
component, and a keyframe could move without a test noticing. It is now
`Lighting.test.tsx`, driving the real rig through `@react-three/test-renderer`:
mount `<Lighting />`, set `timeStore.progress`, `advanceFrames(1, 0)` to run the
`useFrame` body, then read the intensities and colours off the lights it wrote
to.

- **The keyframe stops stay private to the component**, which is the point —
  there is nothing to transcribe. Lights are found by the positions the
  component gives them, not by scene order.
- **Checked that it actually catches drift**: moving the noon ambient stop from
  1.0 to 0.1 fails the noon test. The old file stayed green through the same
  edit.
- **Two assertions the copies could not make**: colours are now covered (the
  door light is bluer than it is red at midnight and the other way round at
  noon, the hemisphere sky cools from dusk to noon), and `debug` is covered —
  its flat rig ignores the clock and carries none of the animated lights.
- `IS_REACT_ACT_ENVIRONMENT` is set in `src/test/setup.ts`. Testing Library
  sets it for itself, so nothing needed it until a test used the R3F renderer
  directly.

### `ARCHITECTURE.md` documented an audio module that isn't there

Its "File Playback" section described an `audioManager.ts` subscribing to
Zustand stores outside React, playing a `rain-ambient.mp3` and a
`tent-door-rustle.mp3`. None of the three exist.

- The section is now **Track Playback (`musicPlayer.ts`)** — one Howl at a time,
  seek pushed into `musicStore` on an interval, and the empty playlist stated so
  the next reader does not go hunting for the mp3s.
- The `audio/` tree in the directory listing matches the directory: `audioContext.ts`
  and `musicPlayer.ts` were missing from it.
- The state-architecture bullet justifying five stores cited `audioManager` as
  the non-React subscriber. `CameraController` is the real one.
- The tech-stack table said React 18; the workspace is on 19.
- **A fourth testing category** is documented, since `Lighting.test.tsx` is not
  any of the three that were listed.
- **Deferred**: `PLAN.md` still names `audioManager.ts` and both mp3s. It is the
  pre-build plan rather than a description of the app, so it is left alone and
  recorded in TODO — what it needs is a decision about where it lives, not an
  edit to its audio section.

---

## The campfire outlived its loading screen

**Date**: 2026-09-09

**What was done**: The campfire's low base rumble could keep playing for the
rest of the session, through the ambience toggle being switched off. It was
started in one effect and stopped in a different one, so any exit that did not
run the second effect's timer left it burning with nothing holding a handle to
it.

- **The stop lived on the happy path only.** `stopCampfire` was called from
  inside the fade-out effect's `setTimeout`, and that effect's cleanup cleared
  the timer without stopping the fire. Unmounting before it fired therefore
  leaked the fire permanently — and "Reset preferences" in the cog popover does
  exactly that, clearing `hasCompletedWelcome`, which drops `showTent` in
  `SceneRoot` and unmounts the screen. The control that leaks the sound sits in
  the same popover as the toggle meant to silence it.
- **Withdrawing the preference did nothing to a lit fire.** Both start effects
  gated on `ambienceEnabled`, but nothing stopped the campfire when it went
  false, so turning ambience off mid-load left the fire crackling.
- **One effect now owns both ends**, keyed on a single `campfireLit` derived
  from the welcome, the preference and the fade-out. Every exit is a cleanup:
  the fade-out flips the flag, an unmount runs the same teardown, and so does
  withdrawing the preference. Two tests cover the two paths that were broken.
- **`campfireSynth` was building its own `AudioContext`**, against the rule
  `audioContext.ts` states in its own docblock. So the hum sat on a second OS
  audio thread that nothing else could reach or suspend. It uses the shared
  context now, and `audioContext.ts` is the only place in `src/` that
  constructs one.
- **A suspended context no longer counts as a lit fire.** `startCampfire` set
  `playing = true` regardless of whether Web Audio could sound, and the caller
  latched `audioStarted` on the same assumption, so a returning visitor — who
  arrives with the welcome already completed and has made no gesture yet — got
  a graph built against a mute context and no retry. It now declines, reports
  that through `isCampfirePlaying`, and the owner retries on the first gesture.
- **Relighting during a fade-out builds a fresh graph.** `playing` was cleared
  on a timer, so a start inside the fade window returned early and was then
  silenced by the pending teardown. Same detach-before-fade fix as
  `ambienceBeds`.

**Deferred**: the campfire is still synthesised rather than recorded, unlike the
two ambience beds. It only plays under the loading screen, where a synth reads
fine.

---

## `tentDoorState` is gone

**Date**: 2026-09-09

**What was done**: The store carried a four-state tent door — `"closed" |
"opening" | "open" | "closing"` — that nothing ever set. `setTentDoorState` had
no caller in the app; the only ones were the store's own definition and a test
that fed the setter each state and read it back, so the field held its initial
`"open"` for every session that ever ran.

- **The readers were branching on a constant.** `Lighting.tsx` chose the
  campfire's night and day intensities and switched the door spotlight off
  entirely, all off a `doorOpen` that could not be false. Those branches
  collapse to their open-door values, so the scene looks exactly as it did.
- **Two tests went with it.** `Lighting.test.ts`'s "door light is off when door
  is closed" set `const doorOpen = false` in the test body and asserted on that,
  never touching `Lighting.tsx` — it would have passed with the component
  deleted. "Campfire is brighter at night" had the same shape, recomputing
  `THREE.MathUtils.lerp` and checking the result against itself.
- **The mechanic that wanted it is still on the backlog**, now noted as starting
  from scratch in the store. Keeping unreachable scaffolding for it bought
  nothing: a future implementation needs a writer, an animation and a mesh, none
  of which the dead field brought with it.

**Deferred**: the rest of `Lighting.test.ts` has the same defect — it replicates
the component's keyframe arrays and asserts on the copies — and `PLAN.md` still
shows `setTentDoorState` in its illustrative snippets. The plan is a
point-in-time design artifact from the first commit rather than live
documentation, so it was left as written.

---

## Recorded ambience, and a bed for the daytime

**Date**: 2026-09-09

**What was done**: The rain was four layers of filtered noise from
`rainSynth.ts`, which read as white noise rather than as weather, and the day
had no bed at all — `getNightFactor` scaled the rain to silence by dawn and
nothing replaced it. Both are now 60 s field recordings, crossfaded into each
other by the same night factor.

- **Two beds, one crossfade.** `getNightFactor` already smoothsteps through
  dawn (progress 0.00–0.06) and dusk (0.46–0.54), so reading rain off it and
  birdsong off its complement crossfades them for nothing: both sit at half gain
  mid-dusk and neither cuts out. It also deleted a special case — the old
  component faded rain to silence explicitly below a night factor of 0.05, which
  the multiplication now does on its own.
- **Birdsong by day, not rain.** `RainSystem` already hides its particles
  during daylight, so the world's rule was rain at night and clear by day. The
  daytime bed follows the picture rather than fighting it.
- **The recordings are Public Domain Mark 1.0** from archive.org, so no
  attribution is owed; both recordists are credited in
  [docs/ambience-beds.md](../ambience-beds.md) anyway, since the licence is the
  only thing making the files safe to ship and a maintainer needs to check it.
- **The rain excerpt dodges the thunder.** Its source promises thunder and
  delivers it in two rolls, each a ~19 dB excursion in the 20–120 Hz band. A
  thunderclap on a 60 s loop reads as a loop, not as weather, so the excerpt
  sits in the quiet 75 s between them.
- **Both files are normalised to −20 LUFS with a fixed gain**, not a compressor,
  so the rain keeps its gusts and the birds their transients. Matching their
  loudness is what lets one set of gain constants in `AmbienceAudio` mean the
  same thing for either bed. Birdsong still peaks slightly below rain, because
  transients draw the ear where a flat bed doesn't.
- **The loops are seamless by construction**, each one's last 5 s crossfaded
  onto its first 5 s. Verified in a browser rather than assumed: both decode to
  exactly 60.0000 s with 0 ms of trailing silence, so mp3 encoder padding did not
  survive into the decoded buffer and Web Audio's loop is sample-exact.
- **`html5: false` is load-bearing.** Howler's HTML5 Audio path inserts a gap at
  the loop point and cannot be gain-automated smoothly, so both of this
  module's jobs depend on staying on the Web Audio path.
- **The gesture-retry logic went away.** `RainAudio` retried `startRain` on the
  first click, touch or keypress because a raw `AudioContext` will not sound
  before a gesture. Howler resumes a suspended context itself
  (`Howler.autoUnlock`) and queues volume changes made before a file has loaded,
  so neither the retry nor the `playing` state latch that woke the volume effect
  is needed.
- **The mix does not read the tent door.** `RainAudio` scaled rain by
  `tentDoorState`, but nothing in the app ever calls `setTentDoorState` — the
  open/close mechanic is still backlog — so the field sits at its initial
  `"open"` forever and the closed branch was unreachable. The beds track the
  day/night arc alone.
- **The toggle is no longer called "rain".** It governs birdsong too, so the
  control reads "Ambience" and its button label follows.
- **`rainSynth.ts` and its test are deleted** (317 lines). Keeping a second rain
  engine would have meant two things to reason about for one sound.

**Cost**: 1.7 MB of audio, fetched only when ambience is switched on — which is
off by default, so it stays off the critical path entirely.

**Deferred**: the beds load as a pair. Loading each only as its gain goes
non-zero would halve the night-time fetch, but the time-of-day wheel can jump
from noon to midnight instantly, so the saving buys a gap where a bed should
already be playing.

---

## The laptop flies to the viewer before CatOS covers it

**Date**: 2026-09-08

**What was done**: opening the blog landed on an empty CatOS desktop a beat
before it filled, and the laptop's flight to the camera was never visible at all.
Both came from `laptopFocused` doing two jobs — driving the GSAP flight and being
the takeover's `open` — so the overlay was opaque within 150ms of a flight that
runs 1000ms.

- **`flyingTo` splits the two.** A new scene-store field naming the object on its
  way to the viewer, with `laptopUp` / `notepadUp` selectors for "in its focus
  pose, or heading there". The 3D objects and the mobile camera centring read the
  selector; the takeover still reads `laptopFocused` alone.
- **`OverlayLink.coversScene` decides which wait applies.** A covering overlay
  flies first and opens on arrival; one that leaves the tent visible opens at once
  and holds the URL, as the music player does. `animMs` is the flight's own
  length again — 1000 for the laptop, 900 for the notepad, both read off the
  GSAP tweens.
- **The window is up the moment CatOS is**, because the URL commits before the
  overlay rather than after it.
- **A browsing session is discarded on the way in, not on the way out**, so the
  desktop is still standing while the takeover fades out.
- **"Back to tent" moved into the menu bar**, since it was gated on an empty
  desktop and a window is now always open. Its Esc hint renders only on an empty
  desktop, which is when Escape leaves rather than closing a window.

**Key decisions**:

- **A completion callback would lose to the timer it was meant to replace.** The
  hold is set to the flight's own length, so `onComplete` could at best tie with
  it on a visible tab, and in a backgrounded one it never fires at all — the
  ticker driving it is rAF, which the browser pauses. The earlier attempt only
  looked slower because the deadline had been pushed clear of the animation so
  the callback could win a race that does not need winning.
- **`OverlayKind` moved to `types/scene.ts`.** The store needs it to type
  `flyingTo`, and importing it from `routing/overlays` — even as a type — is a
  cycle `depcruise` rejects. It sits beside `FocusTarget`, which is the same kind
  of fact.
- **Selectors, not three copies of the expression.** `laptopUp` is read by
  `Laptop`, `CameraController` and the tests; a flight only some of them knew
  about would tear.
- **Write order is load-bearing in `applyOverlayState`.** Focus lands before the
  flight clears. Clearing first leaves one frame where the object is neither
  flying nor focused, and the mobile camera treats that frame as the laptop
  returning to the desk — it fires its restore tween, and the focus write
  immediately after saves the half-restored angle over the real one, so leaving
  CatOS put the visitor back facing the middle of the tent rather than the
  laptop. Covered by a test that records `laptopUp` across an arrival and
  rejects any `false`.
- **An abandoned flight is put back.** `cancelPending` clears `flyingTo`, so a
  flight that is superseded or unmounted cannot leave its object in the
  visitor's face with no overlay to explain it.
- **Clearing the desktop on exit is what made the exit ugly.** The takeover fades
  over 150ms with its children still mounted, so the window vanishing was the
  store emptying underneath a frame still on screen.

**Deferred**: camera input is not frozen during the flight, so mouse parallax
still moves the tent under a laptop on its way up. Left alone deliberately — it
reads as alive rather than wrong.

**Verification**: the look was confirmed by hand. It could not be confirmed any
other way — the tent renders blank in the Claude Code browser pane (pre-existing)
and the tab bar gates on `sceneReady`, so the in-app journey cannot be driven
there at all. What is covered by tests is the state machine
(`useSceneNavigate.test.tsx`), the takeover staying down mid-flight
(`LaptopScreenOverlay.test.tsx`) and the session reset (`overlays.test.ts`).

---

## The rain became opt-in, and lost its second owner

**Date**: 2026-09-08

**What was done**: One flag, `soundEnabled`, drove both the looping rain bed and
every one-shot interaction sound, and a second component started the rain behind
`RainAudio`'s back. Ambience is now its own preference, off until asked for.

- **`ambienceEnabled` (default off) holds the looping beds** — rain on the tent
  and the campfire crackle. `soundEnabled` (still default on) keeps the one-shots:
  laptop bleeps, MIDI, guitar, cat, page flips, window chrome. The split is by
  intrusiveness, not by source: a continuous bed is a thing you consent to, a
  click on a laptop lid is feedback for something you just did.
- **`RainAudio` is the sole owner of the rain.** `CampfireLoadingScreen` also
  called `startRain(0.12)` as a campfire→rain cross-fade, and that rain was
  invisible to `RainAudio`: its volume effect and its stop path both gated on a
  local `started` ref that the other caller never set. So loading-screen rain
  played at a flat 0.12 through daylight and ignored the sound toggle entirely —
  the "it activates inconsistently" symptom. The call is gone.
- **The start latch is state, not a ref.** Even on its own path, `RainAudio`
  recorded "playing" in a ref, which doesn't re-render, so the volume effect
  could miss the transition and leave the rain wherever it started.
- **The cog became a cluster.** Visual effects and rain are now their own
  buttons beside the gear (`SceneControls`), each an `aria-pressed` toggle whose
  label states the action it performs. The popover keeps all three switches plus
  Reset preferences.
- **Peak rain volume dropped** from 0.22 to 0.12 with the door open, 0.08 to
  0.04 closed.

**Key decisions**: the campfire crackle moved to `ambienceEnabled` alongside the
rain even though only the rain was complained about — it is the same kind of
sound, and leaving it on `soundEnabled` would have meant the loading screen
crackling at someone who had turned ambience off. The welcome screen's "full
experience (sound + motion)" does switch ambience on: an explicit press of a
button offering sound _is_ the opt-in, and the scene control is right there to
turn it back off. Off-by-default governs the visitor who never answered — the
returning one, and the one who deep-links past the welcome screen.

`SceneControls` was written against a CSS module rather than inheriting
`SettingsMenu`'s inline styles, so `.oxlintrc.json`'s grandfathered
`forbid-dom-props` list lost an entry instead of gaining a renamed one. The
amber tent chrome doesn't map onto the brand tokens the tab bar uses, so it is
declared as module-local custom properties at the top of the file; spacing,
radius and type still come from the design system.

**Deferred**: the full-screen settings takeover with 3D model credits — see
TODO.md. Rain's day/night gate is untouched: with ambience on, it is still
silent by day, which is now a deliberate scene effect rather than a surprise.

---

## The CatOS browser window opens at a size that suits a monitor

**Date**: 2026-09-08

**What was done**: `Window` gained an `xl` size hint — `0.9` of its layer up to
1200x860, against `lg`'s `0.92` up to 880x660 — and `BrowserWindow` asks for it.

**Key decisions**:

- **The ceiling was the whole problem, not the ratio.** `sizeFor` is
  `min(layer.width * ratio, maxWidth)`, so above roughly 957px of viewport the
  proportional term never binds: a 1512px laptop and a 2560px monitor both
  resolved to 880px. Raising the ratio would have changed nothing on either. The
  ratio governs only the small-viewport half of the rule.
- **1200 is derived from the icon rail.** The rail is 148px and a window centres,
  so a 1512px viewport puts the frame's left edge at 152 — clear by 4px. Below
  about 1500px the ratio takes back over and the frame does overlap the rail,
  which is what a real desktop does with its icons too.
- **`xl`, not `browser`.** The design system knows what a browser is — it ships
  `Window.AddressBar` and `Window.Tabs` — so naming the hint after its one caller
  was tempting. A size named for a use case stops being a scale; `BrowserWindow`
  naming `xl` at the call site says the same thing without spending a name on it.
- **Two places hold the numbers.** `SIZE_HINTS` and the pre-measurement CSS
  fallback are kept equal by hand, as the existing sizes already are.

**Deferred**: nothing.

---

## Scrollbars: hidden by opt-in, not by default

**Date**: 2026-09-08

**What was done**: `/blog/cv.html` read well with JavaScript off and printed
fine, but a reader could not tell it scrolled — `global.css` hid every scrollbar
on the site, and that stylesheet reaches a prerendered page because Vite hoists
it into a `<link>`. The default is now inverted.

- **The viewport lock is the scene's**, not the site's: `height: 100%`,
  `overflow: hidden` and `overscroll-behavior: none` hang off `html.js`, the
  class the shell's inline script sets before first paint. A prerendered page
  is an ordinary document, so the shell's `html:not(.js)` block no longer has to
  hand back the overflow it never should have lost.
- **Hiding a scrollbar is a per-scroller opt-in** through the design system's
  `scrollbars.module.css`, exported as `@jordanscamp/ds/scrollbars.module.css`
  and composed by both packages. It states both mechanisms (`scrollbar-width`
  for Firefox, `::-webkit-scrollbar` for Blink and WebKit — the old global rule
  stated only the second, so Firefox always drew the bars the scene meant to
  hide). Chrome takes it: the CatOS rail, the `Window` tab strip, the iPod's
  song list, the notebook page.
- **`build:pdf` guards it.** It already loads the CV in a Chromium with scripts
  off, so it now also fails if that page clips its overflow or hides the
  document scrollbar. Confirmed by putting the old rule back: the step fails
  with `/blog/cv.html hides the document scrollbar without scripts`.

**Key decisions**: opt-in rather than an exception for the reader, because a
global rule with one carve-out is a trap for the next prerendered page — the
site's default now matches what a browser does unasked. The DS `Window` and
`Modal` bodies were deliberately _not_ opted in: they show their scrollbars in
the scene now, which is what they already did in Storybook, and the window body
is where a long document renders. Same reasoning left the plain-text window's
surface and PhotoBroom's code blocks with theirs. The tab strip went the other
way once it was visible: it is a row of chrome that overflows whenever the tabs
outgrow the frame, and a bar under them reads as damage.

**Deferred**: the desktop's scrollbars are now the OS's, unstyled. Styling them
to fit CatOS is in TODO.

---

## The CV: one module, three renderings

**Date**: 2026-09-08

**What was done**: the plan in [cv-design.md](cv-design.md), through to
content. `src/data/cv.tsx` holds the CV as typed data with a TSX narrative, and
three things render from it.

- **A `cv` page kind** at `/blog/cv.html`, through the same exhaustive switches
  as every other page, so the CatOS browser, the prerender, the sitemap and the
  URL test all picked it up. `CvPage` is narrative first, then experience,
  skills and education in plain markup. Caddy answers `/cv` with a redirect.
- **A `profile` head.** `PageMeta` became a discriminated union; the profile
  case emits `og:type profile`, a `schema.org/ProfilePage` wrapping a `Person`
  (`jobTitle` from the current role, `sameAs` from the links, `knowsAbout` from
  the skills, `dateModified` from `updated`), and a `rel="alternate"` link to
  the PDF, which is also in the sitemap.
- **`dist/cv.pdf`**, printed by `scripts/render-cv-pdf.mjs`: Vite's preview
  server over `dist`, Playwright's Chromium with JavaScript disabled so the
  reader renders and the tent never boots, `page.pdf()` at A4. The script then
  reads the PDF's text back with pdfjs and fails unless the name, headline and
  first role are in it. It is `build:pdf`, a separate command from `build`, run
  in CI and the deploy after the build and cached Chromium install, so a local
  build needs no browser.
- **Printing any prerendered page prints the reader**, tent or no tent: the
  shell's print stylesheet hides every `body` child that does not contain
  `#reader`. That is what the PDF step relies on.
- **A `draft` flag on posts**, landed first: the CV is one click from the
  posts, and the three seeded ones are placeholders. A draft is shown in
  CatOS, and left out of `blogUrls()`, the feed, and any tag page only drafts
  would fill.
- **The content**, from Jordan's document. `Role.summary` became optional and
  `Education.highlights` was added to fit it.

**Key decisions**: a build-time PDF rather than a print dialog, so a recruiter
gets a file and an ATS gets a parseable document without a browser. The PDF
is printed from the prerendered HTML rather than a second template, so the
two cannot drift. `ProfilePage` rather than a bare `Person`, because
`dateModified` belongs to the page. The reader's wrapper is the design
system's `BrandProvider` div, so the print rule keeps the branch containing
`#reader` rather than assuming `#reader` is a direct child of `body`; the
first attempt assumed that and printed a blank page, which the text check
caught.

**Deferred**: the "Work with me? / Get to know me?" toggle, to the design
cycle; the narrative's closing paragraph, to Jordan; a `location` on each
role and any links beyond GitHub, which the document did not carry.

---

## The blog reads without JavaScript

**Date**: 2026-09-08

**What was done**: every URL under `/blog` was the same SPA shell — the tent's
title and description, an empty `#root`, and a noscript block about a cat. Google
renders JavaScript eventually; link unfurlers and AI crawlers do not, so a shared
post link previewed as a campsite and read as nothing. The build now writes one
HTML file per blog URL, rendered by the same components the CatOS browser uses.

- **`scripts/prerender.mjs`** runs after the client build and an SSR build of
  `src/prerender/entry.tsx`. It uses the built `dist/index.html` as its template
  (so the fingerprinted asset links are right), fills the `prerender:head` and
  `prerender:html` markers per page, and also writes `sitemap.xml`, `robots.txt`
  and an Atom `feed.xml`. The landing page at `/` gets a text version of the tent
  in place of the old noscript block.
- **`blogUrls()`** (`src/routing/blogUrls.ts`) enumerates every page from the data
  modules; a test asserts each one parses, resolves and renders. A new post is in
  the sitemap, the feed and the prerender when it is in `posts/index.ts`.
- **`metaOfBlogPage`** sits beside `titleOfBlogPage` and gives each page its
  description and Open Graph type; `src/prerender/head.ts` turns that into the
  head tags plus a schema.org `BlogPosting` or `WebPage` block.
- **`Island`** (`src/components/blog/Island.tsx`) is how a post holds something
  interactive: a dynamic `import()` plus a fallback that is real content. The
  static render shows the fallback and never loads the module; the live render
  code-splits it. `Counter` in "What vibe coding actually changed" is the proof.
- The shell hides `#reader` once JavaScript has run (`html.js`), so a browser
  never shows the page twice. The SPA does not hydrate the reader: it mounts fresh
  into `#root`, which sidesteps every hydration-mismatch bug at the cost of
  shipping a post's prose twice to a JavaScript user.
- Caddy's `try_files` also tries `{path}.html`, so a link without the extension
  still gets the file, and the `no-cache` header covers every `*.html`.

**Key decisions**: prerender rather than dynamic rendering or a framework move —
the content was already typed data with TSX bodies and the URL scheme already
looked like files, so the only missing piece was writing them. Humans and bots
receive identical HTML, so this is progressive enhancement, not cloaking.

**Deferred**: a `draft` flag (all three seeded posts are prerendered and indexed
with their `[DRAFT` beats); the CV page and the "Work with me / Get to know me"
toggle as two prerendered URLs; a PDF from the same CV data.

---

## A performance pass over the whole site

**Date**: 2026-08-27

**What was done**: a cold load of `/blog` transferred 32.7 MB and blocked on
1.5 MB of WebGL the page never used. It now blocks on 443 kB, and a whole visit
including the background warm-up is 5.4 MB. Four independent causes:

- **Nothing was compressed.** Caddy's `encode` is opt-in and had never been
  enabled, so every byte of JS and CSS went out raw. `infra/Caddyfile` now sets
  `encode zstd gzip` and adds `Cache-Control` — a year, immutable, for the
  fingerprinted `/assets/*`, a revalidating week for models and images, and
  `no-cache` for the shell that names them. The bootstrap copy in
  `infra/templates/user_data.sh` mirrors it.
- **Three.js was on the blog's critical path** despite `TentScene` being a lazy
  chunk. Two edges pulled it into the entry graph — `CampfireLoadingScreen`
  importing drei's `useProgress`, and `timeStore` importing `THREE.MathUtils`
  — and the object form of `manualChunks` added a third that no import
  explained. Progress now reaches the loading screen through `sceneStore`,
  pushed by `TentScene/loadProgress.ts` inside the lazy chunk; the store's math
  is local; `lerpColorKeyframes` moved to `TentScene/colorKeyframes.ts`, the only
  place THREE.Color was needed.
- **30 MB of models.** Sketchfab exports carry 1024² PNGs and unquantised
  geometry. WebP at quality 80 plus Draco takes them to 3.8 MB with no change in
  texture resolution. `scripts/optimise-models.mjs` (`pnpm --filter campsite
models:optimise`) does it and skips anything already carrying
  `EXT_texture_webp`, so a re-run can't stack lossy passes.
- **A third-party fetch that was failing.** `<Environment preset="night">`
  pulled its HDRI from `raw.githack.com`, which answers 403 — the metallics have
  had no environment map for some time. Replaced with two `<Lightformer>`s at
  64px, which needs no network.

Screenshots on `/blog/photobroom` went to WebP (1.3 MB → 488 kB) and now carry
`loading="lazy"`.

**Key decisions**:

- **No `manualChunks` at all**, rather than a tidier one. Splitting three into a
  named vendor chunk is the obvious move and it back-fires: the scene chunk and
  the entry chunk share the stores, which makes them mutually dependent, and
  Rollup resolves the cycle by hoisting the shared vendor chunks into the
  entry's static imports. Vite's own chunking keeps three inside the lazy chunk,
  which is the only place it is used. The reason is written into `vite.config.ts`
  because the fix looks like an omission.
- **Texture resolution left at 1024².** Halving it saved another ~0.5 MB across
  the set, which is not worth a visible drop in fidelity once WebP and Draco
  have already done 8×.
- **The idle warm-up still fetches the models**, so closing the laptop lands on
  a scene that is already there — that was the complaint that started this. It
  is now 3.8 MB rather than 30 MB, and it is skipped entirely when the browser
  reports `saveData` or a 2G-class connection.
- **Draco over meshopt.** The decoder was already deployed at `/draco` and wired
  through `DRACO_PATH`; meshopt would have meant shipping a second decoder for
  no measured gain.

**Deferred**: the warm-up's 3.8 MB is still unasked-for on a blog visit, and the
campfire is 1.4 MB of it — see the outdoor-model lazy-loading item in TODO.
Nothing was done about font subsetting or about `howler` sitting on the blog's
critical path.

---

## Landing on the blog, and a hint towards the laptop

**Date**: 2026-08-27

**What was done**: two nudges towards the blog, which was previously reachable
only by a visitor guessing that the laptop in the corner was one.

- **`/blog` opens the blog itself.** Two mechanisms, because two different
  journeys arrive here. An in-app journey aims at `blogPaths.home` directly, via a
  new `opens` on the overlay link; a link or a typed URL straight to bare `/blog`
  gets a redirect in `BlogRoute`.
- **The tent points at the laptop after 8 seconds of stillness.** A new
  `useIdleHint(armed, delayMs)` hook, and a breath on the laptop's own emissive
  map — the peak of the breath is exactly the look hover already gives it.

**Key decisions**:

- **`OverlayLink.path` and `OverlayLink.opens` are different facts.** `path` had
  been doing two jobs: the prefix that makes a tab read as current, and the place a
  click goes. The blog is the first case where they differ — the tab must stay
  current on every page under `/blog`, while a click should land on the homepage.
- **The empty desktop survives.** Closing the last window still lands on bare
  `/blog` and leaves it empty, because re-opening the browser there would make the
  red light look broken. The redirect is skipped whenever CatOS is already open,
  which is exactly what tells the two arrivals apart.
- **One effect owns the laptop's LEDs.** Hover lights them steadily and the hint
  breathes them; two effects would fight over the same materials. Hover wins — a
  visitor already pointing at the laptop has found it. Only the LEDs are touched,
  and they carry `skipHighlight`, so the breath cannot collide with the warm
  emissive `applyHighlight` puts on the body.
- **The hint is armed, not filtered.** `useIdleHint` takes `armed` rather than the
  caller ignoring its result, so a hint is never counting down behind a loading
  screen or an open overlay and then firing the instant one closes.
- **Reduced motion still gets the hint**, held steady rather than breathing. The
  point is to say "look here", and that does not require movement.

**Deferred**: the hint stops once the laptop's screen is on, but the blog opens
from the logo _on_ that screen — so the second step of the journey still has no
hint. In `TODO.md`.

**Not verified**: the breath's appearance. The tent scene renders blank in the
Claude Code browser pane (pre-existing — confirmed by stashing the change and
reloading), so the hint's timing is covered by tests and its look needs a human.

---

## Stacking windows by z-index, not by DOM order

**Date**: 2026-08-27

**What was done**: fixed two bugs in the multi-window desktop, both from one
cause. On a window behind the front one, the red light only raised the window
instead of closing it, and dragging its title bar was erratic.

The cause: raising moved the window's id to the end of `openWindows`, the overlay
mapped that array to children, so React raised a window by **moving its DOM
node**. A node detached and re-attached mid-gesture loses the pending `click`
(the browser only synthesises one when press and release share a still-attached
target) and its pointer capture. Raising happens on press — so the raise ate the
very gesture that asked for it.

- **`Window`** gained `stackOrder`, which sets `--window-stack-order` on the
  frame's layer; the layer's `z-index` is `calc(20 + var(--window-stack-order))`.
- **`LaptopScreenOverlay`** renders the frames in a fixed order — by id — and
  passes each window's place in the stack as that number instead.
- **`components/catos/windowFrame.ts`** holds the frame props every window
  forwards untouched, so a third one did not get re-declared in five files.

**Key decisions**:

- **Supersedes "paint order is DOM order"** from the entry below. DOM order is
  the cheaper mechanism and it was the wrong one: it makes raising a structural
  change to the tree, and the tree is what the in-flight gesture is anchored to.
  Stacking is a paint concern, so z-index is where it belongs.
- **DOM order fixed by sorting on id.** Arbitrary, and that is the point — it has
  to be something the stack cannot perturb. Nothing reads it any more.
- **`cascade` and `stackOrder` both come from the stack index.** Not a
  coincidence worth hiding: a window opens on the end of the stack, so its index
  there is also how many windows it must step down and right of. `cascade` is
  still read once at mount, so a later raise never moves a window on screen.
- **Verified by the invariant, not the timing.** The bug needed a human-paced
  press — automation fires press and release inside one frame, before React
  commits, so a synthetic click passed even while the bug was live. The test
  asserts the thing that actually broke: a raise leaves the rendered order
  untouched. Confirmed in the browser too, with a `MutationObserver` recording
  zero child-list changes across raises and drags.

---

## More than one window at a time

**Date**: 2026-08-27

**What was done**: the CatOS desktop holds a stack of windows instead of one. New
windows cascade so they do not land on top of each other, a press anywhere in a
frame raises it, and closing the front one hands the address bar to whatever was
behind it.

- **`sceneStore`** gained `openWindows` (window ids, back to front) and traded
  `activeBlogPath` for `browserPath`, since "the page the browser holds" and
  "which window is in front" stopped being the same thing.
- **`routing/windows.ts`** holds the window-identity rules: the browser is one
  window whatever page it shows, so it needs an id that is not a path
  (`WINDOW_BROWSER`); everything else _is_ its path.
- **`Window`** gained `cascade` and `onFocus`.

**Key decisions**:

- **Paint order is DOM order.** Each `Window` already renders its own full-bleed,
  click-through layer, so rendering the stack back to front gives correct z-order
  with no z-index bookkeeping. Raising a window means moving it last.
  _Superseded — see "Stacking windows by z-index, not by DOM order" above._
- **The URL names the front window; the rest is session state.** One URL cannot
  describe a desktop, and a shared link should not resurrect a stranger's — the
  same reasoning the tab strip already used. So `applyOverlayState` raises the
  window the URL names and leaves the others exactly where they are.
- **Raising replaces rather than pushes history.** Bringing a window forward is
  not going somewhere new, and a back button that walked through raise events
  would be useless.
- **Closing the front window navigates to the one behind it**, and only an empty
  desktop goes back to bare `/blog`. Closing the browser also ends the browsing
  session, tab strip included, since that window _is_ the session.
- **`frontWindow()` rather than `at(-1)`.** The app's TS lib target is ES2020, and
  naming the concept beats index arithmetic at four call sites.
- **The browser can completely cover a smaller window.** It is the widest frame
  and it centres, so a cascaded viewer lands inside its bounds. Clicking the
  desktop icon again raises the hidden window, which is the recovery path; moving
  the browser aside is the other. Left as is — this is how desktops behave.

**Verified in a browser**: three windows open at once, each cascaded and
reachable; raising by clicking a frame behind; raising by re-clicking a desktop
icon without duplicating the window; closing the front window handing the address
back. None of which jsdom can show.

---

## On a phone, a window is the screen

**Date**: 2026-08-27

**What was done**: below 768px of layer width a `Window` fills the space, the
drag surfaces go dead, the grow box is gone and the amber and green lights render
inert. The homepage stacks its two columns at the same sort of width, via a
container query.

**Key decisions**:

- **The stored `display` is left untouched while the frame is locked.** The
  full-screen presentation is computed, not assigned, so widening the viewport
  hands the window back exactly as the visitor left it.
- **The geometry controls go inert rather than missing.** A light that vanished
  would reshuffle the chrome as a viewport crossed the boundary; `Light` already
  renders a plain span when given no handler, so this is the existing pattern.
- **The homepage stacks on a container query, not a media query.** A window can
  be dragged narrow on a wide screen, and it is the window the content has to
  fit — so `Window.Body` is now a named container (`window-page`) and the page
  responds to that. This is what makes the same layout correct for a resized
  window and for a phone, with one rule.
- **Both a `resize` listener and a `ResizeObserver`.** Neither covers the other:
  the layer fills its takeover, so a viewport resize is the change that actually
  happens, while the observer catches the layer being resized by something else.
- **The desktop rail is unreachable while a phone-sized window is open**, since
  the window covers it. Closing the window is the way back, which is how a phone
  behaves anyway.
- **One line of copy stopped naming a side.** The intro said the tags were "on
  the right", which stops being true the moment the feed moves underneath.

**Not verified here**: the live switch between the two states. The browser pane
used for checking changes viewport metrics without notifying the page — measured
directly, `innerWidth` went 400 to 1000 with neither a `resize` event nor a
ResizeObserver callback firing. Both are spec-guaranteed in a real browser, and
each state was verified on a fresh load at 375px and at 900/1000/1100px, but the
transition itself wants a hand on a real window edge.

---

## The homepage fills the window it is in

**Date**: 2026-08-27

**What was done**: the homepage's reading column takes whatever width is left
instead of a fixed 500px, so a resized or maximised window no longer leaves dead
space down the right. The feed keeps its 280px, and the tools grid gains columns
as the window widens.

**Key decisions**:

- **The feed does not grow.** It is an index of short lines; a wider one would
  stretch the same content and read worse.
- **Prose keeps a measure even though its column does not** (`68ch`). Past
  roughly 75 characters a line is hard to track back from, so a maximised window
  would otherwise make the intro wider without making it more readable. This is
  the one part of "grow to fill" that is deliberately not followed — pull the
  `.intro` cap if the full width is wanted.

---

## Windows behave like windows: maximise, window shade, drag to move and resize

**Date**: 2026-08-27

**What was done**:

- **`Window` owns its geometry.** It opens centred at `size`, and from there the
  title bar drags it, a corner grow box resizes it, the green light and a
  double-click on the title bar maximise it, and the amber light rolls it up into
  its own title bar.
- **`geometry.ts`** holds the sizing, clamping, move and resize maths as pure
  functions, with the bulk of the new tests against it.
- **`display` is one enum** — `normal` / `maximised` / `shaded` — controlled via
  `display` + `onDisplayChange`, uncontrolled via `defaultDisplay`.
- **The amber and green lights are always live**, driven by the frame through a
  context. Only the red light stays a caller prop.
- **`--menubar-height`** is now a token, which `MenuBar` sizes itself from and a
  maximised window leaves clear.

**Key decisions**:

- **Minimise is a window shade, not a disappearance.** There is no dock or
  taskbar to minimise _to_, so a window that vanished would be a trap. Rolling up
  into the title bar is the classic behaviour, needs no new chrome, and leaves the
  way back exactly where the way in was.
- **One enum, not two booleans.** `maximised` and `minimised` flags would admit a
  fourth state that means nothing.
- **Move came along with resize, not as a separate feature.** Growing a
  flex-centred frame re-centres it, sliding the window out from under the cursor,
  so resize needs a real position — and once the frame has one, being unable to
  move it is the odd behaviour.
- **Both drag surfaces are refinements, not the only way in.** Every state the
  frame can be in is reachable from the two lights, which are ordinary buttons
  with `aria-pressed`. Fine-grained resize is pointer-only, which is a real gap,
  but not one that locks anyone out of the big view.
- **Geometry is measured in a layout effect** so the first paint already has it,
  with the CSS size classes kept as the pre-measurement fallback. A viewport
  resize only _rescues_ a frame the layer has outgrown rather than re-centring it,
  so it never throws away where the user put the window.
- **Drags are applied as deltas, not as an offset from a grabbed origin.** An
  origin-based drag builds up a debt while clamped at an edge and then pays it
  back the instant the pointer turns around.
- **Pointer capture is treated as optional.** It is an enhancement — without it a
  drag stops at the element's edge — and calling it unguarded threw on every
  title-bar click under jsdom.

**Also fixed**:

- **The campsite's `ResizeObserver` test stub was not constructible.** It was
  `vi.fn().mockImplementation(() => ({…}))`, so `new ResizeObserver(…)` threw for
  any component that used one.

**Deferred**:

- Two windows on screen at once. The frame now carries a position, which is what
  that needed, but z-order and focus between windows is still nobody's job.
- Keyboard resize. The lights cover maximise and shade; dragging to an arbitrary
  size has no keyboard equivalent.

---

## The desktop gets its junk drawer

**Date**: 2026-08-27

**What was done**:

- **Four things on the desktop besides CatNav**: `smittens_047.jpg` in a Preview
  window, `notes.txt` and `DO_NOT_OPEN.txt` in plain-text windows, and a Bin that
  lists what's in it. Each is a `DesktopItem` in `data/desktopItems.ts`.
- **`components/catos/`** holds one component per window kind — `BrowserWindow`,
  `PreviewWindow`, `TextWindow`, `BinWindow` — and `CatosWindow` picks between
  them. The browser chrome moved out of `LaptopScreenOverlay`, which is now just
  the desktop.
- **`DesktopIcon` takes a `glyph`**, so an icon can be a drawn `Icon` rather than
  an initial. Preference order: image, glyph, letter tile.
- **The "New" badge found a real home** on the homepage feed: a post published
  since the visitor's last session. It was previously wired to desktop icons,
  which carry no dates, so it could never fire.
- **`LaptopScreenOverlay` came off the `react/forbid-dom-props` grandfathered
  list** — its inline styles are now in `catos.module.css`.

**Key decisions**:

- **Desktop items are URLs too** (`/blog/desk/<slug>`), because the URL is this
  app's source of truth for what's open and a window with no URL would be the one
  piece of state that isn't. They carry no `.html`: the extension exists to be
  _seen_ in an address bar, and none of these windows has one.
- **A desktop item never joins the browser's tab strip.** `isBrowserPath` gates
  it, and `BrowserPage` excludes the desk kind so the browser's own renderer is
  exhaustive rather than quietly falling through.
- **One window at a time, browser included.** The design shows a Preview
  overlapping a text window, but that needs a window manager owning position and
  z-order. Opening a gimmick therefore replaces the browser rather than floating
  over it, and closing it returns to the desktop with the tab strip intact.
- **Preview's zoom and paging controls render disabled rather than being
  omitted.** There is one image and it fits. A viewer missing them reads as
  unfinished, and a control that lies about working is worse than a grey one.
- **The Bin offers no Empty.** The joke is the contents, and a working control
  would delete them for whoever visits next.
- **The photograph is drawn, not shipped.** The repo carries no cat photo.
  `SmittensPhoto` is one component, so an `<img>` can replace it without
  `PreviewWindow` changing.
- **Text windows are `md`, not `sm`.** At 420px a line of notes soft-wraps
  mid-phrase, which reads as a layout fault rather than as a text file.
- **A status bar is a single line.** Its height is fixed, so wrapped content
  escaped the frame — found by looking at it. The caption moved under the photo
  as a `figcaption`, where a caption belongs.

**Deferred**:

- A minigame. "Cat Sweeper" was drawn in the design and is the one desktop item
  that needs real logic rather than content.

---

## The browser gets a homepage, posts, tags and a 90s URL scheme

**Date**: 2026-08-27

**What was done**:

- **The desktop stopped being the content index.** The rail launches CatNav and
  nothing else; projects, tools and posts all live inside the browser now.
- **CatNav opens a homepage** (`/blog/index.html`): about, projects, favourite
  tools, and the blog feed as a sunken panel down the right.
- **Posts exist.** `types/post.ts` plus one file per post under `data/posts/`,
  barrelled newest-first. Bodies are TSX. Three are seeded, each with a real
  standfirst and opening and a bracketed `[DRAFT — …]` beat to finish.
- **Tags are pages**, not a sidebar filter: `/blog/tags/<tag>.html`, with counts
  derived from the posts. `/blog/posts/index.html` is the whole archive.
- **The URL scheme is a directory per kind with a trailing `.html`**, defined
  once in `routing/blogPaths.ts` alongside the parser that reads it back.
- **`Window` grew a `Tile`-based letter fallback** — extracted from
  `DesktopIcon`, now shared with the homepage's project rows and tool cards.
- **`Button` no longer takes an anchor's semantics** when given `render`.

**Key decisions**:

- **Tabs are paths, not slugs.** A tab can be a post, a tag, a project, a tool or
  the archive; a path already says which, and the flat slug namespace it replaces
  could silently resolve a post and a project with the same title to whichever
  list was searched first.
- **One splat route, `blog/*`, read back with `parseBlogPath`** rather than a
  route per kind, so the scheme is defined in exactly one place. `blogPathFor` is
  its inverse, and the route canonicalises through it — so `/blog/tags/music` and
  `/blog/tags/music.html` are one tab, displayed with the extension.
- **`/blog/<slug>` still resolves.** `projects.ts` publishes a link to
  `/blog/photobroom`, so flat slugs redirect to whichever directory now holds
  them. Covered by a test naming that reason.
- **An unrecognised blog path lands on the desktop**, not back at the tent — a
  gentler 404 that keeps the visitor inside CatOS.
- **`Modal`'s popup now sets `font-family` as well as `color`.** Base UI portals
  it to `<body>`, outside `BrandProvider`'s wrapper, so it inherited the
  campsite's Courier New. `<Text>` was unaffected because it sets its own family;
  raw markup a caller passes in was not, which is what a post body is.
- **`Button` with `render` bypasses Base UI's Button entirely.** Base UI's job
  there is to make a _non_-button act like one, and it does that by stamping
  `role="button"` on what it is given — stripping an anchor of the link semantics
  a reader needs, to replace keyboard behaviour the anchor already had. Setting
  `nativeButton={false}` makes that worse, not better. This also clears the
  console error the planning notes had recorded, including in `OverlayTabBar`.
- **New app UI uses CSS Modules, not inline `style`.** `react/forbid-dom-props`
  is enforced for every app file outside the grandfathered list, and that list is
  meant to shrink. `Tile` exists partly because a per-item colour cannot be
  expressed in an app file under that rule.
- **A feed shows what a post says, not an image.** No post carries a hero image,
  and the projects' `icon` paths are not in the repo, so the letter tile is the
  real presentation rather than a fallback waiting to be replaced.
- **Dates format in UTC.** They are authored as `YYYY-MM-DD`, which parses as UTC
  midnight; formatting locally would show every post a day early west of
  Greenwich.

**Deferred**:

- The desktop's gimmicks — a minesweeper, a stray JPEG opening in Preview, a
  text file, a bin. The `Window` chrome for them is in place; nothing launches
  them yet.
- `data/tags.ts` and `data/posts/index.ts` sort with `.sort()` on a defensive
  copy, which oxlint flags in favour of `toSorted`. That needs the app's TS `lib`
  moved to ES2023, which is a browser-support call worth making deliberately.

---

## Design-system pieces for the CatOS blog: Icon, Card, Tag, and window kinds

**Date**: 2026-08-27

**What was done**:

- **`Icon`** — a closed set of stroked glyphs on a 24-unit viewBox, sized
  `sm`/`md`/`lg` from new `--icon-*` tokens and coloured by `currentColor`.
  Names describe the shape (`globe`, `document`, `cassette`), never a use, so the
  DS stays ignorant of what a caller has behind them. An unlabelled icon is
  `aria-hidden`; `label` promotes it to `role="img"`.
- **`Card`** — a boxy bordered surface: `tone` × `elevation` × `padding`.
- **`Tag`** — a topic label with `selected`, an optional `count`, and `render`.
- **`Window` grew the chrome a non-browser window needs**: `Window.Toolbar`,
  `Window.ToolButton`, `Window.Separator`, `Window.StatusBar`, a `size` axis
  (`sm`/`md`/`lg`) and `Window.Body inset`. The traffic lights, tab close,
  new-tab, address-bar navigation and padlock all draw from `Icon`.
- **`primitives/useRender.ts`** — the Base UI shim that gives `Card` and `Tag`
  a `render` prop without either importing Base UI directly.

**Key decisions**:

- **A window's kind is which subparts it is given, not a `kind` prop.** Tabs plus
  an address bar make a browser; a toolbar plus a status bar make a viewer. This
  keeps one frame component instead of a discriminated union whose arms each want
  different chrome, and it means a new kind of window needs no DS change at all.
- **The window frame scopes the radius tokens to `--radius-none`.** This settles
  the open question of whether `Button` and `Badge` should square off inside
  CatOS. A `shape` variant on each rounded component would have spread one
  decision across three APIs and required every call site to opt in; scoping the
  tokens on `.window` states the rule once — everything inside a window is
  hard-edged — and future components inherit it. `--radius-full` is left alone,
  so genuinely circular things stay circular.
- **`Tag` is parallel to `Badge`, not a variant of it.** The rubric's own answer:
  a Tag is routinely a link and carries a selected state, which is a different
  element and different ARIA, not a different colour.
- **`Card`'s hover and focus affordances key off the rendered element**
  (`.base:is(a, button)`), not an `interactive` prop, so the styling and the
  semantics cannot disagree.
- **`elevation` moves border weight and hard shadow together** rather than
  exposing them as two axes — a 1px border under a 4px drop shadow never reads as
  one object.
- **`Window.Toolbar` deliberately does not claim `role="toolbar"`.** That role
  promises arrow-key navigation between its controls, which it does not
  implement; each button is tabbable instead. Covered by a test so the role
  cannot be added without the behaviour.
- **The mockup's eyeballed 10px and 12px paddings snapped to the token scale**
  (`--space-s`, `--space-m`) rather than earning new tokens.

**Deferred**:

- Multiple windows on screen at once. The design shows a Preview window
  overlapping a text window, but `Window` centres itself in its layer, so two
  would stack exactly. Needs a placement or window-manager concern.
- A bevelled 90s `Button` face. Scoping the radius squares the corners, but the
  mockup's in-window buttons also carry a 1px border and `--shadow-bevel-out`,
  which `Button`'s `subtle` variant does not.

---

## Notes dropped from the tab bar; URL-hold mechanism tried and reverted

**Date**: 2026-08-27

**What was done**:

- **The tab bar promotes only the blog and the music.** `OverlayLink` gained
  `inTabBar`; the notepad is marked `false` rather than removed from
  `OVERLAY_LINKS`, because the notepad object in the tent resolves its route
  through that same table via `linkFor("notepad")`. It stays openable by its
  object and by `/notes`.
- **The laptop's logo sits on the screen panel.** Its position is now derived
  from `laptop.glb`: the screen sub-node carries a ~100x scale and a
  180-degree Y rotation, giving a panel of x -15.2..15.2, y 0.46..20.56 with its
  front face at z -9.89. The logo takes that centre.
- **The URL hold stayed a timer.** An attempt to commit on the GSAP flight's
  `onComplete` was merged and then reverted; the abandoned-flight cancellation it
  introduced was kept.

**Key decisions**:

- **Committing the URL on animation completion does not work here, and the
  reason is worth keeping.** For the completion signal to ever be the one that
  fires, the fallback deadline has to sit clear of the animation, so it went
  900ms to 1600ms. But the objects animate inside the Canvas off
  `requestAnimationFrame`, which a hidden tab pauses outright — measured at 0
  ticks per second — so a flight can simply never report. The deadline therefore
  did all the work, 700ms slower than the timer it replaced. Anyone reaching for
  this again needs a completion source that fires without rAF, not a longer
  deadline.
- **A flight that is abandoned no longer lands its URL.** Clicking the laptop and
  then the notepad used to fire the laptop's `navigate("/blog")` a second later,
  over the top of `/notes`.
- **The logo's placement is a derived constant, not a runtime measurement.** The
  runtime `Box3` version was the original source of the icon vanishing: it wrote
  to a ref, which schedules no render, so the seeded position is what actually
  drew and the measured value only took effect when an unrelated re-render
  followed. Moving the seed to state made the measured value win every time.
- **Depth reads as horizontal drift on this model.** `REST_ROT` turns the group
  54 degrees about Y, mapping local +Z onto world (0.81, 0, 0.59), so a logo
  floating 8.9 units toward the viewer appears about 7.2 units to the right.
  Worth remembering before nudging x on anything parented to that group.

**Deferred**:

- `Button` and `Badge` keep their rounded brand shape inside the boxy window.
- `Button` logs a Base UI `nativeButton` console error when rendered as a link.

**Why it mattered**: the URL-hold attempt is the useful part of this entry. It
was a reasonable idea, it passed its tests, and it shipped broken because the
tests exercised the emitter directly and never GSAP reaching it. The verification
gap was known and written down at merge time, which is not the same as closed.

## CatOS blog reskinned as a boxy 1990s mock browser

**Date**: 2026-08-27

**What was done**:

- **`Window` became a compound mock browser.** It was a single-purpose macOS
  panel taking `title`/`onClose`/`size`; it is now composed from
  `Window.TitleBar`, `Window.Tabs` + `Window.Tab` + `Window.NewTab`,
  `Window.AddressBar` and `Window.Body`. Square corners, a 2px border and a hard
  offset shadow; the traffic lights are squared off but stay left, in brand
  red/amber/green.
- **The blog's windows carry a real address.** `Window.AddressBar` shows the
  route the window is on, prefixed with the canonical public origin so the chrome
  reads the same on localhost as in production.
- **Posts open in tabs.** `sceneStore.openPostSlugs` holds the strip; the URL
  still names only the active tab. Selecting, closing and neighbour-focus are all
  navigations, so every tab stays a shareable link.
- **The window floats instead of dimming.** Dropping the modal backdrop is what
  lets a second tab be opened by clicking another desktop icon. The desktop icons
  moved into a left-hand rail so a centred window cannot cover them.
- **The desktop shell went 90s too** — opaque menu bar with a hard rule, a square
  bevelled dock tray, square icon tiles with an inverted-block selection.
- **New token families**: `--shadow-hard-1..3` (solid offset, no blur) and
  `--shadow-bevel-{out,in}` (raised/recessed edges), plus
  `--brand-control-{close,minimise,maximise,glyph}` so the traffic lights stopped
  being hardcoded macOS hexes.

**Key decisions**:

- **The URL names the active tab; the strip is session state.** Putting the whole
  strip in the URL would have made every shared link carry a stranger's open
  tabs. A deep link to `/blog/:slug` opens exactly that one tab.
- **The browsing session lasts as long as the visitor is inside CatOS.** Bare
  `/blog` shows the desktop with the strip intact — the desktop _is_ CatOS's
  new-tab page, which is what `Window.NewTab` navigates to. Leaving the laptop
  ends the session; the red light ends it explicitly.
- **One window size, whatever the page.** The old `size="md" | "page"` prop was
  dropped: a strip of tabs whose frame resized as you switched between them
  looked broken, and a real browser window does not resize to its content.
- **Controls with no handler render inert, not dead.** A traffic light without a
  handler is a `<span>`, not a `<button>`, and a nav arrow renders `disabled`, so
  nothing announces itself to a screen reader as a control that does nothing.
  Forward is therefore permanently disabled, and Back is enabled only when the
  router actually has history behind it — a Back that left the site would break
  the illusion harder than a greyed-out one.
- **Reload genuinely reloads.** The body is re-keyed on a counter, so the control
  remounts the page rather than being decoration.
- **Tab-strip lifecycle is tested where it lives.** `applyOverlayState` owns
  route→strip syncing (`routing/overlays.test.ts`); the overlay owns _navigating_
  (`LaptopScreenOverlay.test.tsx` asserts the resulting path). An earlier test
  that asserted store state after a click failed for the right reason — the
  component was never responsible for it.

**Deferred**:

- Buttons and badges _inside_ a window keep their rounded brand shape. Squaring
  them off would touch `Button`/`Badge`, which are used well outside the desktop
  context, so it wants its own decision.
- `Button` logs a Base UI `nativeButton` warning whenever it renders as a link
  (pre-existing, visible on `/blog/photobroom`).

**Why it mattered**: the blog already had faux-desktop chrome, but a window with
no address bar and no tabs read as a modal dialog rather than a place you were
browsing. Tabs are what make the URL-per-post structure legible.

## terraform.yml now runs on stacked PRs

**Date**: 2026-08-26

**What was done**:

- **Dropped `branches: [main]` from `terraform.yml`'s `pull_request` trigger.**
  That filter matches a PR's _base_, and this repo uses Graphite, where every PR
  in a stack is based on its parent branch. So stacked `infra/**` changes matched
  nothing and got no `fmt -check`, no `validate` and no plan preview — the first
  Terraform to see them was `apply -auto-approve` after the merge.
- **The plan comment now names what it was computed against.** On a stacked PR
  the plan is still against live infrastructure, so it includes the parent
  branches' unmerged changes; without a note that reads as an unexplained extra
  diff.

**Key decisions**:

- **Removed the filter rather than enumerating branch patterns.** A pattern list
  would need maintaining as branch naming changed, and the safety property does
  not come from the trigger anyway — it comes from the job gates.
- **Left the `push` trigger restricted to main.** Combined with the `apply` job's
  existing `github.event_name == 'push' && github.ref == 'refs/heads/main'`
  condition, a feature branch can still only reach `validate` and the read-only
  `plan`. Verified both gates, plus the `plan` job's same-repo condition that
  keeps fork PRs away from credentials, are untouched.

**Why it mattered**: found the practical way — the five PRs that scoped this
account's IAM policies (#66–#70) all skipped the workflow entirely, while #72,
a single PR based on main, got the full check. The stack that most needed a plan
preview was the one that could not get one.

## DNS cleanup — www now works, orphaned hosted zone removed

**Date**: 2026-08-26

**What was done**:

- **`www.jordanscamp.site` now resolves.** It previously returned NXDOMAIN: the
  only `www` record anywhere in the account was a stale CNAME to
  `TheDuckGoesQuark.github.io`, sitting in a hosted zone nothing delegated to.
  Added as a CNAME to the apex in `infra/route53.tf`, with Caddy issuing a 301 to
  the apex (`infra/Caddyfile` plus the bootstrap copy in
  `infra/templates/user_data.sh`).
- **Deleted the orphaned `jordanscamp.site` hosted zone `Z0321657TI5MQR8EEVXL`.**
  It was created automatically by Route53 Registrar at domain registration
  (22 Feb 2026) and still held the pre-Terraform GitHub Pages configuration —
  `A` to `185.199.108-111.153`, `AAAA` to `2606:50c0:800x::153`, and the `www`
  CNAME. Terraform later built its own zone for the same domain and the
  registrar's delegation was repointed, leaving this one stranded.

**Key decisions**:

- **Redirect www to the apex rather than serving both.** Two hostnames serving
  the same content gives every page two addresses, which splits search ranking
  and double-counts analytics. One line in `infra/Caddyfile` to reverse.
- **A CNAME for www, not a second A record**, so exactly one record decides where
  the domain points. If the apex ever stops being a bare IP, www follows.
- **Verified the orphan by delegation set, not by name or record count**, which
  is what made it safe: the registrar's four nameservers matched the live zone
  and none of the orphan's. Counting records would have picked the wrong one —
  the dead zone held 5 (GitHub Pages needs A + AAAA + www) against the live
  zone's 3.

**Deferred**:

- `terraform.yml` still does not run on stacked PRs — see TODO.md. Ironically the
  www change, being a single PR based on `main`, is the only infra change in this
  sequence that got a real CI plan.

## Account isolation — scope the Terraform apply role away from CatMap

**Date**: 2026-08-26

**What was done**:

- **Every `Resource = "*"` in the Terraform apply role narrowed** (`infra/iam.tf`,
  `aws_iam_role_policy.github_terraform_resources`). This role shares AWS account
  `477395207022` with an unrelated project, CatMap, whose VPC, subnet, security
  group, internet gateway and route table went live during this work. Before the
  change the role could terminate their instance, delete their network, rewrite
  `catmaps.me`, drop their log groups and delete their buckets.
- **Route53** — mutating actions (`ChangeResourceRecordSets`,
  `ChangeTagsForResource`) scoped to `aws_route53_zone.main.zone_id`; reads left
  on `"*"`; `route53:CreateHostedZone` deleted outright (unscopable, and no
  legitimate caller now the zone exists and is protected).
- **CloudWatch Logs** — scoped to the `jordanscamp-prod/*` prefix in both ARN
  forms (bare and `:*`-suffixed — AWS's canonical ARN uses the suffix,
  Terraform's state stores the bare form). `logs:DescribeLogGroups` split out
  and left on `"*"`; it is the enumeration call and supports no resource scope.
- **S3** — scoped to `arn:aws:s3:::jordanscamp-*` (+ `/*`), covering the deploy
  and state buckets while excluding `catmap-*`.
- **EC2/VPC** — one statement of eleven wildcards became seven statements:
  reads unconditioned; mutations on existing resources gated on
  `aws:ResourceTag/Project`; creates gated on `aws:RequestTag/Project`; network
  interfaces gated on `ec2:Vpc`; `RunInstances` split three ways for its
  sub-resource authorisation; and `ec2:CreateTags` gated on `ec2:CreateAction`.
- **Lifecycle guardrails** (`infra/ec2.tf`, `infra/route53.tf`) — `ami` pinned
  via `ignore_changes` so an unrelated `infra/**` merge stops replacing the web
  server, and `prevent_destroy` on the Elastic IP and the hosted zone.
- **Verified, not assumed.** Each step was applied from the laptop and checked
  with `aws iam simulate-principal-policy` before the next began: every negative
  check `implicitDeny`, every positive control `allowed`, site still 200.

**Key decisions**:

- **Tags are the boundary**, which is why `ec2:CreateTags` needed the
  `ec2:CreateAction` gate more urgently than any `Delete*` needed its tag
  condition — authority to tag arbitrary resources is authority to move the
  boundary.
- **`ec2:Vpc` rather than a tag for network interfaces.** The provider does not
  tag ENIs (verified: `eni-0a9713ee64a568cd2` has an empty tag set), so a
  `Project` condition would have denied this project's own instance rebuild.
- **EC2 actions enumerated, not wildcarded.** `ec2:*Instance*` spans both
  `RunInstances` (needs `aws:RequestTag`) and `TerminateInstances` (needs
  `aws:ResourceTag`), so no single condition can be correct for it.
- **S3 kept as a prefix rather than the two bucket ARNs.** The residual
  capability is confined to this project's own namespace, and enumerating would
  reintroduce the bootstrap deadlock on every future bucket.
- **AMI pin first**, so that every subsequent plan showed only the IAM diff.

**Deferred**:

- The orphaned `jordanscamp.site` hosted zone `Z0321657TI5MQR8EEVXL` (5 records
  against the live zone's 3). Irreversible, not in Terraform state, so left for
  a deliberate manual decision — see TODO.md.
- `RunInstances` grants are verified only by simulation. The role's trust policy
  admits GitHub OIDC only, so it cannot be assumed locally to test for real, and
  with the AMI pinned a normal apply never exercises those paths.
- The shared GitHub OIDC provider arrangement from #64 is unchanged by design.

## Brand design system, shareable blog routes, and scene accessibility

**Date**: 2026-07-06

**What was done**:

- **New `packages/design-system` (`@jordanscamp/ds`)** — the first `packages/*`, a Mantine 9 + Storybook 10 personal-brand DS. Twilight/dusk palette + amber accent (lantern `#ffb347`), Nunito (bundled via `@fontsource`), chunky radii, tactile shadows, springy micro-motion. Layered `primitives → components → patterns` with a strict authoring rubric in its `CLAUDE.md` (adapted from citrus2). Components: `BlogLayout`, `PostCard`, `Article`, `Tag`, `NightShiftToggle` (each with stories + tests). Consumed as TS source across the workspace.
- **Night shift** — `BrandProvider` takes a `warmth` (0–1) that drives `--brand-*` surface tokens via `color-mix` (pure CSS, continuous). campsite's `BrandRoot` feeds it `getNightFactor(progress)` (quantised to 0.02), so the blog warms with the in-app time-of-day and the time-arc scrubber warms it live. A "⚙ Blog" settings menu in CatOS toggles it (persisted `sessionStore.nightShiftEnabled`) plus light/dark.
- **Shareable routes** (react-router-dom 7) — `/` scene, `/home` blog, `/home/:slug` open post, `/notes`, `/music`. `RouteSync` is the single URL⇄store bridge (drives existing overlay flags + `sceneStore.activePostSlug`); pure mapping in `routing/paths.ts` (unit-tested). Deep links skip the welcome intro. The CatOS project window now renders through DS `Article`; project slugs are derived from titles (`data/slug.ts`, no denormalisation).
- **Accessibility** — single `data/interactables.ts` registry (kills the 3-way id duplication) feeding the keyboard toolbar; `aria-live` announcer ("Blog opened" …); "Skip to blog" link; informational-only objects (moka pot, Scarlett) no longer fire dead activations and carry `aria-description`; `role="dialog"`/`aria-modal`/`aria-label` on all three overlays; camera GSAP transitions honour `prefers-reduced-motion`.
- **Repo linting** — adopted oxlint + oxfmt + dependency-cruiser (translated from citrus2). Enforces DS domain-agnosticism (no `apps/**`/router/zustand/three imports), barrel-only DS consumption, Mantine-only-in-`primitives/` chokepoint, and a `style` escape-hatch ban (legacy campsite/photobroom exempt as tracked tech-debt). One-time repo format applied.

**Key decisions**:

- Night-shift warms our own `--brand-*` tokens only; warming Mantine's palette via `cssVariablesResolver` is left as a documented spike in the DS README.
- Extended `projects` with `slug`/`tags` (derived slug) rather than a parallel `posts.ts`, keeping titles the single source of truth.
- The `style`-ban is off for the two existing bespoke apps (a 3D art piece and a shadow-root overlay) — a guardrail for future feature code, not a legacy purge.

**Deferred**:

- Mantine `FocusTrap` + return-focus inside the bespoke overlays (they have their own keyboard handlers; roles/aria added, trap left for later).
- Warming the full Mantine palette with night-shift (spike).
- Migrating photobroom onto DS components (it took the React 19 + Mantine 9 bump only).

---

## Monorepo upgrade to React 19 + removal of Digital Twins

**Date**: 2026-07-06

**What was done**:

- **React 19 across the workspace.** campsite → React 19 + `@react-three/fiber` v9 (`@react-three/drei` v10, `@react-three/test-renderer` v9); the only code change needed was a `useRef(undefined)` initial-argument fix in `InteractiveObject.tsx` (React 19 tightened `useRef`). photobroom → React 19 + Mantine 9. React pinned to `~19.2` — the only range satisfying both Mantine 9 (`^19.2.0`) and R3F v9 (`>=19 <19.3`).
- **Deleted `apps/digitaltwins`** (a vibe-coded MVP) and its whole footprint: the Route53 A record + Caddy vhost + EC2 bootstrap block (`infra/{route53,main,ec2}.tf`, `Caddyfile`, `templates/user_data.sh`), the `build-digitaltwins` CI job + deploy/restore steps (`deploy.yml`, `infra-control.yml`), root `package.json` scripts, and docs. Removing the DNS record requires a `terraform apply`.

**Key decisions**:

- Chose Mantine 9 (React-19-only) over staying on Mantine 8, accepting the R3F v9 scene migration — which turned out near-trivial since campsite uses only standard R3F intrinsics (no `extend`/custom shaders/JSX augmentation).
- Prerequisite step for the new `packages/design-system` (`@jordanscamp/ds`) which requires React 19.

**Deferred**:

- Photobroom adopts the React 19 + Mantine 9 bump only; migrating it onto the shared DS _components_ is later.

---

## PhotoBroom — in-page overlay for sweeping Google Photos into the bin

**Date**: 2026-06-29

**What was done**:

Rebuilt PhotoBroom into a single in-page **overlay** on `photos.google.com` with **multi-select bulk delete**, replacing an earlier (closed-PR) two-tab design that paired a hosted web app with an extension bridge and deleted photos one at a time.

- **Overlay** (`apps/photobroom/src/overlay/`): React + framer-motion bundled to a single IIFE content script (`vite.overlay.config.ts` → `extensions/photobroom/overlay.js`), mounted in a shadow root so its styles are isolated from Google's page. Desktop keyboard-driven review (← bin / → keep / ↑ skip / ⌫ undo) over a near-fullscreen photo, with a prominent **Stop** that aborts any in-progress scan/select/delete. Reuses the existing `sweepSlice` state machine.
- **Page model** (`gphotos.ts`): all Google-Photos-specific selectors live in one documented `SELECTORS` block; reads the grid directly (native thumbnails), scrolls the real inner container (fixes "only the first date section loaded"), associates each cell's checkbox by its shared `aria-label`, then drives Google's native multi-select + bulk "Move to bin" + confirm. `inspectPage()` health check included.
- **Tests**: `gphotos.test.ts` imports the real module and asserts the selector contract against fixtures mirroring observed markup (caught a real cross-cell checkbox bug).
- **Landing page**: replaced the obsolete web-app flow with a Mantine install/usage/how-it-works page for `photobroom.jordanscamp.site`; removed orphaned `pages/`, `components/`, `hooks/`, `store/store.ts`, `api/`.
- Added PhotoBroom to the campsite projects list.

**Key decisions**:

- **In-page overlay, not iframe or two tabs.** Embedding Google Photos in an iframe is blocked by frame-ancestors headers and would log out under third-party-cookie partitioning; an overlay is first-party on the page, so login, native thumbnails, and same-origin DOM access all just work.
- **Drive Google's own multi-select** rather than per-photo navigation — one confirmation, much faster, stays on the results page.
- **Centralised selectors + contract tests** so a Google DOM change is a single-spot fix, caught early.
- **Not for the Chrome Web Store** — automating Google's UI breaches their ToS; it's a personal, load-unpacked tool. "Move to bin" is reversible for 60 days, keeping the blast radius small.

**Deferred**:

- Report which photos failed to bin (e.g. shared/partner items) instead of skipping silently.
- Surface the `inspectPage()` health check in the UI as a "layout may have changed" warning.
- Shrink/code-split the ~290KB overlay bundle.

---

## Cost cleanup — remove workout app & tear down the orphaned backend/RDS

**Date**: 2026-05-28

**What was done**:

- Removed the workout app entirely (`apps/workout/`, root workspace scripts, CI build/deploy steps, Caddy site, Route53 record). Decision: not moving forward with it — a spreadsheet is sufficient.
- Verified `campsite` and `digitaltwins` are pure static SPAs (no API calls, no auth). The Django backend's only consumer was the workout app, so after removal the entire backend stack was orphaned.
- Deleted the Django backend (`backend/`) outright — clean slate; a future backend will be built fresh, likely in a more type-safe language.
- Terraform teardown of orphaned, cost-bearing resources: RDS PostgreSQL (`rds.tf`), ECR (`ecr.tf`), Secrets Manager (`secrets.tf`), the RDS security group, the two RDS-only data subnets, the `web` CloudWatch log group, and the `api`/`workout` Route53 records. Trimmed the EC2/GitHub-Actions IAM policies (ECR + Secrets) and DB-related variables/outputs.
- Simplified `infra/templates/user_data.sh`, `infra/Caddyfile`, `deploy.yml`, `ci.yml`, and `infra-control.yml` to a static-only flow (Caddy serves three static sites; no Docker containers, migrations, or `:8000` health check). Docker + Compose remain installed on EC2 so a backend can be added later as a drop-in compose file.

**Key decisions**:

- **Cheapest DB is no DB.** The owner asked whether DynamoDB or a serverless DB would be cheaper than always-on RDS. Since nothing uses the database after the workout app is gone, the cost win is simply removing RDS — no migration needed. DynamoDB was also a poor fit for the relational Django/ORM/auth code that existed.
- **Keep EC2, not full serverless.** The owner values a simple on-ramp for a future DB-backed backend (and wants to experiment with type-safe languages). Keeping the EC2 box + Docker makes that trivial and keeps a future co-located Postgres free, rather than moving to S3/CloudFront + Lambda/DynamoDB.
- **Kept `photobroom`** as a deployed static stub to be built later.
- **No DB backups** configured (there is no DB).

**Deferred / follow-up**:

- Operational teardown of live AWS resources must follow the ordering notes (flip RDS `deletion_protection`/`skip_final_snapshot` before destroy; set ECR `force_delete` before removing the repo; the running EC2 box is updated via the deploy workflow, not by the `user_data` edit).
- When PhotoBroom needs a backend, follow "Adding a backend later" in `docs/architecture.md`.

---

## PhotoBroom — project scaffolding & multi-site wiring

**Date**: 2026-03-27

**What was done**:

Infrastructure:

- Added `photobroom.jordanscamp.site` subdomain: Route53 A record, Caddyfile site block, EC2 templatefile vars + CORS origins, user_data.sh (mkdir, S3 deploy, Caddyfile template)

Backend:

- Created `backend/apps/photobroom/` Django app (empty models, serializers, views, URLs, admin, migrations)
- Registered in `INSTALLED_APPS` and wired URLs at `/api/photobroom/`

Frontend:

- Created `apps/photobroom/` — React + Vite + TypeScript + Mantine (dark theme, orange accent)
- RTK Query setup with codegen config (filtering `/api/photobroom/` + `/api/auth/`)
- Redux store with auth slice + redux-persist (IndexedDB)
- AppShell with header, placeholder Home page, BrowserRouter
- Root workspace scripts: dev/build/test:photobroom

CI/CD:

- Added `build-photobroom` job in deploy.yml (parallel frontend build)
- Wired artifact download, S3 upload, and SSM extract in deploy job

Claude Code:

- Created `.claude/skills/new-site.md` — reusable skill documenting the full multi-site scaffold process (infra, backend, frontend, CI/CD, API codegen pattern)

**Key decisions**:

- Followed workout app pattern for API-backed setup (RTK Query + codegen + auth slice + IDB persist)
- Followed digitaltwins pattern for app shell (Mantine AppShell + simple header + BrowserRouter)
- No offline middleware yet (can be added when needed, unlike workout which needed it from day one)
- No Google OAuth provider wrapper (can be added later if needed)
- Skill file created first, then used as the guide for scaffolding

**Deferred**:

- Domain models, serializers, views (no features yet — just the skeleton)
- Photo upload/storage implementation
- OpenAPI schema generation (no endpoints to document yet)

---

## Workout tracker — guided workout UX: progress bar, postpone, dashboard charts

**Date**: 2026-03-20

**What was done**:

Frontend — Guided Workout (`GuidedWorkout.tsx`):

- **Progress bar**: workout-spanning progress indicator at top of guided flow showing percentage complete, current exercise label, and "Next: {exercise}" preview. Tracks warm-ups done + sets completed across all exercises.
- **Postpone button**: "Postpone — someone's using this" button on exercise screen. Swaps current exercise with the next one in the queue (not move-to-end). Only shown when there's a next exercise available. Resets set index on swap.

Frontend — Dashboard (`Dashboard.tsx`):

- Replaced boring stat cards with two progress charts using `@mantine/charts` (Recharts wrapper)
- **Session Volume bar chart**: orange bars showing total weight moved per session (reps x kg)
- **Weight Progression line chart**: multi-series line chart with per-exercise color coding, exercise selector dropdown, monotone curves
- `formatDate` helper for readable date labels (e.g. "20 Mar")
- Fallback message when no chart data yet

Backend — Dashboard charts endpoint (`views.py`):

- Added `GET /api/workout/dashboard/charts/` action on `DashboardView`
- `volume_per_session`: sum of (reps \* weight) for completed working sets per session
- `weight_per_exercise`: max working weight per exercise per completed session
- OpenAPI schema regenerated, RTK Query hooks regenerated (`useWorkoutDashboardChartsRetrieveQuery`)

Infrastructure:

- Added `@mantine/charts` and `recharts@2` dependencies
- Imported `@mantine/charts/styles.css` in `main.tsx`
- Fixed stale RTK Query cache bug: removed `baseApi.reducerPath` from redux-persist whitelist (API cache was persisted in IndexedDB, causing new endpoints to get stuck in pending state)

**Key decisions**:

- Postpone swaps with next exercise (not move-to-end) — simpler, predictable behavior per user preference
- Charts use `@mantine/charts` (Mantine's Recharts wrapper) for consistency with design system
- API cache no longer persisted in IndexedDB — it refetches on mount anyway, and stale persisted state was causing new query endpoints to break
- Volume chart uses bar chart (good for comparing days), weight progression uses line chart (good for seeing trends/plateaus)

**Deferred**:

- Dashboard date range filtering → Phase 4
- Better handling of multiple sessions on the same date → Phase 4

---

## Workout tracker — guided workout flow with tailored warm-ups

**Date**: 2026-03-20

**What was done**:

Backend:

- Added `MuscleGroup` model (9 groups: lats, biceps, chest, triceps, shoulders, forearms, core, legs, general)
- Added `WarmUpExercise` model with M2M to `MuscleGroup` and `duration_seconds` field
- Added `muscle_groups` M2M field to `Exercise` model
- Added `is_warmup` and `warmup_duration_seconds` fields to `SessionExercise`
- Created `warmups.py` — warm-up selection algorithm: collects muscle groups from today's exercises, queries `WarmUpExercise` records targeting those groups, annotates by coverage count, returns up to 5
- Updated session `generate` action to call `select_warmups()` and insert warm-up `SessionExercise` records before main exercises
- Updated `complete` action to filter `is_warmup=False` for progression evaluation
- Seeded 12 warm-up exercises (Arm Circles, Shoulder Dislocates, Dead Hang, Scapular Pull-ups, Cat-Cow Stretch, Inchworms, Downward Dog, Wrist Circles, Push-up Plus, Leg Swings, Hip Circles, Light Jogging) with muscle group mappings
- Assigned muscle groups to all existing seeded exercises
- Updated `copy_defaults_to_user()` to copy muscle group assignments

Frontend:

- **Audio module** (`audio/audioContext.ts`, `audio/sounds.ts`) — Web Audio API singleton with 4 sound functions: `playCountdownBeep` (880Hz), `playGoSound` (880→1320Hz ascending), `playTimerWarning` (660Hz gentle), `playCompleteSound` (two-tone chime)
- **Timer hook** (`hooks/useTimer.ts`) — countdown timer with audio integration, plays warning beep in last 5 seconds, returns `{ remaining, isActive, progress, start, pause, skip }`
- **GuidedWorkout page** (`pages/GuidedWorkout.tsx`) — full-screen overlay at `/workout/:id/guided` with state machine via `useReducer`:
  - **Countdown phase**: 3, 2, 1, GO! with audio beeps
  - **Warm-up phase**: exercise name + RingProgress timer, auto-transitions between warm-ups, skip button
  - **Exercise phase**: set-by-set logging with typed inputs (reps/weight, reps only, duration, distance), type selector, "Log Set" saves via PATCH
  - **Rest phase**: RingProgress countdown with "Skip Rest" button, shows next exercise name
  - **Complete phase**: summary with completion chime
- Dashboard `handleStartWorkout` now navigates to `/workout/:id/guided`
- "Exit to Log View" button on guided flow navigates to `/workout/:id` (unguided LogWorkout)
- Both modes available: guided interactive mode for live workouts, log mode for editing data after the fact

**Key decisions**:

- Muscle groups modelled as separate model (not enum) for extensibility
- Warm-up selection uses annotation/ordering rather than manual scoring — leverages Django ORM for efficient coverage-based ranking
- Guided workout uses `useReducer` for phase transitions + `useState` for exercise/set indices — reducer handles phase logic, local state handles mutable exercise data
- Audio uses Web Audio API oscillators (no audio files) for small bundle size and instant playback
- GuidedWorkout is a fixed-position overlay (zIndex 1000) that covers the AppShell, rather than a separate route layout

**Deferred**:

- Exercise demo videos/images in guided workout screens → Phase 4
- Warm-up duration customisation per user → Future

---

## Workout tracker — prefilled sets, warm-up sets within exercises, working weight onboarding

**Date**: 2026-03-20

**What was done**:

Backend:

- Added `warmup_sets_count` and `warmup_start_pct` fields to `LadderNode` — configures how many warm-up sets before working sets and the starting weight percentage
- Added `working_weight` (DecimalField) to `UserNodeProgress` — tracks the user's current working weight for weighted exercises
- Added `is_warmup_set` (BooleanField) to `ExerciseSet` — distinguishes warm-up sets from working sets
- Created `set_generation.py` — generates prefilled ExerciseSet records during session generation:
  - Extracts target reps/sets from ladder criteria
  - Generates warm-up sets with exponential weight curve (`start_pct * (end_pct/start_pct)^(i/(n-1))`) and descending rep curve (~1.8x working reps down to working reps)
  - Rounds weights to nearest 2.5kg with 2.5kg minimum
  - Generates working sets with prefilled reps and working weight
- Updated session `generate` action to call `generate_sets_for_exercise()` for each main exercise
- Updated `complete` action to track max weight from completed working sets and update `UserNodeProgress.working_weight`
- Updated progression engine to exclude warm-up sets (`is_warmup_set=False` filter)
- Fixed session update serializer to preserve `is_warmup` and `warmup_duration_seconds` on PATCH — matches existing exercises by (exercise_id, order) key instead of deleting and recreating
- Seed data: weighted exercises (Weighted Pull-ups, Weighted Chin-ups, Weighted Dips, Weighted Rows) get 2-3 warm-up sets; bodyweight exercises get 0

Frontend:

- GuidedWorkout: warm-up sets show "Warm-up Set N" badge (gray) instead of working set counter; type selector hidden for warm-up sets; `is_warmup_set` propagated in all save/complete payloads
- Ladder detail page: added NumberInput for "Working wt" (kg) on each node card, saves on blur via create/patch UserNodeProgress

**Key decisions**:

- Warm-up set configuration lives on LadderNode (not a separate model) — simple, per-exercise control
- Exponential weight curve (not linear) gives more time at lighter weights, matching standard gym warm-up practice
- Working weight is set during onboarding on ladder detail page, then auto-updated from max logged weight after session completion
- Session update serializer matches exercises by (exercise_id, order) composite key to preserve server-generated read-only fields

**Deferred**:

- Full onboarding flow for initial working weight → Future
- Warm-up set reps curve customisation → Future

---

## Digital Twins — interactive scheduling simulator

**Date**: 2026-03-19

**What was done**:

Simulation engine (`simulation.ts`):

- Pure headless tick-based simulation: 1 tick = 1 minute, 1440 ticks/day
- Task generation with per-queue configurable distributions (size 1-180min, priority 1-5) using Box-Muller transform
- Selector algorithms: round-robin and priority-based
- Executor policies: run-to-completion and time-boxed with configurable cycle length + per-project allocation
- Interruption system: configurable frequency (0-24/day) and cost distribution, cooldown lockout
- Context switching cost: configurable warmup ticks before productive work begins
- Efficiency parameter: ticks of real time per tick of work (1-4×)
- Progress tracking on tasks: preempted tasks retain progress when returned to queue
- Rich metrics snapshot per tick: queue depths, executor state, throughput, context switching, interruption status, oldest task age per queue
- `resampleQueues()` with z-score rescaling: proportionally adjusts task properties when distributions change, preserving relative positions

React visual layer:

- `SimulatorPanel.tsx` — full pipeline visualization: queues → allocation bar → selector → executor → done area
- `TaskChip` — sized by duration (44-120px), star ratings for priority, progress fill (left-to-right color fill as work completes)
- `ExecutorDisplay` — 4 states: working (chip filling up), context switching (orange warmup), interrupted (red countdown), idle
- `DoneArea` — stacked bar showing proportion by project, recently completed chips with glow animation
- `QueueRow` — queue box with overflow count, inline DistributionEditor controls for task size and priority
- `DistributionEditor` — interactive canvas bell curve, drag horizontal=mean, vertical=spread
- `AllocationBar` — vertical stacked bar with draggable segment boundaries for time-boxed allocation
- `useSimulation` hook — play/pause/step/reset/speed, refs for stable interval callbacks, live rescaling on distribution changes
- 7 preset configurations: Balanced day, Open office chaos, Deep work, Structured time-boxing, Fire-fighting day, One big project, Slow & steady

MetricsPanel — 6 canvas charts with axes, gridlines, legends:

- Queue depth per project
- Backlog vs completed (combined)
- Throughput rate (rolling 30-min average, tasks/hr)
- Executor utilisation (rolling % working, interrupted, switching)
- Actual vs target allocation (solid = actual, dashed = target per project)
- Oldest task age per queue

**Key decisions**:

- Pure JS simulation engine with no React dependency — can run headless for batch experiments
- Z-score rescaling instead of random resampling: changing a distribution slider proportionally rescales existing tasks rather than re-rolling random values
- Progress stored on SimTask (not just ExecutorSlot) so preempted tasks show partial fill in queues
- Canvas-based charts with niceStep axis algorithm, rolling averages for smooth throughput/utilisation curves
- CSS border task chips instead of rough.js SVG (rough.js unreliable at small sizes)
- Grid layout with conditional columns (allocation bar only in time-boxed mode)
- Metrics panel scrollable independently with minHeight per chart

**Deferred**:

- Scroll-driven animation engine for storytelling (Phase 1 in plan file)
- Wait time and per-project throughput breakdown charts
- Scrollytelling narrative content

---

## Digital Twins — project scaffolding & scrollytelling framework

**Date**: 2026-03-18

**What was done**:

- Created `apps/digitaltwins/` as a new frontend-only app (Vite + React + Mantine + Framer Motion)
- Set up app shell with BrowserRouter, Mantine dark theme, minimal header
- Built scrollytelling framework: `useScrollyProgress` hook (Intersection Observer), `ScrollySection`, `ScrollyLayout` components
- Wired up placeholder scheduling post with 7 narrative steps and sticky visualization slot
- Home page with blog post index card
- Added root workspace scripts (dev/build/test:digitaltwins)
- Infrastructure: Route53 DNS record, Caddyfile server block, EC2 user_data template, deploy workflow (build + artifact + SSM extract)
- Updated README with Digital Twins in the apps table

**Key decisions**:

- No external scrollytelling library — custom ~30-line hook using Intersection Observer with rootMargin midpoint trigger
- No PWA, Redux, or backend API — frontend-only, simpler than workout app
- Framer Motion for queue animations (to be built)
- Scrollytelling layout: sticky viz fills viewport, narrative sections scroll over with semi-transparent dark cards

**Deferred**:

- Simulation engine (algorithms, task generator, playback) — to be built hands-on
- Narrative content and wording — to be crafted manually
- Interactive controls and metrics panel

---

## Workout tracker — data model & offline sync design (Phase 1 foundation)

**Date**: 2026-03-16

**What was done**:

- Designed and implemented 11 Django models: WorkoutUser, Exercise, Ladder, LadderNode, Criterion, UserNodeProgress, WeeklyPlan, PlanSlot, WorkoutSession, SessionExercise, ExerciseSet
- Created DRF serializers with nested creates (sessions include exercises + sets, plans include slots)
- Created DRF viewsets for all models + Dashboard aggregate view
- Wired URLs under `/api/workout/`
- Added Google OAuth provider config (allauth + `SOCIALACCOUNT_PROVIDERS`)
- Set up Mantine + Storybook design system with dark theme (#0a0612 / #ffb347)
- Set up Redux + RTK Query with OpenAPI codegen pipeline (same pattern as catmaps)
- Set up redux-persist with IndexedDB adapter for offline data persistence
- Built nav shell with bottom navigation and updated routes
- Created `Makefile` for schema generation + API codegen
- Created `docs/planning/design-decisions.md` documenting architecture choices

**Key decisions** (see `docs/planning/design-decisions.md` for full rationale):

- React PWA over React Native
- Mantine + Storybook over Tailwind
- Redux/RTKQ + codegen over Zustand
- redux-persist + IndexedDB for offline (not Dexie)
- WorkoutUser model isolating workout domain from auth
- Typed JSON fields for flexible criteria and exercise set data
- Ladders named by highest exercise (no name field)
- No denormalization — compute from session logs

**Deferred**:

- Equipment/muscle group tracking on exercises → Backlog
- Strava integration → Backlog
- Default ladder seeding from Notion → Phase 3
- Offline mutation queue middleware → Phase 2
- Batch sync endpoint → Phase 2

---

## Workout tracker — core workout flow (Phase 2)

**Date**: 2026-03-17

**What was done**:

Backend:

- Added `POST /api/workout/sessions/generate/` — generates a workout session from the user's active weekly plan for a given date
- `resolve_ladder_exercise()` picks the current exercise from a ladder based on user progress (first unachieved node, or highest if all achieved)
- Enhanced Dashboard endpoint with `today_session` and `today_plan_exercises` fields
- Regenerated OpenAPI schema with new endpoints
- 5 new tests: generate session from plan, from ladder with progression, no plan, no exercises today, dashboard today plan

Frontend:

- **Weekly Plan editor** — full CRUD: create/edit plans with per-day exercise slots. Supports both direct exercise and ladder assignments. Full-screen modal editor with searchable dropdowns.
- **Dashboard** — shows today's planned exercises (from active weekly plan), quick-start workout button, generates session from plan or continues existing one. Stats grid (total sessions, completed, ladders, achievements).
- **Active Workout UI** — set-by-set logging with typed data inputs (reps+weight, reps only, duration, distance). Rest timer with countdown ring. Per-exercise progress bars. Save/Finish controls. Auto-copies last set values when adding new sets.
- **History page** — paginated session list with status badges, tap to review a session.
- **Offline mutation queue** — Redux middleware catches FETCH_ERROR rejections, queues failed mutations in IndexedDB, replays in order when back online. Online/offline detection with auto-replay.
- **Sync status bar** — shows offline badge and pending mutation count in the app shell.
- Updated router with `/workout/:id` route for session-specific workout view.
- Bottom nav active state now matches prefix routes (e.g. `/workout/123` highlights Workout tab).

**Key decisions**:

- Session generation is a POST action on the sessions viewset, not a separate endpoint
- Offline queue uses a separate IndexedDB store from redux-persist to avoid coupling
- Rest timer is per-set (starts automatically after logging a set), with skip option
- Exercise type (reps_weight, duration, etc.) is set per-exercise, not per-set — all sets in an exercise use the same type
- Dashboard response is cast from the codegen array type since inline_serializer produces a ViewSet list action

**Deferred**:

- Batch sync endpoint (`POST /api/workout/sync/`) → Phase 2 remaining
- Rest timer sounds/vibration → Phase 2 remaining
- End-to-end offline workflow testing → Phase 2 remaining

---

## Workout tracker — ladders & progression (Phase 3)

**Date**: 2026-03-17

**What was done**:

Backend:

- Created `progression.py` — criterion evaluation engine that checks session logs against ladder node criteria
  - `evaluate_criterion()` dispatches to type-specific checkers: `_check_min_reps_sets`, `_check_min_weight`, `_check_sustained_sessions`, `_check_min_duration`
  - `check_node_progress()` evaluates all criteria on a node, returns achievement status
  - `update_user_progress()` persists achievement to `UserNodeProgress` when all criteria met
- Added `GET /api/workout/ladder-nodes/{id}/check-progress/` — check progression status for a single node
- Added `GET /api/workout/ladders/{id}/progress/` — ladder-wide progress for all nodes
- Added `POST /api/workout/sessions/{id}/complete/` — completes session and auto-evaluates ladder progression for any ladder-linked exercises
- 12 new tests: criterion evaluation (min_reps_sets met/not met, min_weight, sustained_sessions met/not met, min_duration, node progress all met, update_user_progress marks achieved, incomplete session ignored), API tests (check-progress endpoint, ladder progress endpoint, complete session evaluates progression)

Frontend:

- **Ladder list page** — CRUD for ladders with create modal, delete button, click-to-detail navigation. Shows node count badges.
- **Ladder detail page** — tech tree visualization using @xyflow/react with:
  - Custom `LadderTreeNode` component: green (achieved), orange/pulsing (current level), grey (locked)
  - Automatic layout by level grouping with horizontal centering
  - Animated edges for current level, implicit level-based edges when no explicit prerequisites
  - Criteria progress display per node
- **Node management** — add/delete nodes with exercise picker, level selector, prerequisite selection
- **Criterion management** — add criteria to nodes with type-specific param forms (sets+reps, weight, sessions+reps, seconds)
- **Session completion** — "Finish" button now calls the `complete` endpoint which evaluates progression, instead of just patching status
- Added `/ladders/:id` route for ladder detail view
- Regenerated OpenAPI schema and RTKQ hooks with all new endpoints

**Key decisions**:

- Progression evaluation only counts sets from completed sessions (in_progress sessions are ignored)
- The `complete` endpoint both marks the session completed AND evaluates progression in one call, avoiding race conditions
- Tech tree uses implicit level-based edges when no explicit prerequisites are set, giving a sensible default visualization
- Criteria forms are type-specific: each criterion type has its own parameter inputs matching the JSON schema

**Deferred**:

- Advancement notifications (toast/badge when achieved) → Phase 4

---

## Workout tracker — default ladder seeding (Phase 3 completion)

**Date**: 2026-03-17

**What was done**:

Backend:

- Created `seed_default_ladders` management command that seeds all ladder/exercise/plan data from Jordan's Notion
  - 5 ladders: Pull (7 nodes), Chin-up (4 nodes), Push (7 nodes), Row (3 nodes), Carry (5 nodes)
  - 4 standalone exercises: Running, Yoga, Swimming, Parkrun 5k
  - Default weekly plan matching Notion schedule (Mon-Sun with pull/push/run/swim/yoga slots)
  - Each node has a criterion (min_reps_sets or min_duration) matching the Notion "Target" column
  - Prerequisites are linear within each ladder (level 1 → 2 → 3 etc.)
  - Uses a special `_workout_defaults` user to own canonical seed data
  - Idempotent (skips if data exists), supports `--clear` flag for re-seeding
- Extended `create_workout_user` signal to call `copy_defaults_to_user()` on new user creation
  - Copies all exercises, ladders (with nodes, criteria, prerequisites), and weekly plan
  - Each user gets independent copies they can freely edit/delete
- 9 new tests (40 total): seed creates correct counts, weekly plan, idempotency, clear+reseed, linear prerequisites, copy to user, independence check, no-seed noop, signal integration

**Key decisions**:

- Seed data owned by a dedicated inactive user (`_workout_defaults`), not tied to any real account
- Copy happens in the existing `post_save` signal — no separate signal needed
- Carry ladder uses `min_duration` criterion (target is time-based: 4x30m, 4x20m) while all others use `min_reps_sets`
- Weekly plan slots reference ladders where applicable (auto-pick current level) and standalone exercises for cardio/yoga
