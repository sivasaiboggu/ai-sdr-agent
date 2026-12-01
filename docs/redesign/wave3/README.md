# Wave 3 redesign: AI SDR Agent

## Identity

A correspondence desk ledger. Kraft paper, dark ink, postmark stamps. Reply
threads read like letters on the desk. Lead queues sort like a clerk re-filing
a tray: rows visibly move to their new place instead of jumping.

This is the third look for this project. Wave 2 was a cool ink-navy ledger.
Wave 3 warms it up: kraft paper instead of blue-grey, one serif face instead
of a grotesque, and stamps instead of dots and pills. Nothing from wave 2
survives by default; every token below is the wave 3 value.

## Palette (exact)

Light mode, the desk in daylight:

- Canvas (page ground): `#EFE7D3` kraft
- Paper (cards, sheets): `#F8F2E4`
- Inset (pressed surfaces, selected rows): `#E9DFC6`
- Ink (headings, body text): `#231C12`
- Muted (secondary text): `#6B5D49`
- Rule (hairlines, dividers): `#D3C5A3`
- Edge (control borders): `#8A7A5E`
- Stamp red (the one accent): `#A63A22`
- On stamp (text on the accent): `#FBF6E9`
- Success (verified, replied): `#2F6B4F`
- Warning (needs approval): `#8A5A12`
- Danger (bounce, error): `#9C2F24`
- Scrim: `rgb(35 28 18 / 60%)`

Dark mode, the desk at night:

- Canvas `#1B150E`, paper `#241C12`, inset `#2F2618`, ink `#F1E8D2`,
  muted `#C3B294`, rule `#4A3D28`, edge `#8A7A5E`, stamp `#E08A6D`,
  on stamp `#2A1409`, success `#8FD3AE`, warning `#EFC27E`,
  danger `#F0A297`.

One accent hue: stamp red. Primary actions are filled stamp red; ink
fills the overview action block and the `primary` button variant. Status
colours are earth tones in the same family and always pair with an icon or a
word, never colour alone. No gradients anywhere. No glass, no glow, no dot
pattern background. The grain texture is a real paper grain image at low
opacity on the canvas only.

Contrast targets: body text 4.5:1 or better, large text 3:1 or better.
Measured pairs are recorded in the Actuals section at the end of this file.

## Typeface

One face: Fraunces, variable weight and optical size, loaded locally from
`@fontsource-variable/fraunces`. It does display, headings, body, tables,
labels and numbers. No second face, no mono face: email addresses and counts
use Fraunces at a smaller size with tabular figures
(`font-variant-numeric: tabular-nums`). Optical sizing is on, so small text
stays readable and large headings keep their old-style character.

Type scale:

- Display (page titles): `clamp(2rem, 3.5vw, 3.25rem)`, weight 600,
  line-height 1.1, tracking -0.02em
- Feature (letter subject, hero line): `clamp(1.5rem, 2.6vw, 2.5rem)`,
  weight 600, line-height 1.15
- Section (panel headings): `clamp(1.125rem, 2vw, 1.375rem)`, weight 650,
  line-height 1.15
- Body: `1rem`, line-height 1.6, measure capped at 68 characters
- Small (labels, meta): `0.8125rem`, weight 550
- Caption: `0.75rem`

Headings use sentence case. No tracked-out capital labels anywhere except
inside a stamp motif, where letterspaced capitals are the point of the
device. No italic word inside a roman heading. No middle-dot meta strings.
No arrows glued to link text.

## Layout language

- Ledger, not cards in cards. One panel depth only: a paper sheet on the
  kraft canvas, separated by a 1px rule. Rows inside a panel are separated
  by hairlines, never by nested boxes.
- Radius scale: sheets 16px, panels 8px, controls 4px. Concentric radii
  on nested elements.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Groups are
  separated by at least twice the gap inside the group.
- The rail on the left is the desk rail: kraft, 208px, navigation entries
  in sentence case with one Lucide icon each, current page marked by an
  inset background and stamp-red text. Company records sit below a rule.
- The top bar is a paper strip with a breadcrumb, search, connection state,
  command trigger and theme switch.
- The overview opens with one dark ink action block (the thing to do next),
  then a ruled summary strip of four real totals, then activity and the
  pipeline side by side.
- Drafts are letters: a review queue on the left, the selected draft as a
  letter sheet on the right, subject as the heading, recipient as the
  address block, body as the letter, approval as the footer. A stamp in
  the letter corner marks the draft state.
- Replies are letters too: each reply is a sheet with sender, company and
  time, subject, snippet, and the next step on a ruled line. The
  classification is a stamp, not a pill.
- Leads are a register table: person, company, email, score, status. On a
  phone the table becomes stacked rows with field labels.
- Chat is a conversation sheet: user messages on inset paper, agent
  messages plain, pipeline beside it.

## Motion and animation plan

Every animation answers a state change. Nothing moves on scroll, nothing
decorative, nothing that shifts layout. All motion uses `transform` and
`opacity` only, with explicit transition properties, never `transition: all`.
Easing is `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Durations: press
feedback 140ms, small popovers 160ms, drawers and sheets 240ms, chart bars
320ms. Buttons press to `scale(0.97)`.

- Lead queue sorting: FLIP motion. When the sort order changes, each row
  is measured, the row slides from its old position to its new one over
  260ms ease-out, then rests. The move is the feedback that the list
  re-filed; the row order is the information.
- Lead drawer: slides in from the right, `translateX(24px)` to 0 plus
  opacity, 240ms ease-out, from the trigger edge. Escape closes it, focus
  returns to the lead name.
- Command palette: scales from 0.98 with opacity, 160ms ease-out,
  origin at the top centre.
- Draft switching: the letter sheet re-enters with a 6px rise and fade,
  200ms ease-out, keyed to the selected draft. The queue selection itself
  is instant.
- Pipeline: the current step mark fills with stamp red; when the step
  changes the mark presses once (`scale(1.06)` to 1, 180ms).
- Activity chart: bars grow once from the baseline with `scaleY`,
  origin bottom, 320ms ease-out, 40ms apart across the seven days.
  The values are the point; the grow shows them arriving.
- Toast: rises 8px with opacity, 200ms ease-out, stays until dismissed
  for errors, 5 seconds otherwise.
- Hover: background colour steps only, 140ms. No card lifts, no image
  zooms, no hover scale on cards.
- `prefers-reduced-motion: reduce` stops all of it: durations collapse to
  0.01ms, the FLIP move, the drawer slide, the bar grow and the letter
  rise all become instant, and nothing stays hidden.

## Detail states

- Empty: plain sentence saying what belongs here and the one next action,
  with a single button. No sparkle, no joke.
- Error: the field or panel names the problem and the fix, in place, with
  `role="alert"` where it is not tied to a control. The submit stays
  enabled until the request starts, then shows its spinner label.
- Loading: flat skeleton blocks in the final layout shape, no shimmer, plus
  a `role="status"` line ending in an ellipsis character.
- Forms: every input has a visible label, `autocomplete` and a meaningful
  name, 16px text on mobile so iOS does not zoom, errors under the field
  with `aria-invalid` and `aria-describedby`, first invalid field focused.
- Tables: tabular figures, truncated emails with the full value reachable,
  sortable by score or name, filterable by verification and company.
- Buttons: one label per action everywhere (`Approve company drafts`,
  `Save draft`, `Review drafts`, `Start a campaign`). Filled stamp red is
  the primary action; filled ink is the secondary `primary` variant, used
  where red would clash, such as the skip link and buttons inside the dark
  ink action block. Ghost is the quiet secondary.
- Focus: 2px stamp-red outline, 2px offset, on `:focus-visible` only.
  Skip link first in tab order. Hit targets 40px desktop, 44px touch.
- Stamps: double border (1px solid plus 1px outline offset 3px), stamp
  red, rotated -2deg, letterspaced capitals, small. Used for draft state
  on the letter, reply classification, and the verified mark in the lead
  drawer. Nowhere else.

## Skills applied

Read first: `~/workspace/design-playbook.md` and
`~/workspace/projects/design-skills-2026-11-29/skills-rules.md` sections 1
to 16. Applied strictly: Uizze slop counts per screen, Anthropic
frontend-design (subject first, one typeface, motion answers action),
Hallmark floor (tokens only, no `transition: all`, `overflow-x: clip`,
focus-visible, reduced motion, no invented metrics, no eyebrow, no
tracked caps outside stamps, no purple-blue gradient, no card in card),
boraoztunc better-* (concentric radii, optical alignment, shadows for
elevation and borders for structure, interruptible transitions, tabular
numbers, semantic colour tokens, space grouping, native elements first,
visible focus, 44px targets, errors that announce, plain verb-first
copy), UI UX Pro Max pre-delivery checklist, Taste house rules (real data
only, one button pair, one radius scale, keyboard and head checks),
Emil motion rules (easing curves, durations, press scale, transform and
opacity only, no `transition: all`), Vercel web and writing guidelines
(active voice, sentence case headings, no banned words, no em dashes),
stop-slop for copy, Impeccable detect (clear P0 and P1), Unslop
detector (33 rules, clear findings), interface-design review order
(accessibility, layout, writing, typography, colours, UI).

Not applied, with reason:

- scroll-world: paid backends, needs Siva's approval and budget. Not run.
- ThinkUI: needs Siva's account key. Not run.
- Stitch MCP: not configured. Not run.
- Uizze paid reference library: not bought, Siva's call. Not used.
- Diagram Design / Archify: no diagrams ship in this app surface.
- Frontend Slides: no slide deck in this project.

## Logic

Logic stays intact. No behaviour changes except the lead-row sort
animation, which is presentation only. If a logic defect turns up, it gets
a regression test that fails on the base before the fix.

## Tests

- Frontend unit: `npm test` in `frontend/` (8 passing on base).
- Frontend e2e: `npm run test:e2e` in `frontend/` (10 green on base).
- Backend: `python -m pytest tests/` from the repo root. One known
  pre-existing failure on base,
  `test_default_resume_path_resolves_to_a_real_file`, fails only because
  the checkout has no `Sivasai_Boggu_Resume.pdf`. Left as reported.
- Build: `npm run build` in `frontend/` must be green before pushing.

## Screenshots

Every screen at 1440 and 390, before and after where the layout changed,
under `docs/redesign/wave3/screenshots/`. Local only; PNGs never go through
the text-only snapshot push.

## Actuals

Finished 1 Dec 2026. Base head was `e622c04`; the wave 3 work landed as
one direct commit to main (no pull request, per Siva's standing rule for
his own projects). New main head is recorded at the end of this section.

### Tests (all run in this checkout)

- Frontend build (`npm run build`): green.
- Frontend unit (`npm test`): 8 passing, 0 failing.
- Frontend e2e (`npm run test:e2e`, 10 tests): 10 passing. One fix was
  needed along the way: the "all screens fit" test loops 32 page loads
  and takes about 50 seconds on this machine, over the 30 second default,
  so it now calls `test.setTimeout(90000)` inside the test. The same
  failure reproduced on the untouched base (`e622c04`) in a separate
  worktree, so it was a pre-existing timing limit, not a wave 3
  regression. A scan of every route at 320 and 1440 in both themes also
  showed no horizontal overflow and no stuck skeleton.
- Backend (`python -m pytest tests/`): 95 passed, 3 skipped (the 3 are
  live Postgres tests that need `SDR_TEST_POSTGRES_URL`), 0 failed.
  The known failure named in the brief,
  `test_default_resume_path_resolves_to_a_real_file`, passes in this
  checkout, so there was nothing to leave as reported.
- Logic: unchanged apart from the lead-row sort animation, which is
  presentation only. No logic defect turned up, so no regression test
  was added.

### Detectors

- Impeccable `detect` on the source (26 files): 2 findings, both the
  same `overused-font` warning on the two Fraunces `@font-face` rules.
  No P0 or P1 findings. The face stays: it is the deliberate wave 3
  identity choice (one serif for the correspondence desk), recorded
  here rather than fixed.
- Impeccable `detect` on the running app, every route at 1440 and the
  overview at 390: 0 findings on all 8 screens, which covers the
  parsed-page rules (contrast, tiny text) too.
- Unslop detector (33 rules, `detect.js`, web platform, 24 files):
  1 finding, minor severity, `tracked-caps-label` on the `.stamp`
  rule in `src/index.css`. Verified in context: it is the stamp motif
  itself (double border, rotated -2deg), the one place the plan allows
  tracked capitals. Not a defect.
- Slop count per screen: 0 findings on every screen (overview,
  discover, campaigns, leads, drafts, replies, chat, not found) in the
  live-app scan. Code-level counts: 2 warnings total, both the font
  rule above.
- Hard-rule spot checks: no `transition: all` anywhere, no gradients,
  `overflow-x: clip` on html/body, two `prefers-reduced-motion`
  blocks, `:focus-visible` used, `role="alert"` and `role="status"`
  present on error and loading states. The wave 3 diff contains no
  em dashes (the em dashes still in `src/lib` are pre-existing demo
  mail copy from the base).

### Contrast (measured WCAG ratios, all above the 4.5:1 bar)

- Light: ink on paper 15.09, muted on paper 5.72, stamp on paper
  5.79, on-stamp on stamp 5.99, success on paper 5.64.
- Dark: ink on paper 13.77, muted on paper 8.09, stamp on paper
  6.42, on-stamp on stamp 6.67.

### Screenshots

32 files under `docs/redesign/wave3/screenshots/`, local only, never
pushed: 8 screens (overview, discover, campaigns, leads, drafts,
replies, chat, not found) at 1440 and 390, before and after. Every
after shot reports `scrollWidth` equal to its viewport, so nothing
overflows at either width. Taken with `frontend/shots.mjs` against
the fixture server (`frontend/e2e/serve-proof.mjs`).

### Push

- Commit: direct to main, natural message, no pull request.
- Files pushed: the 14 changed frontend files (tokens, styles,
  Fraunces face, FLIP lead sorting, letter-style drafts and replies,
  stamp motifs), the e2e timeout fix, `docs/redesign/wave3/README.md`,
  `frontend/shots.mjs` and `scripts/wave3-tokens.mjs`. Screenshots
  stayed local (PNGs cannot go through the text-only snapshot push).
- New main head: `d72e9e8cef767cd536a31a4c80d0bd8d47d1a1b2`, verified
  live after the push, message "Redesign the outreach workspace as a
  warm kraft paper ledger". Read-back checked: the plan README on the
  remote matches the local file, and `frontend/src/assets/grain.png`
  is still on the remote with its original blob SHA, so the text-only
  snapshot push left the binary assets alone.
