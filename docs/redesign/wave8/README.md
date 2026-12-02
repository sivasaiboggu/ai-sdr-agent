# Wave 8 redesign: Outreach (ai-sdr-agent)

Video method (`video-method.md`), six prompts in order. Siva gave his
plain-words go-ahead at 15:03 IST, 2 Dec 2026. Built and committed
locally only. Nothing pushed.

## What changed

Outreach had no landing surface, so the stack lands on a new About
page (`/about`, in the nav as About). App screens are untouched and
stay quiet.

- **Baseline (prompt 1).** Current Overview, Chat and Drafts shot at
  1440 and 390 light into `screenshots/before-*.png`. No overflow.
  Baseline tests: backend pytest 95 pass and 3 skipped, frontend
  unit 8 pass, frontend e2e 10 pass, build green, main bundle
  282.33 kB (92.09 kB gzip).
- **Taste (prompt 2).** Classified as software, an AI agent tool.
  The About page is art-directed from the letterpress-studio world:
  left-aligned hero, one hard fact on the first screen, one primary
  action, no purple gradients, no centered-everything hero, no row
  of three identical icon cards.
- **Algorithmic art (prompt 3).** Proof Lines, a seeded flow field of
  thin ink lines bending around one postmark ring. Philosophy in
  `proof-lines-philosophy.md`. Live controls for seed, speed, line
  count and ring color. Chosen seed 7, picked from five proofs shot
  at 1440 (`screenshots/seed-*.png`): seeds 42, 777 and 20261202
  crowd into heavy black masses, 101 leaves a hard dark edge, 7
  keeps the density even and the ring clear. Vanilla canvas 2D in
  the repo stack, not p5 from a CDN: headless Chrome on this VM
  cannot reach external HTTPS, and the page must work offline.
- **Three.js and GSAP (prompt 4).** A wax seal scroll story below
  the hero. One persistent scene, one canvas, scroll as the
  conductor. The seal breathes and takes a new shape for each of
  four steps: face-on, turned with the ring bright, pressed flat,
  back to face-on with the ring large. Text swaps in sync. Desktop
  pins the stage for 1800px with scrub; mobile sticks the canvas
  while the chapters scroll past.
- **Stacked (prompt 5).** All four fixes verified:
  1. Phones pull at most 320 lines (the number shown is the number
     drawn) and the press pauses when the hero leaves the screen
     or the tab hides.
  2. No 3D spin on calm sections: the checks and close sections
     contain no canvas, and the seal only turns with scroll.
  3. Reduced motion keeps one still frame of the first chapter and
     one finished proof, with the full written story readable.
  4. Every section checked at 1440, 768 and 390, light and dark,
     with no overflow (`screenshots/after-about-*.png`).
- **Skill Creator (prompt 6).** Brand skill at
  `~/.agents/skills/ai-sdr-agent-brand/` (palette, fonts, spacing,
  buttons, motion, generative settings with seed 7, 3D scroll
  section, never-do list). Tested by building a short "How replies
  work" page from the skill alone (`screenshots/brand-test-*.png`):
  stamp, proof-sheet figures under the 2px red rule, plain steps,
  dark close block. It reads as Outreach.

## Fixes made while testing

- The seal first rendered grey: the computed `--accent` token is
  oklch and Three.js cannot parse it. The seal uses the Look Sheet
  hexes instead (`#A63A2B` light, `#E08A6D` dark).
- The proof first drew almost nothing: short-lived lines died inside
  the open zone left of the headline. Life is now 380 to 600 steps
  and the sheet is pre-rolled on setup so it starts full.
- Per-segment stroking stalled the page for seconds on a full proof.
  Segments are batched into one path per alpha bucket and stroked
  once per frame.
- Chapter 4 first turned the seal edge-on (2.6 rad) so the ring
  vanished. Turns are now 0, 0.7, 0.9 and 0.15 rad.
- The ground shadow first read as a second grey shape. It is now a
  flat faint ellipse at 0.05 opacity.
- The ring first sat behind the controls on phones. Phones get a
  180px empty band of paper at the hero foot for the ring, and the
  lines stay a softer right-edge texture (0.18 alpha, wider open
  zone) so full-width text stays readable.
- The live press first advanced every line every frame and held the
  headless page near 15fps. It now advances a sixth of the lines
  per frame, round robin, and the seal only re-renders every 100ms
  while settled.

## Tests

After: backend pytest 95 pass and 3 skipped, frontend unit 8 pass,
frontend e2e 10 pass, build green. Main bundle 282.54 kB
(92.14 kB gzip), up 0.21 kB. The About chunk is 660.65 kB
(181.80 kB gzip) and lazy loaded, so it never touches the first
load. The e2e run used a temporary Playwright config on port 4191
because port 4173 is held by another wave-8 worker's preview
server; the temporary config was deleted after the run. The copy
guard test passes with the new copy.

## Screenshots

`docs/redesign/wave8/screenshots/`:

- `before-overview-1440.png`, `before-overview-390.png`,
  `before-chat-1440.png`, `before-chat-390.png`,
  `before-drafts-1440.png`, `before-drafts-390.png`
- `after-about-light-1440.png`, `after-about-light-768.png`,
  `after-about-light-390.png`, and the same three in dark
- `seed-7.png`, `seed-42.png`, `seed-101.png`, `seed-777.png`,
  `seed-20261202.png`
- `scroll-desktop-0.png` to `scroll-desktop-3.png`,
  `scroll-mobile-0.png` to `scroll-mobile-3.png`,
  `scroll-reduced-0.png`
- `hero-390.png`, `brand-test-1440.png`, `brand-test-390.png`

Known capture artifacts, not product bugs: the seal canvas reads
empty in the light fullPage screenshot because Playwright stitches
a pinned WebGL canvas blank; the viewport shots
`scroll-desktop-*.png` show the seal at every chapter. The pinned
section also leaves a long blank stretch in the fullPage image
while the pin distance scrolls; in use the stage stays pinned and
the chapters swap.

## Caveats

- The About page carries two h1 elements: the app PageHeader
  ("About Outreach") and the hero headline. Valid HTML, but a
  heading-order check would prefer one.
- Headless software rendering runs the live page near 15 to 35fps
  on this VM; on real hardware with a GPU both canvases are cheap.
  The first load after a fresh build can take about 9 seconds
  before the hero headline reports visible in Playwright, mostly
  the 660 kB lazy chunk compiling on a slow shared CPU. Later loads
  are fast.
- The brand skill test page (`/tmp/w8-brand-test.html`) is not
  committed. Its figures mirror the demo data on the Overview page.

## Round 2 rework (2 Dec 2026, 17:05 IST redirect)

Siva: use only the four skills kept recently (Taste Skill,
Algorithmic Art, Meng To Three.js and GSAP, Scrolltide AI Studio)
and change the UI completely, best and perfect. This rework
redesigns the app screens too, not just the landing surface.
Same world (letterpress studio, one postmark red), same features,
content, section order and backend. Generative seed kept at 7.

### What changed

- **Shell.** The rail is paper with a postmark ring mark (double
  red ring, twelve ticks) and a 2px red rule under the masthead.
  The active nav entry carries a 3px red bar on its left edge.
  Every page heading opens with a 2px red rule, a small red
  kicker naming the desk (Workspace, Conversation, Review queue)
  and a larger title.
- **Overview.** The dark desk block is split: the call to act on
  the left, the count that decides it set large on the right
  under its own red rule. The four summary figures carry red
  index numbers 01 to 04. The pipeline is a route: one ink line
  down the marks, each step a ring on it, done steps green-ringed,
  the step in progress a filled red ring. The reply sheets carry
  the 2px red proof rule across their top.
- **Chat.** Agent messages are letters with a 2px red left rule.
  The composer is a writing desk on inset paper with a plain line
  saying Enter sends and Shift and Enter adds a line. The company
  suggestions are numbered 01 to 04 in red.
- **Drafts.** The selected draft carries a 3px red left bar. The
  letter has a 40px postmark ring beside its subject. The approval
  footer is an ink block, paper text on dark, brand button kept
  red.
- **About.** The round-1 caveat is fixed: the PageHeader is gone
  and the hero headline is the only h1 on a fresh load. The hero
  is taller (640px at desktop) with a larger headline. A proof
  strip inside the hero shows three real figures under their own
  red rule: 5 min between letters, 60 to 300 words in a letter,
  4 to 5 days until the follow-up. The checks list is numbered
  01 to 06. The seal story gains the Scrolltide route: a thin
  track under the stage fills red as the scroll travels through
  the four steps, with a plain "Step 1 of 4" line above the stage.
- **Seed kept: 7.** Round 1 shot five proofs and 7 kept the
  density even, the ring clear and the headline readable. Nothing
  about the proof changed except the strip now sits on a paper
  slip, so the flow lines never cross the figures.

### Fixes made while testing

- The proof lines first crossed the third proof figure and its
  label ("4 to 5 days", "Until the follow-up"). The strip now
  sits on a paper slip with its own background, and the figures
  step down on phones so nothing wraps mid-figure.
- The after-shot script first counted two h1s on Drafts and on
  About after visiting Chat. That is the app keeping Chat mounted
  in a hidden div so the conversation survives route changes; the
  hidden h1 is outside the accessibility tree. A fresh About
  load has exactly one h1.

### Tests

After: backend pytest 95 pass and 3 skipped, frontend unit 8 pass,
frontend e2e 10 pass, build green. Main bundle 283.10 kB
(92.24 kB gzip). The About chunk is 661.78 kB (182.17 kB gzip)
and lazy loaded. The copy guard test passes with the new copy.

### Screenshots

`docs/redesign/wave8/screenshots/`, round 2 (`r2-` prefix):

- `r2-before-overview/chat/drafts/about-1440/768/390.png`
  (current state before the rework)
- `r2-after-overview/chat/drafts/about-light-1440/768/390.png`,
  plus `r2-after-about-dark-1440/390.png`
- `r2-scroll-desktop-0.png` to `r2-scroll-desktop-3.png`,
  `r2-scroll-mobile-0.png` to `r2-scroll-mobile-3.png`,
  `r2-scroll-reduced-0.png`

Known capture artifacts, not product bugs: the seal canvas reads
empty in the light fullPage screenshot because Playwright stitches
a pinned WebGL canvas blank; the viewport shots
`r2-scroll-desktop-*.png` and `r2-scroll-mobile-*.png` show the
seal at every chapter.
