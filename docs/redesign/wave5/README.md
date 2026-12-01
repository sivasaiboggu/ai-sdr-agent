# Wave 5 redesign: Outreach

## Identity

The letterpress studio, deepened, not replaced. Cream paper, black ink,
one postmark red accent. Wave 5 is a polish wave: wave 4 already removed
the worst slop, so this run fixes what the audit actually found and
leaves the character alone. The one visible defect wave 4 shipped was a
full-page red rectangle framing the workspace after every route change.
That is gone.

## Direction

- Product: A chat-first helper that looks up a company, finds the people
  to write to, drafts the letters, and watches for replies, for one
  person doing outreach by hand.
- Character: paper, ink, exact.
- World: A small letterpress studio: cream paper, black ink, one postmark
  red, letters laid out like proofs on a press bed.
- Moments: The dark ink action block on Overview that says what needs
  doing next; the letter sheet on Drafts with its postmark stamp; the
  seven-day letters-and-replies chart.
- Signature: The postmark stamp: double border, slight tilt, tracked
  capitals, used for draft state, reply classification, and the
  email-checked mark, and nowhere else.

## Audit summary

Checked against the unslop signs list on all 8 routes at 1440, 768 and
390, light theme, from screenshots of the wave-4 build. Light slop:
no emoji anywhere, no gradients, no glows, no transition-all, no hover
scale, no looping motion, no greeting headline, no exclamation marks,
no hype words, one accent hue, one face. The findings, each with its
fix in the passes below:

1. The accent was spread, not rare: every summary figure on Overview
   and Discover was postmark red.
2. Nine distinct font weights on one screen, 400 through 750, and
   negative tracking on small text.
3. Icon sizes varied from 14 to 20, with stroke 2 on buttons and nav
   against 1.5 elsewhere.
4. A full-page red focus rectangle around the workspace after every
   route change, from the programmatic focus on main.
5. The rail was 208px, under the 240 to 280 range, and its footer text
   wrapped awkwardly.
6. The reply filter select stretched the full width of its panel.
7. The seven-day chart bars were thin sticks with wide empty gaps.
8. The ease curve differed from the unslop curve in three places, the
   row sort ran 260ms against the 200ms token, and the bar stagger ran
   past the six-item cap.
9. Two copy nits: the Letter sets meta line ran together, and the Chat
   result link disagreed with the wave-4 wording.
10. One rendered UI string still carried an em-dash, the LinkedIn board
    note, in both the frontend and backend board data.

Kept deliberately: the paper grain overlay at 0.05 opacity is the paper
material of the letterpress world, not a trend wash. The stamp keeps its
tracked capitals, the one place they are allowed, as waived in waves 3
and 4. The empty-state icon stays at 24px: it is a section mark, not a
chrome icon.

## What changed per pass

1. Spacing: nothing to change. Every value already sat on the 4px
   scale; the only off-scale pixel values are optical centering inside
   the ledger mark and the entrance rise, which the skill allows.
2. Color: summary figures are now ink, not accent
   (`.summary-strip dd`). Red stays on the primary action, the active
   nav entry, stamps, and the replies bars. No other color changed.
3. Icons: every lucide icon is now 16px, one stroke at 1.5. Removed the
   rule that gave buttons and nav icons stroke 2. The empty-state mark
   stays 24px, see above.
4. Copy: "100% replied Last sent 3 days ago" now reads "100% replied,
   middle dot, Last sent 3 days ago" on Letter sets. The Chat result
   link is now "See the people", matching the wave-4 wording elsewhere.
   The sidebar footer now says "Reply YES to approve." The LinkedIn
   board note now reads "Easy Apply only offers the signed-in
   account's email. Check which account is in use." in both
   `frontend/src/lib/boards.ts` and `backend/app/boards.py`.
5. Type: weights are now 400, 500 and 600 only. All 650, 680, 700, 730
   and 750 uses became 600, and the 550 summary label became 500.
   Negative tracking is gone from small text: only the display h1 and
   the summary figures keep -0.01em, and the stamp keeps its +0.14em.
6. Layout: the rail widened from 208px to 240px, so the footer no
   longer breaks awkwardly. The workspace focus ring now shows only
   when focus came from the skip link: App.tsx sets a
   `data-skip-focus` attribute on skip-link jumps and clears it on
   route changes, and the CSS only draws the ring with that attribute
   present. Route-change focus stays ringless, keyboard users who jump
   with the skip link still see the ring. The Replies filter select is
   capped at 240px.
7. Details: the chart bars widened from min(28%, 20px) to
   min(40%, 28px), so the seven-day chart reads as a chart instead of
   sticks.
8. Visuals: no generated images and no empty slots. The moments are
   built in code, as before: the dark ink action block, the letter
   sheet with its stamp, and the chart. No image prompt was written.
9. Motion: one easing curve everywhere, cubic-bezier(0.22, 1, 0.36, 1),
   in tokens.css, the toast variants in App.tsx, and the Leads FLIP.
   The toast exit uses the same curve now, still at 140ms against the
   200ms entrance. The FLIP runs 200ms, down from 260ms. The bar-grow
   stagger caps at six items, 240ms. The unused `--ease-in` token was
   removed, and `tokens.json` carries the new curve so the token test
   still matches the CSS. Framer-motion was not touched: the toast is
   still its only use, enter 200ms, exit 140ms.

## Palette and type

Unchanged from wave 4, except the summary figures are now ink. Paper
#F6F1E7, canvas #EFE7D3, inset #EAE0C9, ink #211D18, muted #6B5F50,
rule #E4DCCB, edge #8A7A5E, accent postmark red #A63A2B, accent hover
#8C2F24, on accent #F6F1E7, success #2F6B4F, warning #8A5A12, danger
#9C2F24. Dark theme unchanged. One face, Manrope, weights 400, 500,
600. Display h1 clamp(2rem, 3.5vw, 3.25rem) at 600, section titles
clamp(1.125rem, 2vw, 1.375rem) at 600, body 1rem, small .8125rem,
stamps .6875rem.

Measured contrast pairs, all above the 4.5:1 bar:

- Light: ink on paper 14.88:1, ink on canvas 13.59:1, ink on inset
  12.77:1, muted on paper 5.52:1, muted on canvas 5.04:1, muted on
  inset 4.74:1, accent on paper 5.72:1, on-accent on accent 5.72:1.
- Dark: ink on paper 13.09:1, muted on paper 6.20:1, accent on paper
  5.94:1, on-accent on accent 6.67:1.

## Motion timings

One easing curve, cubic-bezier(0.22, 1, 0.36, 1). Press 140ms,
standard 200ms, slow 320ms. Toast enter 200ms, exit 140ms. Drawer
300ms. Letter, thread and message entrances 200ms with a 6px rise.
Bar grow 320ms with a 40ms stagger capped at six items. Stamp fade
160ms. Reduced motion keeps the tiered 150ms opacity fade. No looping
motion, no transition-all, no hover scale, no animated layout
properties.

## Tests

Before (wave-4 head 52b6b786): frontend unit 8 pass, frontend e2e 10
pass, backend pytest 95 pass and 3 skipped, build green, main bundle
282.22 kB (92.07 kB gzip).
After: frontend unit 8 pass, frontend e2e 10 pass, backend pytest 95
pass and 3 skipped, build green, main bundle 282.33 kB (92.09 kB
gzip), up 0.11 kB from the focus-ring and stagger code. Framer-motion
was not added or removed, and the bundle is effectively unchanged. The copy guard test passes with the new copy, including the
middle dot separator, which it explicitly allows.

## Screenshots

Local only, never pushed: `docs/redesign/wave5/screenshots/`. 48
files: 24 before and 24 after (8 routes at 1440, 768 and 390, light
theme). All 48 report `scrollWidth` equal to the viewport, zero
overflow. The before shots show the red focus frame on every route
after the first; the after shots show it gone, with the skip-link ring
still available to keyboard users. The wider rail, ink summary
figures, wider chart bars and capped reply filter are visible in the
after shots.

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
- Nested radii add up, unchanged from wave 4.
- Table row states read apart, unchanged.
- Buttons share the control radius, unchanged.
- The first screen is composed as a whole with no dead empty band
  beyond the chat transcript, which is the product's working area.
- No looping or bouncy motion, one easing curve, no animated layout
  properties.
- Template check: swap "Outreach" for another product and the stamps,
  ledger rows and paper would not fit. The direction holds.

## What could not be verified

- The skip-link focus ring was verified in code, not by a keyboard
  run: the screenshot and e2e runs use programmatic navigation, which
  is exactly the case the fix addresses. A keyboard pass with Tab from
  the skip link would confirm the ring still appears there.
- Dark theme was verified by the e2e suite in both themes, not by
  fresh dark screenshots in this wave.
- Em-dashes still appear in backend code comments, in test files, and
  in Siva's own seeded draft letter bodies in `frontend/src/lib/data.ts`
  and `backend/app/agents/writer.py`. Those are his own words and
  explanatory comments, not interface copy, so this wave left them
  alone. The only rendered UI string with one, the LinkedIn board
  note, was fixed in both places it lives.

## Suggestions, not changes

- Chat is the most generic screen in the product. A "Drafts ready"
  stamp on the conversation panel when a run finishes would make it
  unmistakably this product, using the signature detail that already
  exists. Left out of this wave: polish mode fixes only what the audit
  found.
- The seven-day chart could carry the sent and reply counts on hover,
  but the "Daily counts" table already gives them, so nothing is
  missing.

## Credit

Redesigned with unslop by Damir Sokolovsky, CC BY 4.0,
https://github.com/heydamir/unslop. Only that skill was used in this
wave.
