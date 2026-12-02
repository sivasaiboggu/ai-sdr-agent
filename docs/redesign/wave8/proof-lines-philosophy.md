# Proof Lines: an algorithmic philosophy for the Outreach hero

## The movement

**Proof Lines.** A letterpress studio leaves its traces on the proof
sheet: the pen moves across the paper in thin ink strokes, each one
following the last, until the sheet holds a field of lines that feel
printed rather than drawn. The algorithm below is that studio, run
by code. It is the product of deep computational expertise, refined
through countless iterations until every parameter sits exactly where
it should.

## The philosophy

A proof sheet is a working surface, not a finished picture. The press
operator pulls a proof to see where the ink lands, where the lines
crowd, where the paper stays bare. Proof Lines treats the hero canvas
the same way. A flow field, built from layered noise, decides the
direction of every stroke. Thousands of short ink lines follow the
field from the edges of the sheet toward rest, and their trails
accumulate into a density map that is dense where the field turns and
quiet where it runs straight. The result is order emerging from a
random walk: the same discipline a compositor brings to a forme, where
each sort has one place and the whole holds together.

The field is seeded, so the same seed always pulls the same proof.
Change the seed and the studio pulls a fresh sheet: the lines keep
their manners, but the crowd moves. This is the Art Blocks pattern
applied to print: reproducibility as craft, variation as the reward
for looking again. Every parameter was tuned by hand through
painstaking optimization, so the lines never tangle into noise and
never thin out into nothing.

Color is the studio's own discipline. One paper, one ink, one red.
The lines are ink at low strength, layered until the dark places earn
their darkness. Red appears once, as a postmark: a single ring, drawn
by the same field, that the lines bend around and never cross. The
ring is the one red thing on the sheet, the way a postmark is the one
red thing on a letter. Restraint is the palette.

Motion is slow and deliberate, like a press cycle. The field drifts
at a walking pace; a line takes its time crossing the sheet. The
viewer can change the seed, the speed, the line count and the color
of the postmark, and the sheet re-proofs itself in place. On a small
screen the studio pulls fewer lines, because a small sheet cannot
hold a large proof. When the sheet scrolls out of view the press
stops, because ink should not be spent where no one is looking.

The conceptual seed is quiet and deliberate: the lines are letters
that never became words. Each stroke is a single pen movement from a
letter that was written, checked, and set aside, the way Outreach
writes a letter for a real person, checks it against what is known,
and only then sends it. Someone who knows the product will feel the
connection. Everyone else will simply see a sheet that looks printed
by hand.

## The algorithm

A seeded generator (mulberry32) feeds a value-noise flow field with
two octaves. Particles are born along the left and top edges of the
canvas, follow the field in short 3px steps, and die after 380 to 600
steps, long enough to cross the sheet. Each step draws a short
segment in ink at 0.28 alpha, so density builds where paths cross. A
circular repulsor at the postmark center bends the field around the
ring, and the ring itself is drawn once per proof in postmark red.
Speed scales the field drift over time; line count sets how many
particles are born; seed sets the whole sheet. The left of the sheet
stays open for the headline: lines fade in across the middle of the
sheet instead of crossing the words. Segments are batched into one
path per alpha bucket and stroked once per frame, so a full proof
draws in well under a second instead of stalling the page. The proof
is pre-rolled when it is set up, so the sheet starts full and the
live press only keeps it moving. On a phone the postmark ring sits in
an empty band of paper at the foot of the hero, never behind the
controls.

## Parameters

- seed: integer, the proof number. Same seed, same sheet.
- speed: 0 to 1, how fast the field drifts. Default 0.35.
- lines: 200 to 2400, how many strokes the proof holds. Default 900
  on desktop, 320 on phones.
- color: ink or red, the color of the postmark ring. Default red.

## Chosen seed

Seed 7. Five proofs were pulled and shot at 1440 light (seeds 7, 42,
101, 777 and 20261202, in docs/redesign/wave8/screenshots/seed-*.png).
Seeds 42, 777 and 20261202 crowd the lines into heavy black masses
that bury the ring; 101 leaves a hard dark edge at the lower right.
Seed 7 keeps the density even, the postmark ring clear of the lines,
and the headline fully readable at every width.
