# Wave 6 redesign: Outreach

## Identity

The letterpress studio, deepened, not replaced. Cream paper, black ink,
one postmark red accent. Wave 6 is a polish wave: wave 5 already removed
the worst slop, so this run fixes what the audit actually found and
leaves the character alone. The visible changes are the summary figures
set like a proof sheet and a stamp that marks a finished run in Chat.

## Direction

- Product: A chat-first helper that looks up a company, finds the people
  to write to, drafts the letters, and watches for replies, for one
  person doing outreach by hand.
- Character: paper, ink, exact.
- World: A small letterpress studio: cream paper, black ink, one postmark
  red, letters laid out like proofs on a press bed.
- Moments: The dark ink action block on Overview that says what needs
  doing next; the letter sheet on Drafts with its postmark stamp; the
  seven-day letters-and-replies chart; the summary figures set like a
  proof sheet.
- Signature: The postmark stamp: double border, slight tilt, tracked
  capitals, used for draft state, reply classification, the email-checked
  mark, and now the finished run in Chat, and nowhere else.

## Audit summary

Checked against the unslop signs list on all 8 routes at 1440, 768 and
390, light theme, from the wave-5 after screenshots, plus fresh dark
renders at the same routes and widths. Light slop: no emoji anywhere, no
gradients, no glows, no transition-all, no hover scale, no looping
motion, no greeting headline, no exclamation marks, no hype words, one
accent hue, one face, weights 400 to 600 only, all lucide icons 16px at
1.5 stroke. The findings, each with its fix in the passes below:

1. The summary figures sat on flat canvas cells with 16px padding, so
   the strip read as a ledger row, not a proof sheet. The figures were
   clamp(1.625rem, 4vw, 2.625rem) at 600 with line-height 1.15 and the
   label directly above with no gap.
2. Chat was still the most generic screen. A finished run left no mark
   on the conversation panel, even though the `runFinished` state already
   existed in Chat.tsx. The wave-5 suggestion stands and is applied here.
3. Dark theme rendered clean in fresh screenshots. The action block
   inverts to light paper on dark, which is deliberate and reads as the
   one bright moment. The same flat-cell issue showed in dark.
4. No landing surface exists (8 app routes only), so the shader-inspired
   hero and the PinUI arch have nowhere to sit. Both are recorded as
   suggestions, not forced.
5. The skip-link ring was verified in code only in wave 5. This wave
   verifies it by a live keyboard run.

Kept deliberately: the paper grain overlay at 0.05 opacity is the paper
material of the letterpress world, not a trend wash. The stamp keeps its
tracked capitals, the one place they are allowed, as waived in waves 3
and 4. The empty-state icon stays at 24px: it is a section mark, not a
chrome icon. The `font-weight: 200 800` line in fonts.css is only the
variable-font range declaration, not a used weight.

## What changed per pass

1. Spacing: summary-strip cells went from 16px padding to 20px, and to
   24px at 680px and up. The label now sits 8px above its figure.
2. Color: summary-strip cells are now paper, not canvas, so the figures
   sit on a raised proof card against the canvas page, with the 1px rule
   gaps between cells kept. The same lift applies in dark, where paper
   #2A2318 sits on canvas #1F1913. No color value changed, so the token
   tests are untouched.
3. Icons: nothing to change. Verified every lucide use passes size 16,
   with stroke 1.5 from the `svg` rule in index.css.
4. Copy: nothing to change. No exclamation marks, no hype words, no
   greeting headline in any UI string. The new "Drafts ready" wording
   passes the copy guard.
5. Type: summary figures are now clamp(2rem, 4.5vw, 3rem) at 600,
   line-height 1, with explicit tabular figures, so they read as the
   bold tabular numerals of the samuelbushii video's widget cards. The
   -0.01em tracking stays: it is at display sizes. The campaign counts
   on Letter sets stay at 1.25rem, so the hierarchy (summary figures
   above campaign counts) reads.
6. Layout: nothing to change. The rail is 240px, inside the 240 to 280
   range, and the workspace cap is unchanged.
7. Details: Chat shows a "Drafts ready" stamp in the Conversation
   header, next to the Online badge, when a run finishes with drafts.
   It uses the warning tone, the same vocabulary as the "For approval"
   stamp on Drafts, since it marks drafts waiting for review. It only
   appears when `runFinished && drafts.length > 0 && !busy`.
8. Visuals: no generated images and no empty slots. The moments are
   built in code, as before: the dark ink action block, the letter sheet
   with its stamp, the chart, and now the proof-sheet figures. No image
   prompt was written.
9. Motion: nothing to change. One easing curve everywhere,
   cubic-bezier(0.22, 1, 0.36, 1). Framer-motion was not touched: the
   toast is still its only use, enter 200ms, exit 140ms, and the bundle
   is unchanged at 282.33 kB (92.09 kB gzip).

## Palette and type

Unchanged from wave 5. Paper #F6F1E7, canvas #EFE7D3, inset #EAE0C9,
ink #211D18, muted #6B5F50, rule #E4DCCB, edge #8A7A5E, accent postmark
red #A63A2B, accent hover #8C2F24, on accent #F6F1E7, success #2F6B4F,
warning #8A5A12, danger #9C2F24. Dark theme unchanged. One face,
Manrope, weights 400, 500, 600. Display h1 clamp(2rem, 3.5vw, 3.25rem)
at 600, section titles clamp(1.125rem, 2vw, 1.375rem) at 600, body 1rem,
small .8125rem, stamps .6875rem. Summary figures now clamp(2rem, 4.5vw,
3rem) at 600 with line-height 1 and tabular figures.

Measured contrast pairs, all above the 4.5:1 bar:

- Light: ink on paper 14.88:1, muted on paper 5.52:1, accent on paper
  5.72:1, on-accent on accent 5.72:1, warning stamp on paper 5.25:1.
- Dark: ink on paper 13.09:1, muted on paper 6.20:1, accent on paper
  5.94:1, on-accent on accent 6.67:1, warning stamp on paper 9.38:1.

## Motion timings

Unchanged from wave 5. One easing curve, cubic-bezier(0.22, 1, 0.36, 1).
Press 140ms, standard 200ms, slow 320ms. Toast enter 200ms, exit 140ms.
Drawer 300ms. Letter, thread and message entrances 200ms with a 6px
rise. Bar grow 320ms with a 40ms stagger capped at six items. Stamp
fade 160ms. Reduced motion keeps the tiered 150ms opacity fade. No
looping motion, no transition-all, no hover scale, no animated layout
properties.

## Tests

Before (wave-5 head 1a8a65c7): frontend unit 8 pass, frontend e2e 10
pass, backend pytest 95 pass and 3 skipped, build green, main bundle
282.33 kB (92.09 kB gzip).
After: frontend unit 8 pass, frontend e2e 10 pass, backend pytest 95
pass and 3 skipped, build green, main bundle 282.33 kB (92.09 kB gzip),
unchanged. Framer-motion was not added or removed. The copy guard test
passes with the new "Drafts ready" wording.

## Skip-link keyboard run

Verified live this wave with a Playwright keyboard run, not just in
code. Tab from the top lands on the "Skip to main content" link. Enter
moves focus to the workspace, sets `data-skip-focus`, and the computed
outline is a solid 2px ring in the accent color. Navigating to Drafts
by link clears the attribute and the ring is gone. Captures:
`skiplink-ring-1440.png` and `routechange-noring-1440.png` in the
screenshots folder. SKIPLINK PASS.

## Screenshots

Local only, never pushed: `docs/redesign/wave6/screenshots/`. 50 files:
24 light after shots (8 routes at 1440, 768 and 390), 24 dark after
shots at the same routes and widths, and the 2 skip-link captures. All
48 route shots report no horizontal overflow. The bigger proof-sheet
figures and the paper cells are visible on Overview and Discover in
both themes, and the "Drafts ready" stamp is visible on Chat after the
run finishes.

## Checklist

- Direction written, every pass follows it.
- Every spacing value on the 4px scale, equal things equal sizes.
- Icons, labels and numbers each in one aligned column.
- One tinted neutral ramp, three text roles, one accent with enough
  contrast.
- No hue gradients, gradient text, glows, colored shadows or color
  blobs.
- No emoji left in the interface.
- One icon set at 16px and 1.5 stroke, plus the 24px empty-state mark.
- Type 400 to 600, no uppercase tracked labels outside the stamp, no
  italic, no negative tracking on small text.
- No exclamation marks, no trailing periods on short strings, no
  greeting headline, no unverified claims.
- Numbers in one format with tabular figures.
- Nested radii add up, unchanged from wave 5.
- Table row states read apart, unchanged.
- Buttons share the control radius, unchanged.
- The first screen is composed as a whole with no dead empty band
  beyond the chat transcript, which is the product's working area.
- No looping or bouncy motion, one easing curve, no animated layout
  properties.
- Template check: swap "Outreach" for another product and the stamps,
  ledger rows and paper would not fit. The direction holds, and the
  Chat stamp makes the most generic screen unmistakably this product.

## What could not be verified

- Nothing new. The two wave-5 gaps are closed: the skip-link ring was
  verified by a live keyboard run, and the dark theme was verified with
  fresh dark screenshots at all 8 routes and 3 widths.
- Em-dashes still appear in backend code comments, in test files, and
  in Siva's own seeded draft letter bodies in `frontend/src/lib/data.ts`
  and `backend/app/agents/writer.py`. Those are his own words and
  explanatory comments, not interface copy, so this wave left them
  alone.

## Suggestions, not changes

- There is no landing surface in this app, so the shader-inspired hero
  and the PinUI arch have nowhere to sit. If a landing page is ever
  built for Outreach, the shader idea fits as a slow ink drift that
  settles into stillness behind a paper hero, drawn in code, and the
  PinUI arch fits as one framed illustration on a light hero, with the
  headline rising word at a time. Both are suggestions for that page,
  not changes here.
- The affectui discipline is applied to the agent surfaces as they
  stand: the research pipeline, the leads register, the draft queue and
  the chat transcript all use the same quiet chrome and the stamp as
  the one signature. A richer research-run view (per-stage timing or
  sources) would be a feature, not polish, so it is not in this wave.

## Credit

Redesigned with unslop by Damir Sokolovsky, CC BY 4.0,
https://github.com/heydamir/unslop. Only that skill was used in this
wave.
