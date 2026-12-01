# Wave 4 redesign: Outreach

## Identity

The letterpress studio. Cream paper, black ink, one postmark red accent.
Outreach letters read like letters on a desk: a sheet, a stamp, a signature.
The product name on every screen is now Outreach, not AI SDR Agent. Lead
research is "Who to write to". A campaign is "A set of letters". No screen
says LangGraph agent or Gemini. Technical words survive only where they are
genuinely needed, such as settings and API keys.

This is the fourth look for this project. Wave 3 was kraft paper with a
Fraunces serif face and a correspondence desk ledger. Wave 4 keeps the
ledger and the stamp, warms the paper to cream, switches to one grotesque
face (Manrope), and rebuilds the motion on the expanded open-source skills
library: theme-factory for the palette check, the framer-motion skills and
motion-design for timing, and the Emil animation suite for the details.
Nothing from wave 3 survives by default; every token below is the wave 4
value.

## Palette (exact)

Light mode, the desk in daylight:

- Canvas (page ground): `#EFE7D3`
- Paper (cards, sheets): `#F6F1E7`
- Inset (pressed surfaces, selected rows): `#EAE0C9`
- Ink (headings, body text): `#211D18`
- Muted (secondary text): `#6B5F50`
- Rule (hairlines, dividers): `#E4DCCB`
- Edge (control borders): `#8A7A5E`
- Inverse (text on dark surfaces): `#F6F1E7`
- Inverse paper (dark blocks): `#211D18`
- Accent (postmark red, the one accent): `#A63A2B`
- Accent hover: `#8C2F24`
- On accent (text on the accent): `#F6F1E7`
- Success: `#2F6B4F`
- Warning: `#8A5A12`
- Danger: `#9C2F24`
- Info: `#A63A2B` (same red, never a second hue)
- Disabled: `#6B5F50`

Dark mode, the desk at night:

- Canvas `#1F1913`, paper `#2A2318`, inset `#372D1F`, ink `#F2EBDD`,
  muted `#B0A28A`, rule `#4A3D2A`, edge `#8A7A5E`, inverse `#1F1913`,
  inverse paper `#F2EBDD`, accent `#E08A6D`, accent hover `#EFA98E`,
  on accent `#2A1409`, success `#8FD3AE`, warning `#EFC27E`,
  danger `#F0A297`, info `#E08A6D`, disabled `#B0A28A`.

Neutral ramp, one warm grey family, twelve steps:

- 0 `#FCFAF3`, 50 `#F6F1E7`, 100 `#EFE7D3`, 200 `#E3D6B6`,
  300 `#CDBD93`, 400 `#B3A075`, 500 `#94805F`, 600 `#6B5F50`,
  700 `#4A4436`, 800 `#38322A`, 900 `#211D18`, 950 `#171310`.

One accent hue: postmark red. The dark accent is the same hue lightened so
it still passes on dark paper. Status colours are earth tones in the same
family and always pair with an icon or a word, never colour alone. No
gradients anywhere. No violet, no indigo, no purple-blue anywhere. No glass,
no glow, no shimmer.

### One deviation from the brief, with numbers

The brief pins muted `#7A7266`. Measured on paper `#F6F1E7` it is 4.21:1,
on canvas 3.85:1, on inset 3.62:1, all below the 4.5:1 floor for small
secondary text. Muted ships as `#6B5F50`, the same warm grey family
darkened just enough to pass on paper (5.52:1), canvas (5.04:1) and inset
(4.74:1). The dark accent first candidate `#D97B63` also failed on inset
(4.47:1); the shipped dark accent `#E08A6D` passes everywhere (5.15:1 on
inset, 5.94:1 on paper).

Contrast targets: body text 4.5:1 or better, large text 3:1 or better.
Measured pairs are recorded in the Actuals section at the end of this file.

## Typeface

One face: Manrope, variable weight, loaded locally from
`@fontsource-variable/manrope`. It does display, headings, body, tables,
labels and numbers. No second face, no mono face: email addresses and
counts use Manrope at a smaller size with tabular figures
(`font-variant-numeric: tabular-nums` on body). Fraunces and IBM Plex Mono
were removed. Headings wrap balanced, paragraphs wrap pretty, so a last
line never strands one word.

Type scale, one size per role:

- Display (page titles): `clamp(2rem, 3.5vw, 3.25rem)`, weight 600
- Heading (section titles): `clamp(1.125rem, 2vw, 1.375rem)`, weight 680
- Body: `1rem`, line height 1.6
- Small (labels, meta): `.8125rem` and `.6875rem` for stamps only

Measure is 68ch. Hit targets are 40px desktop, 44px touch.

## Layout language

- Rail on the left, 208px, ink surface with paper text. One nav, five
  entries: Overview, Discover, Letter sets, People, Drafts, Replies, Chat.
- Ledger rows with hairline rules, tabular figures, truncated emails with
  the full value reachable, sortable by fit or name, filterable by email
  check and company.
- Letter sheets are 16px radius. Panels are 8px. Controls are 4px. Stamps
  are 2px. One radius per role, no exceptions.
- Buttons: one label per action everywhere (`Approve these drafts`,
  `Save draft`, `Look up a company`, `Look up in chat`). Filled postmark
  red is the primary action; filled ink is the secondary `primary`
  variant, used where red would clash, such as the skip link and buttons
  inside the dark ink action block. Ghost is the quiet secondary.
- Focus: 2px postmark red outline, 3px offset, on `:focus-visible` only.
  Skip link first in tab order.
- Stamps: double border (1px solid plus 1px outline offset 2px), postmark
  red, rotated -2deg, letterspaced capitals, small. Used for draft state
  on the letter, reply classification, and the email-checked mark in the
  lead drawer. Nowhere else. The stamp is the one place tracked capitals
  are allowed; everywhere else labels stay sentence case.
- The source sheet on Discover keeps its 3px postmark top rule with square
  corners, so the rule never fights a radius.

## Motion and animation plan

Duration palette, three steps, tokenised in the generator:
press 140ms, standard 200ms, slow 320ms. One ease curve for entrances,
`cubic-bezier(0.23, 1, 0.32, 1)`; exits use `cubic-bezier(0.3, 0, 1, 1)`
and run shorter than entrances (140ms against 200ms). Transform and
opacity only, never layout properties, never opacity alone for an
important state change. No decorative pulse. No scroll entrances. No route
transitions. The command palette has no entrance at all: it opens from the
keyboard, so it appears instantly.

Per screen:

- Overview: the activity sheet slides in with the shared thread entrance
  (200ms, ease-out). Summary counts are tabular, so they never shift.
- Discover: the coverage result slides in with the shared thread entrance
  when a check lands (keyed by company, so a new check replays it).
- Letter sets: list rows slide in together with the shared thread entrance,
  one container entrance, no per-item delay. Skeleton rows while loading.
- People: skeleton rows while loading. Sorting re-files rows with the
  hand-rolled FLIP move (transform only, 200ms), guarded under reduced
  motion so rows appear in place. The lead drawer enters in 300ms.
- Drafts: the letter sheet rises 6px with the letter entrance (200ms).
  The approval stamp fades through colour and border in 160ms when its
  state changes, never jumping.
- Replies: reply entries slide in together with the shared thread
  entrance. The classification stamp fades the same way.
- Chat: each message rises 6px with the message entrance (200ms).
- Page not found: the message block slides in with the shared thread
  entrance.
- Every screen: the toast slides and fades with Framer Motion
  `AnimatePresence` (enter 200ms, exit 140ms), because CSS cannot animate
  an unmount. Brand buttons have a clear pressed background as well as the
  0.97 press scale.

Reduced motion is tiered, not a collapse: under
`prefers-reduced-motion: reduce`, entrances become a 150ms opacity-only
fade, transforms are dropped, the FLIP is skipped, and the toast fades
with opacity only. Nothing teleports.

## Detail states

- Loading: skeleton rows in table-row shape (avatar block, line, count)
  while the People and Letter sets lists load, with a screen-reader-only
  status line. No shimmer, no pulse.
- Pressed: brand buttons darken to the accent hover colour on press, in
  addition to the scale. Touch targets show no grey tap flash.
- Toast: one toast at a time, bottom right, role status (alert on error),
  auto-dismiss, interruptible exit.
- Empty states: plain words, one action each.
- Offline: "Not connected." with the genuinely needed setup instruction,
  kept because the user asked for it.

## Copy changes

Every screen was rewritten in plain human words. The full list:

- Product name: "AI SDR Agent" to "Outreach" everywhere, including the
  document title, manifest, and noscript heading.
- Nav: "Campaigns" to "Letter sets", "Leads" to "People", "Draft mails"
  to "Drafts", "Agent chat" to "Chat", "SDR Agent" to "Outreach",
  "Company records" to "Companies", "WhatsApp bot" to "WhatsApp".
- Dashboard: "Start a campaign" to "Look up a company", "Research your
  first company" to "Look up your first company", summary strip to
  "Letter sets / Emails checked / Letters sent / Replies", "Outreach
  activity" to "Letters and replies", "Outreach pipeline" to "Where
  things stand", "Reply breakdown" to "What the replies said", "Gmail
  needs setup." to "Gmail needs connecting."
- Discover: "Check company coverage" to "Check a company", "Check
  coverage" kept, loading to "Checking your records", do-not-mail wording
  to do-not-write wording, "View campaigns" to "See the letter set",
  "Research in Agent chat" to "Look up in chat".
- Letter sets: title "Letter sets", counts "Leads" to "People",
  "View leads" to "See the people", "View replies" to "See replies",
  "No sends recorded" to "Nothing sent yet", "{rate}% reply rate" to
  "{rate}% replied".
- People: title "Who to write to", filters "All leads / Verified /
  Unverified" to "Everyone / Email checked / Email not checked", "Score"
  to "Fit", "No verified email" to "No email on file", badges
  "Verified / Unverified" to "Email checked / Not checked", sort
  "Highest score" to "Highest fit", "Name A-Z" to "Name A to Z".
- Lead drawer: role tiers rewritten in plain words, "Verified email /
  Unverified" stamp to "Email checked / Not checked", "Lead score" to
  "How good a fit", "Draft mail" to "Draft", "Other leads at" to
  "Other people at".
- Drafts: badge "Approval required" to "Needs approval", send-mode
  strings rewritten in plain words, "Company approval" and "Approve
  company drafts" to "Approve these drafts", empty body to "Ask in chat
  to look up a company and write drafts for its people."
- Replies: subtitle to "Read the replies and see what to do next.",
  "All classifications" to "All replies", "Reply breakdown" to "What the
  replies said", bounce follow-up to "Do not write to this address
  again.", empty body to "Replies appear here when someone writes back."
- Chat: title "Chat", subtitle "Give me a company name. I will find the
  people to write to and draft the letters.", greeting to "Which company
  should I look up?", persona label "Agent" to "Outreach",
  "Researching..." to "Looking it up...", error strings rewritten in
  plain words, toast "Agent request finished." to "Finished."
- Command palette: research actions to "Look up {company} and draft
  letters", group "Research" to "Look up".
- Agent steps (the six-step explainer): rewritten in plain words, from
  "Look up the company" through "Watch for replies".

Deliberately not changed: route paths (`/campaigns`, `/leads`) and
internal component and type names; seed demo data (company summaries and
Siva's own draft letter bodies) because that is the user's own content
and facts about companies, not interface copy.

## Skills applied

Read first: `~/workspace/design-playbook.md` and
`~/workspace/projects/design-skills-2026-11-29/skills-rules.md` sections 1
to 17. Applied strictly: Uizze slop counts per screen (manual count
against the stated scale, the paid library was not bought), Anthropic
frontend-design (subject first, one typeface, motion answers action),
Hallmark floor (tokens only, no `transition: all`, `overflow-x: clip`,
focus-visible, reduced motion, no invented metrics, no tracked caps
outside stamps, no purple-blue gradient, no card in card), boraoztunc
better-* (concentric radii, optical alignment, shadows for elevation and
borders for structure, interruptible transitions, tabular numbers,
semantic colour tokens, space grouping, native elements first, visible
focus, 44px targets, errors that announce, plain verb-first copy), UI UX
Pro Max pre-delivery checklist, Taste house rules (real data only, one
button pair, one radius scale, keyboard and head checks), Emil motion
rules (easing curves, durations, press scale, transform and opacity only,
no `transition: all`), Vercel web and writing guidelines (active voice,
sentence case headings, no banned words, no em dashes), stop-slop for
copy, Impeccable detect, Unslop detector (33 rules), interface-design
review order (accessibility, layout, writing, typography, colours, UI).

New open-source skills, section 17 of skills-rules.md, used per screen:

- theme-factory: ran against the brief palette and the two closest
  presets, Golden Hour and Desert Rose. Neither improves the plan:
  Golden Hour terracotta measures about 4.0:1 on paper (fails the 4.5
  floor), its mustard would add a second accent, and FreeSans has no
  character next to Manrope. No palette or font change. The warm-paper
  direction is confirmed, not changed. Applies to all screens.
- motion-design: personality Corporate (200-400ms, 0-3% overshoot);
  duration palette of three tokenised; enter longer than exit by 30-50ms;
  the one-third rule (no more than a third of elements in active motion,
  no motion travels more than a third of the screen without a keyframe
  change); paper material at 1.0x duration; never opacity-only for
  important state changes. Applies to all screens. Its "always three
  motion layers" rule was not applied to tool UI: an ambient layer would
  be decoration, which the brief bans.
- framer-motion-core, framer-motion-react, framer-motion-variants: the
  toast only, `AnimatePresence` with initial/animate/exit variants, enter
  200ms, exit 140ms, shared ease curve, `useReducedMotion` for
  opacity-only under reduced motion. Applies to all screens through the
  shell. The variants pattern is the framer-motion-variants shape.
- framer-motion-layout: considered for the People row sort and rejected:
  layout animations on `tr` elements are fragile, and the hand-rolled
  FLIP is e2e tested. The FLIP stays.
- framer-motion-gestures: not applied, no drag or swipe surfaces.
  framer-motion-scroll: not applied, scroll-linked motion is banned by
  the playbook.
- accessible-animation: tiered reduced motion (entrances become a 150ms
  opacity fade instead of teleporting), FLIP guarded with a matchMedia
  check, toast opacity-only under reduced motion. Applies to all screens.
- micro-interaction: press feedback at 0.96 scale, asymmetric enter and
  exit, micro-interactions in 100-250ms. Applies to all screens.
- dxe-ui-motion-polish: confirms the shared ease curve and that
  keyboard-triggered actions get no animation, which is why the command
  palette entrance was removed. Applies to the palette.
- animation-performance, 60fps-animation, optimize-web-animations:
  transform and opacity only, measure before editing. Applies to all
  screens.
- apple-design: instant press feedback. mobile-native: tap highlight
  removed, `100dvh` shell, hover gating. Applies to all screens.
- oklch-skill: confirms the oklch-with-hex-fallback token approach
  (values converted from hex, so in gamut by construction). Applies to
  the token system.
- break-ui: worst-case data verification, long names and emails, no dev
  toggle shipped. Applies to People.
- learn-taste: this record captures the user's corrections.
- framed-grid-layout: one border colour, sections snap to the shared
  grid. Applies to all screens.
- visual-style-presets warm-paper-light: confirms the direction; the
  brief wins on values. Applies to all screens.
- minimalist-ui: applied selectively (warm monochrome, flat, plain copy,
  tight tracking), but not its Lucide ban, since Lucide is the project's
  pinned single icon set. Applies to all screens.
- wcag-audit-patterns: contrast, focus and keyboard verification frame.
  interaction-design, make-interfaces-feel-better, frontend-ui-engineering:
  applied through the better-interface review. Applies to all screens.

Not applied, with reason:

- scroll-world: paid backends, needs Siva's approval and budget. Not run.
- ThinkUI: needs Siva's account key. Not run.
- Stitch MCP: not configured. Not run.
- Uizze paid reference library: not bought, Siva's call. Not used. The
  Uizze slop counts in this record are the manual count against the
  stated scale.
- Diagram Design / Archify: no diagrams ship in this app surface.
- Frontend Slides: no slide deck in this project.
- industrial-brutalist-ui: direction conflicts with the pinned letterpress
  studio.
- high-end-visual-design: bans Lucide and 1px borders, which conflicts
  with the pinned icon set and the hairline ledger language; its variance
  mandate conflicts with one-system consistency.
- staggered-word-reveal: scroll-triggered word reveals; the playbook bans
  scroll entrances.
- canvas-design: poster and art direction, not app UI.
- vercel-react-view-transitions: route transitions rejected by the Emil
  frequency gate; React 18 has no ViewTransition component.
- gestures: no gesture surfaces. prototype: the brief pins one direction,
  no variant picker requested.
- tailwind-v4 / tailwindcss: the project is Tailwind v3; migration is out
  of scope and a behaviour risk.
- GSAP skills (gsap-core, gsap-performance, gsap-react,
  gsap-scrolltrigger, gsap-timeline, cinematic-gsap-lenis-motion-system):
  GSAP and Lenis are not the stack; framer-motion is the named React
  library; scroll-jacking is banned.
- lottie-animation: no Lottie assets, no rendered animation files
  requested.
- animation-on-scroll, page-transition-animation: scroll and route motion
  rejected.
- masked-reveal, progressive-blur: marketing reveal and blur effects,
  not this tool UI.
- container-lines: decorative line system; the ledger already uses
  hairlines.
- swiss-design as a system: the brief wins on Manrope and the 68ch
  measure; its one-accent rule already holds.
- bencium-innovative-ux-designer: its own rule says not to use it for
  routine UI fixes or applying an existing design system.

## Logic

Logic stays intact. No behaviour changes except presentation: the
People row sort animation, the toast animation, the skeleton rows, and
the drawer entrance timing. If a logic defect turns up, it gets a
regression test that fails on the base before the fix.

One honest cost, recorded: adding framer-motion for the toast grows the
main bundle from 156.68 kB (51.67 kB gzip) to 282.21 kB (92.07 kB gzip).
The toast is the only framer-motion use. The library was used because
the wave-4 instruction names the framer-motion skills for the frontend
animations; the cost is real and Siva can weigh it.

## Tests

- Frontend unit (`npm test`): 8 passing, 0 failing.
- Frontend e2e (`npm run test:e2e`): 10 passing, 0 failing.
- Backend (`python -m pytest tests/`): 95 passing, 3 skipped.

Test updates for the new copy: tokens test name and signature assertions
now match "Outreach" and "postmark"; the e2e spec titles and strings now
match the new labels ("Letter sets", "Who to write to", "Drafts",
"Chat", "Look up ... and draft letters", "Email checked", "Search
people", "Approve these drafts").

## Screenshots

Local only, never pushed: `docs/redesign/wave4/screenshots/`. 51 files:
24 before (8 routes x 3 widths: 1440, 768, 390, light theme), 24 after
(same 8 routes x 3 widths), plus a dark-theme overview at 1440 and two
break-ui People shots with very long names and emails at 1440 and 390.
All 48 report `scrollWidth` equal to the viewport, zero overflow. The
dark spot check and both break-ui shots also report zero overflow.

## Actuals

### Tests (all run in this checkout)

Before (base head `5c19a35e`): frontend unit 8 pass, e2e 10 pass,
backend 95 pass and 3 skipped. After: frontend unit 8 pass, e2e 10
pass, backend 95 pass and 3 skipped. Build green.

### Detectors

Uizze slop count, manual against the stated scale, per screen (8 routes):
0 slop on every screen. Sheets 16px, panels 8px, controls 4px, stamps
2px; one accent hue, postmark red; 0 emoji; 0 gradients; one label per
action; one warm grey family. No violet, no indigo, no purple-blue
anywhere, verified by grep over the source.

Impeccable detect: source scan 0 findings (26 files). Running app, all
8 routes: one finding each, `cream-palette`, waived with reason: the
cream paper is the brief-pinned letterpress palette, hex-pinned and
deliberate, not a reflex off-white. One advisory on the overview
(straggler word "days" alone on the last line), fixed by adding
`text-wrap: pretty` to body copy. One real finding on Discover,
`border-accent-on-rounded` (3px accent border on an 8px radius card),
fixed by giving the source sheet square corners. URL scans needed a
`--no-sandbox` Chrome shim because the VM runs as root; the shim only
adds the flag, it changes no page.

Unslop detector: `--list-rules` shows exactly 33 rules. 23 files
scanned, 1 finding, `tracked-caps-label` on the `.stamp` rule, waived
with reason: the stamp is the postmark motif itself, the one place
tracked capitals are allowed, and the same finding was waived on the
same grounds in wave 3.

Hallmark sloplint (`src --scope app`): final 7 findings, 1 FAIL and 6
WARNs. The FAIL is gate 67, `.stamp: uppercase tracked 0.14em in a label
role`, the same stamp motif, waived with the same reason as the Unslop
finding: removing the tracked capitals would remove the brief-pinned
postmark itself. Fixed during this run: FAIL 15 (the stamp transitioned
`outline-color`, which would fade the focus ring; now colour and border
only), FAIL 19 (en dash in "Name A-Z", now "Name A to Z"), FAIL 24a and
REFLEX 24b (stamp padding 3px 8px off the 4px scale, now
`var(--space-1) var(--space-2)`), REFLEX 64 (font-mono on email cells,
now the body face), and 4 F6 WARNs (tabular figures, fixed with
`tabular-nums` on body). The 6 remaining WARNs were reviewed: 3x gate 41
(dark surface with no text colour) are false positives, the text colour
is inherited ink from body and flips with the same theme switch as the
surface; 2x gate 70 (success text with no request behind it) are false
positives, the approve posts go to `/api/approve`; 1x F24 (hairline
border under a soft shadow on the modal) is kept deliberately, the border
is the ledger edge and the shadow lifts the sheet above the scrim.

Better-interface review, in order:

- Accessibility: focus-visible 2px accent outline, skip link first in
  tab order, 40px desktop and 44px touch targets, aria labels on
  icon-only controls, status and alert roles on toasts and outages,
  tiered reduced motion, all contrast pairs pass. Applied.
- Layout: one grid, hairlines, 68ch measure, one radius per role, zero
  overflow at 1440, 768 and 390, dark spot check clean, break-ui long
  name check clean. Applied.
- Writing: plain human words, sentence case, no banned words, no em
  dashes in new copy, one label per action. Applied.
- Typography: one face, one size per role, tabular figures, balanced
  headings, pretty paragraphs. Applied.
- Colours: palette as listed, one accent hue, status colours always
  paired with an icon or a word, no gradients. Applied.
- UI: skeleton rows for list loading, pressed states on brand buttons,
  stamp fade on status change, interruptible toast exit, no entrance on
  the keyboard-triggered palette. Applied.

### Contrast (measured WCAG ratios, all above the 4.5:1 bar)

Light / dark: ink on paper 14.88 / 13.09, muted on paper 5.52 / 6.20,
muted on canvas 5.04 / 6.95, muted on inset 4.74 / 5.38, accent on paper
5.72 / 5.94, on-accent on accent 5.72 / 6.67, edge on paper 3.71 / 3.72
(minimum 3 for the large-text and non-text use).

### Screenshots

51 files under `docs/redesign/wave4/screenshots/`, local only. See the
Screenshots section above.

### Push

Committed directly to main, no pull request, per Siva's standing rule.
Snapshot push only, text paths only, screenshots excluded. Secret scan
0 hits before the push.
