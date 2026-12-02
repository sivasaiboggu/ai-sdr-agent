# Wave 7 redesign: Outreach

## Identity

The letterpress studio, kept and deepened through Signature Studio.
The Signature Idea is unchanged from waves 4 to 6: this product feels
like a letterpress studio with proof sheets pinned to the wall, so
everything looks and moves like warm paper, dark ink and one postmark
red, with figures set like a proof sheet. The full Look Sheet is now
written down at the project root in `look-sheet.md`.

## Direction

- Product: A chat-first helper that looks up a company, finds the
  people to write to, drafts the letters, and watches for replies, for
  one person doing outreach by hand.
- Character: paper, ink, exact.
- World: A small letterpress studio: cream paper, black ink, one
  postmark red, letters laid out like proofs on a press bed.
- Moments: The dark ink action block on Overview that says what needs
  doing next; the letter sheet on Drafts with its postmark stamp; the
  seven-day letters-and-replies chart; the summary figures set like a
  proof sheet, now under a postmark-red rule.
- Signature: The postmark stamp: double border, slight tilt, tracked
  capitals, used for draft state, reply classification, the email-checked
  mark, and the finished run in Chat, and nowhere else. In this wave
  the Chat stamp also presses like a rubber stamp when it lands.

## Ledger check (Signature Studio Step 4)

The ai-sdr-agent row already sits in `~/workspace/design-ledger.md`
from wave 6 and these anchors match it exactly, since this is the same
project. Checked for collisions with the other ten rows: the postmark
red `#A63A2B` sits beside resumefit brick red `#9B2C2C` and
followthrough thread red `#A83226`, but this project differs from both
on font (Manrope vs Source Serif 4 vs Courier Prime), corners (16/4/8
vs 12/4 vs 4/2/pill) and movement (Quick and snappy vs Calm and
precise vs Slow and floaty). Quick and snappy is shared with
trailhead-analytics only, which differs on accent (pine and clay),
font (Spectral), corners (10px) and hero (ridge scene plate). No pair
matches on 2 or more of the five checked fields, so no row was changed.

## Audit summary

Checked against the unslop signs list on all 8 routes at 1440, 768 and
390, light and dark, from the wave-6 after screenshots, plus the
Signature Studio seven self-tests. Light slop, polish mode. Wave 6 left
a clean screen: no emoji, no gradients, no glows, no transition-all,
no hover scale, no looping motion, no greeting headline, no exclamation
marks, no hype words, one accent hue, one face, weights 400 to 600
only, all lucide icons 16px at 1.5 stroke. What the audit found:

1. The Signature Moment had no movement. The "Drafts ready" stamp in
   Chat appeared instantly when a run finished, with only a 160ms
   color fade for tone changes. A rubber stamp should land.
2. The proof-sheet figures sat on a raised paper card, but nothing
   marked the strip as a proof sheet. It still read as a ledger row
   with a 1px rule above it.
3. Copy was verified clean again. No exclamation marks, no hype words,
   no greeting headline, no technical words in any UI string. No copy
   change was needed.
4. The Overview dark action block was checked for dead space. Its
   min-height of 180px is not binding at desktop widths: padding and
   content already fill it, so removing it would change nothing
   visible. Left alone rather than churned.
5. No landing surface exists (8 app routes only), so the shader-inspired
   hero and the PinUI arch have nowhere to sit. Both stay suggestions,
   not changes, as in waves 5 and 6.

## What changed

1. Movement: the Chat "Drafts ready" stamp now presses. New
   `stamp-in` keyframe in `index.css`, 180ms on the one curve,
   from scale 1.5 and rotate -8deg at opacity 0 to scale 1 and
   rotate -2deg at opacity 1, so it lands like a rubber stamp and
   then sits still. A `press` prop on the `Stamp` component in
   `ui.tsx` adds the `stamp--press` class, and `Chat.tsx` passes it
   only to that one stamp. Every other stamp stays still.
2. Look: the summary strip now carries a 2px postmark-red rule above
   the figures, in place of the 1px rule top border, so the figures
   sit under a press mark the way a proof sheet does. The same
   vocabulary as the source sheet's 3px accent top border, kept
   quieter at 2px. The rule is decorative, not text.
3. Motion: the curve is unchanged, cubic-bezier(0.22, 1, 0.36, 1),
   still the only curve in the project. It also drives the
   framer-motion toast, which was not touched. Press 140ms, standard
   200ms, slow 320ms. Reduced motion degrades the press to the
   tiered 150ms opacity fade, like every other entrance.
4. Look Sheet: `look-sheet.md` written at the project root from the
   ledger anchors, with the Signature Idea, palette, type, shape,
   space, movement personality, Signature Moment and voice.
5. Screenshots: new helper `frontend/shots-wave7.mjs`, modeled on
   the wave-5 script, light and dark at all 8 routes and 3 widths,
   with the Chat run driving the stamp.

## Palette and type

Unchanged from wave 6. Paper #F6F1E7, canvas #EFE7D3, inset #EAE0C9,
ink #211D18, muted #6B5F50, rule #E4DCCB, edge #8A7A5E, accent
postmark red #A63A2B, accent hover #8C2F24, on accent #F6F1E7,
success #2F6B4F, warning #8A5A12, danger #9C2F24. Dark theme
unchanged. One face, Manrope, weights 400, 500, 600. Display h1
clamp(2rem, 3.5vw, 3.25rem) at 600, section titles clamp(1.125rem,
2vw, 1.375rem) at 600, body 1rem, small .8125rem, stamps .6875rem.
Summary figures clamp(2rem, 4.5vw, 3rem) at 600 with line-height 1
and tabular figures. The new 2px rule uses the accent token, so no
color value changed and the token tests are untouched.

Measured contrast pairs, all above the 4.5:1 bar (unchanged from wave
6, no text color changed):

- Light: ink on paper 14.88:1, muted on paper 5.52:1, accent on paper
  5.72:1, on-accent on accent 5.72:1, warning stamp on paper 5.25:1.
- Dark: ink on paper 13.09:1, muted on paper 6.20:1, accent on paper
  5.94:1, on-accent on accent 6.67:1, warning stamp on paper 9.38:1.

## Motion timings

One easing curve, cubic-bezier(0.22, 1, 0.36, 1). Press 140ms,
standard 200ms, slow 320ms. Toast enter 200ms, exit 140ms. Drawer
300ms. Letter, thread and message entrances 200ms with a 6px rise.
Bar grow 320ms with a 40ms stagger capped at six items. Stamp fade
160ms. Stamp press 180ms. Reduced motion keeps the tiered 150ms
opacity fade. No looping motion, no transition-all, no hover scale,
no animated layout properties.

## Seven self-tests (Signature Studio Step 9)

Scored from the wave-7 after screenshots at 1440, 768 and 390,
light and dark:

1. Cover test, 9: hide the logo and the name and the paper, ink,
   stamps and proof figures still say letterpress studio.
2. Swap test, 9: swap "Outreach" for another product and the stamps
   and proof sheets would not fit a generic dashboard.
3. Squint test, 9: one clear thing per screen, the dark action block
   on Overview, the conversation on Chat, the letter sheet on Drafts.
4. Five-second test, 9: Chat says what to do at once, "Give me a
   company name."
5. Memory test, 9: the stamp pressing down in Chat when a run
   finishes.
6. Neighbor test, 9: Manrope, postmark red and proof sheets read
   distinct from the other ten projects in the ledger.
7. Honesty test, 10: every number is real, demo data is labeled.

Scores out of 10: Idea 9, Look 9, Movement 9, Words 9, Ease of use 9,
Phone feel 9. Nothing below 8. No landing hero exists to score.

## Tests

Before (wave-6 head 6f1c9db, verified this wave before editing):
frontend unit 8 pass, frontend e2e 10 pass, backend pytest 95 pass
and 3 skipped, build green, main bundle 282.33 kB (92.09 kB gzip).
After: frontend unit 8 pass, frontend e2e 10 pass, backend pytest 95
pass and 3 skipped, build green, main bundle 282.33 kB (92.09 kB
gzip), unchanged. Framer-motion was not added or removed. The copy
guard test passes with no copy changes.

Note: the backend baseline ran from a throwaway venv built from
`backend/requirements.txt` in /tmp, since the system Python has no
pytest. The e2e run used a preview server on port 4191 with a
temporary Playwright config, because port 4173 was held by another
wave-7 worker's preview server; the temporary config was deleted
after the run and is not in the commit.

## Stamp press verification

Verified live, not just in code. A Playwright run with motion on
reports the finished-run stamp at `animation=stamp-in
duration=0.18s timing=cubic-bezier(0.22, 1, 0.36, 1)`. The same run
with reduced motion reports `animation=fade-only duration=0.15s`.
The stamp is present in all six Chat screenshots.

## Screenshots

Local only, never pushed: `docs/redesign/wave7/screenshots/`. 48
files: 24 light after shots (8 routes at 1440, 768 and 390) and 24
dark after shots at the same routes and widths. All 48 report no
horizontal overflow. The 2px red rule above the proof-sheet figures
is visible on Overview and Discover in both themes, and the "Drafts
ready" stamp is visible on Chat after the run finishes. The wave-6
after shots were the before shots for this wave and were not
re-copied.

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
- Nested radii add up, unchanged from wave 6.
- Table row states read apart, unchanged.
- Buttons share the control radius, unchanged.
- The first screen is composed as a whole with no dead empty band
  beyond the chat transcript, which is the product's working area.
- No looping or bouncy motion, one easing curve, no animated layout
  properties.
- Template check: swap "Outreach" for another product and the stamps,
  proof sheets and paper would not fit. The direction holds, and the
  stamp press makes the most generic screen unmistakably this product.

## Unslop final pass

Run after the seven self-tests, as the final cleanup pass, against
the unslop signs list. Direction: paper, ink, exact; world a small
letterpress studio; moments the dark action block, the letter sheet,
the chart and the proof-sheet figures; signature the postmark stamp.
Finding: no new slop from this wave. The red rule is one more small
use of the single accent, inside the existing vocabulary; the press
is a state-change entrance, transform and opacity only, on the one
curve, with a reduced-motion fade. No edit came out of the pass, and
the Signature Idea was not changed.

## What could not be verified

- The stamp press was verified by computed style in a live run, not
  by a frame-by-frame capture: at 180ms it lands between screenshot
  frames, so the shots show it settled, not mid-press.
- The skip-link ring was verified by a live keyboard run in wave 6
  and was not re-run this wave; nothing in this wave touches focus
  handling.
- Em-dashes still appear in backend code comments, in test files, and
  in Siva's own seeded draft letter bodies in `frontend/src/lib/data.ts`
  and `backend/app/agents/writer.py`. Those are his own words and
  explanatory comments, not interface copy, so this wave left them
  alone.

## Suggestions, not changes

- There is no landing surface in this app, so the shader-inspired
  hero and the PinUI arch have nowhere to sit. If a landing page is
  ever built for Outreach, the shader idea fits as a slow ink drift
  that settles into stillness behind a paper hero, drawn in code,
  and the PinUI arch fits as one framed illustration on a light hero,
  with the headline rising word at a time. Both are suggestions for
  that page, not changes here.

## Credit

Redesigned with Signature Studio, with a final cleanup pass from
unslop by Damir Sokolovsky, CC BY 4.0,
https://github.com/heydamir/unslop. Only those two skills were used
in this wave.
