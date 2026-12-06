# Look Sheet: Outreach (ai-sdr-agent)

## Signature Idea

This product feels like a harbour office at first light, so everything
looks and moves like warm paper, dark ink and one harbour teal, with
the day's letters listed like departures on a tide board and the
replies coming back with the tide.

## Color

One paper, one ink, one teal. Nothing else carries a hue.

- Paper `#F6F3E9`, canvas `#ECE7D6`, inset `#E4DDC8`
- Ink `#1D2422`, muted `#54625D`, rule `#DED6BE`, edge `#7A7365`
- Harbour teal `#0F5E52`, hover `#0A463D`, on teal `#F6F3E9`
- Rail teal for text `#0B4A41`
- Success `#2F6B4F`, warning `#8A5A12`, danger `#9C2F24`
- Dark theme: canvas `#14201D`, paper `#1B2A26`, ink `#EFF3EA`,
  accent `#7FC9B8`, on accent `#0F1F1B`

Teal is rare. It marks the primary action, the active nav entry, the
tide tags, the tide line, and one 2px rule above the figures.
Figures are ink, never teal.

Measured text contrast, light and dark, all above 4.5:1. Light: ink on
paper 14.25:1, muted on paper 5.76:1, accent on paper 6.90:1, on-accent
on accent 6.90:1, rail teal on paper 9.14:1. Dark: ink on paper
13.29:1, muted on paper 7.23:1, accent on paper 7.79:1, on-accent on
accent 8.89:1.

## Type

Bricolage Grotesque Variable only, weights 400, 500, 600. One face for
everything, including the figures, which are tabular numerals.

- Display h1 clamp(2.5rem, 4.5vw, 3.75rem) at 600, tracking -0.02em
- Section titles clamp(1.125rem, 2vw, 1.375rem) at 600
- Body 1rem, small .8125rem
- Summary figures clamp(2rem, 4.5vw, 3rem) at 600, line-height 1,
  tabular figures
- Tide tags .6875rem at 600, tracked capitals, the one place tracked
  capitals are allowed

## Shape

- Sheet 12px, control 6px, overlay 16px. Nested radii add up.
- One line style: 1px rules, 2px teal rule above the figures.
- One shadow style, used only on overlays.
- Texture: a faint paper grain at 0.05 opacity over the canvas, 0.03
  in dark. It is the paper material, not decoration.
- Icons: lucide only, 16px at 1.5 stroke. The one 24px icon is the
  empty-state section mark.

## Space

A 4px scale, every value on it. Rail 240px. Workspace cap 1320px.
Summary cells 20px padding, 24px at 680px and up, label 8px above
its figure.

## Movement personality

Steady as the tide. One curve everywhere:
cubic-bezier(0.25, 0.9, 0.3, 1). Press 160ms, standard 260ms, slow
420ms. Toast enter 260ms, exit 160ms. Drawer 360ms. Letter, thread
and message entrances 260ms with a 6px rise. Bar grow 420ms. Tag fade
160ms. No looping motion, no transition-all, no hover scale, no
animated layout properties. Reduced motion keeps a tiered 150ms
opacity fade.

## The Signature Moment

The "Drafts ready" tide tag in Chat when a run finishes with drafts.
It rises like a buoy on the tide: a quick 240ms rise from below,
then still. The tide chart behind the About hero is the supporting
moment: ink lines flowing like water, bending around one teal buoy
ring, drawn from seed 11.

This project has no landing surface, so the moment lives in the app
itself, not on a landing hero.

## Voice

Plain human words. One plain sentence says what the thing does. No
marketing adjectives, no technical words in the interface, no
exclamation marks. Numbers are real numbers from real data, or the UI
says plainly that a value is a demo or a sample. Empty states say
what to do next.

## References (Wave 11)

- supply.madebyoversight.com: quiet template grid, one strong
  headline, generous spacing, cards that stay still.
- getshipframe.com: numbered steps 01, 02, 03 in plain words,
  before and after shown side by side, "Everything you need.
  Nothing you don't."
- 60fps.design: motion is one small detail per screen, never a
  show. A card splits, a value flips, then everything is still.

## Never do

- No purple-blue gradients, no violet or indigo anywhere, no
  gradient text or buttons, no glass or frosted surfaces.
- No em-dashes anywhere, in copy, code or comments.
- No letterpress, postmark, stamp, wax seal or proof-sheet language:
  Wave 8 said that. Wave 11 is the harbour office.
- No fake data, no dead controls, no placeholder numbers presented
  as real.
- No staggered entrances, no shimmer, no floating pills, no
  breathing orbs.
- No second accent hue. Success green, warning amber and danger red
  are status only, never decoration.
