# Look Sheet: Outreach (ai-sdr-agent)

## Signature Idea

This product feels like a letterpress studio with proof sheets pinned to
the wall, so everything looks and moves like warm paper, dark ink and one
postmark red, with figures set like a proof sheet.

## Color

One paper, one ink, one red. Nothing else carries a hue.

- Paper `#F6F1E7`, canvas `#EFE7D3`, inset `#EAE0C9`
- Ink `#211D18`, muted `#6B5F50`, rule `#E4DCCB`, edge `#8A7A5E`
- Postmark red `#A63A2B`, hover `#8C2F24`, on red `#F6F1E7`
- Success `#2F6B4F`, warning `#8A5A12`, danger `#9C2F24`
- Dark theme: canvas `#1F1913`, paper `#2A2318`, ink `#F2EBDD`,
  accent `#E08A6D`, on accent `#2A1409`

Red is rare. It marks the primary action, the active nav entry, the
stamps, the reply bars, and one 2px rule above the proof-sheet figures.
Figures are ink, never red.

Measured text contrast, light and dark, all above 4.5:1. Light: ink on
paper 14.88:1, muted on paper 5.52:1, accent on paper 5.72:1, on-accent
on accent 5.72:1, warning stamp on paper 5.25:1. Dark: ink on paper
13.09:1, muted on paper 6.20:1, accent on paper 5.94:1, on-accent on
accent 6.67:1, warning stamp on paper 9.38:1.

## Type

Manrope Variable only, weights 400, 500, 600. One face for everything,
including the figures, which are tabular numerals.

- Display h1 clamp(2rem, 3.5vw, 3.25rem) at 600, tracking -0.01em
- Section titles clamp(1.125rem, 2vw, 1.375rem) at 600
- Body 1rem, small .8125rem
- Summary figures clamp(2rem, 4.5vw, 3rem) at 600, line-height 1,
  tabular figures
- Stamps .6875rem at 600, tracked capitals, the one place tracked
  capitals are allowed

## Shape

- Sheet 16px, control 4px, overlay 8px. Nested radii add up.
- One line style: 1px rules, 2px red rule above the proof sheet.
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

Quick and snappy. One curve everywhere:
cubic-bezier(0.22, 1, 0.36, 1). Press 140ms, standard 200ms, slow
320ms. Toast enter 200ms, exit 140ms. Drawer 300ms. Letter, thread
and message entrances 200ms with a 6px rise. Bar grow 320ms with a
40ms stagger capped at six items. Stamp fade 160ms. No looping
motion, no transition-all, no hover scale, no animated layout
properties. Reduced motion keeps a tiered 150ms opacity fade.

## The Signature Moment

The "Drafts ready" stamp in Chat when a run finishes with drafts.
It lands like a rubber stamp: a quick 180ms press from above, then
still. The summary figures set like a proof sheet on a raised paper
card, under a 2px postmark-red rule, are the supporting moment.

This project has no landing surface, so the moment lives in the app
itself, not on a landing hero.

## Voice

Plain human words. No technical or industry words in the interface.
No greeting headline, no exclamation marks, no hype words. Short
strings carry no trailing period. Error messages say what happened
and how to fix it. Empty screens point to the next step.
