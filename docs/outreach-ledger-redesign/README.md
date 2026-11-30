# Outreach ledger redesign

Built on main at `2e68405a23260878acc5a0025ae36c4b9ff37fba`. The unmerged logic commit `a46c6ef` changes 19 files and has no frontend overlap. The earlier local UI draft did not enter this work.

## What main shipped

| Route | Screen and baseline behavior |
| --- | --- |
| `#/` | Overview. Record loading, first-company prompt, no activity or replies, demo and partial-outage notices, and record reload. |
| `#/discover` | Discover. Idle coverage form, initial coverage check, validation, unavailable coverage with reload, and company-specific results. |
| `#/campaigns` | Campaigns. Loading, all records or review queue, no matches or no records, and partial-outage reload. Query parameters represent queue, company, and search. |
| `#/leads` | Leads. Loading, empty register or no matches, partial-outage reload, and a drawer for a selected person. Query parameters represent company, search, verification, and sort. |
| `#/drafts` | Draft mails. Loading, empty review queue, partial-outage reload, edit/save, and company approval. Query parameters represent company and selected draft or recipient. Approval exposes delivery mode, pending submission, and failure or result. |
| `#/replies` | Replies. Loading, no classified replies, partial-outage reload, and company-scoped records. |
| `#/chat` | Agent chat. Initial prompt, connection check, offline and reconnect, validation, streamed work, response, and interrupted-run recovery. |
| Fallback | Page not found with links back into the workspace. |

The shared shell also has a command palette, mobile navigation dialog, and a lazy-route fallback with reload after a render failure. PipelineSteps is a component on Overview and Agent chat with done, in progress, needs approval, and queued states. It has no route of its own. Company approval is part of Draft mails.

The source theme used Archivo and IBM Plex Mono, a twelve-step blue-grey ramp, navy primary actions, semantic status tones, separate light and dark modes, CSS fallbacks and OKLCH values mirrored in `frontend/src/lib/tokens.json`, 4 px spacing increments, and 2, 4, and 8 px radii.

## References and decisions

- Attio desktop keeps list settings alongside the records. [Mobbin](https://mobbin.com/explore/screens/e51d3bc0-8613-4fe2-b543-08878bd05111)
- Attio mobile keeps filtering separate from the main list. [Mobbin](https://mobbin.com/explore/screens/63628476-7bd8-4a09-ac52-e56ea73dc019)
- Linear keeps the workspace navigation quieter than the work area. [Mobbin](https://mobbin.com/explore/screens/a0193431-e1b3-44c4-b1a2-1d1f4a017ccc)
- Front gives record selection and reading separate spaces. [Mobbin](https://mobbin.com/explore/screens/3e18c118-95a2-4448-af5f-e78a0b148442)
- Index uses type to establish hierarchy in a restrained workspace. [Minimal Gallery](https://minimal.gallery/index/)

The second design pass moved the pipeline beside the review task and kept it visible in Chat before the first run. This gives the main surface a clear reading order. A slightly blue-tinted sheet replaced pure white after the Hallmark scan. The [design system](../../.interface-design/system.md) records the master and the screen overrides.

## Ranked review and changes

Applied the original better-interface domains in order, starting with accessibility. Then used the Interface Design review on each surface and its deslop pass on the branch. Reviewed production Chromium renders, CSS and JSX, axe results in both themes, loading and error captures, and existing interaction tests. Impeccable critique and audit used a sequential design and evidence review.

| Rank | Surface | Finding and resolution |
| --- | --- | --- |
| High | Approval | A failed approval disappeared with the toast. The error now stays beside the approval control with an announced alert. The existing button can retry, and the edit fields expose invalid state. |
| Medium | Pipeline and Overview | The run stages appeared farther down the screen or disappeared while idle. Overview now pairs the next action with its pipeline. Chat keeps the rail visible and uses explicit text for all four stages. |
| Medium | Leads | Mobile values lost their column context. Rows now label company, email, and score. The empty register links to Chat. The lead drawer keeps the same keyboard entry and exit. |
| Medium | Chat | “New research” only revealed suggestions. “Show research suggestions” describes that action. Draft links share “Review drafts.” |
| Low | Shared chrome | Decorative dots and the selected navigation stripe competed with the labels. The chrome now uses text, restrained fill, and Lucide. Hallmark also prompted replacement of raw spacing and generated default palette values with project tokens. |

The pipeline stays readable without animation. The subject leads the approval sheet, and delivery mode and recipients sit beside approval. The primary action uses the flat blue in both themes. Focus rings appear without transition. Pointer motion uses background and transform only, with 140 ms ease-out and a reduced-motion override. Native forms, row buttons, select controls, details, and dialogs retain their keyboard flows. Theme and geometry checks include touch targets, wrapping, focus restoration, and both color schemes.

### Uizze manual count

Scale declared before counting: square, 4, 8, and 16 px. One blue accent and one slate-grey family. The green, amber, and red tones carry explicit status meanings. Lucide supplies action and status icons.

| Surface | Accent hues | Outside-scale radii | Emoji in controls or headings | Gradients | Duplicate action labels | Glass or blur |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Overview | 1 | 0 | 0 | 0 | 0 | 0 |
| Agent chat | 1 | 0 | 0 | 0 | 0 | 0 |
| Leads and lead drawer | 1 | 0 | 0 | 0 | 0 | 0 |
| PipelineSteps in Overview and Chat | 1 | 0 | 0 | 0 | 0 | 0 |
| Draft mails and company approval | 1 | 0 | 0 | 0 | 0 | 0 |
| Campaigns and review queue | 1 | 0 | 0 | 0 | 0 | 0 |
| Discover | 1 | 0 | 0 | 0 | 0 | 0 |
| Replies | 1 | 0 | 0 | 0 | 0 | 0 |
| Page not found | 1 | 0 | 0 | 0 | 0 | 0 |

### Scope and waivers

- **Hallmark.** Static checks cover the built output. The environment blocks browser navigation to local files, so rendering uses the same build over loopback HTTP. Gate 39b is waived for the recipient row. A multiline record selector needs room for both the name and company. Gate 72 is waived for the Overview totals, which have 20 px of side padding. The rendered heuristic treats a large numeric value like prose. The report keeps the lower-severity warnings for inherited dark text color, digit-free labels, modal edge contrast, and sample-letter wrapping.
- **Anthropic, boraoztunc, Taste, and Interface Design.** Used an asymmetrical workspace with one strong focal point, the ledger vocabulary, real product components, and semantic surface differences. These are working screens with scrollable records. Marketing hero conventions, photography, and promotional copy do not belong here. Default real records still come from the existing API. The screenshot harness uses the existing sample fixture.
- **Better rules, Vercel, UI Skills, and Emil.** Used tokenized contrast and type roles, visible focus, native semantics, keyboard and reduced-motion verification, a capped measure, and photo-free layouts. Used `.97` press scale from the task’s Emil rule. Existing plots and numeric labels retain the project's formatting. The UI Skills website returned HTTP 403, so the original `fixing-accessibility` skill came from the author’s repository. The registry’s fix order informed the review.
- **UI UX Pro Max.** Recorded the domain design system as Master and Overrides in the project. Used the built browser and accessibility checks for delivery. The local generator was unavailable.
- **Impeccable.** Used the original upstream detector. It returned an empty finding array on the final build. The manual critique used the production captures and the audit used Chromium, axe, and state checks. Independent-agent critique was unavailable for this run.
- **Unslop Anything.** The requested `SKILL.md` did not exist. Used Impeccable and the Uizze manual count. No Unslop output.
- **ThinkUI and BenjaminUIX.** ThinkUI and Stitch were unconfigured. No diagrams, slide deck, clone, or scroll-world were in scope.
- **Stop-slop.** Reviewed changed interface text, the report, and commit message for direct verbs, existing product vocabulary, and shorter recovery instructions. Existing draft bodies belong to product records and retain their wording.

## Checks and evidence

Run shell commands from the project root unless the row says `frontend`.

| Command | Result |
| --- | --- |
| `git ls-remote origin refs/heads/main` | Baseline was `2e68405a`. |
| GitHub compare, base `2e68405a`, head `a46c6ef` | One unmerged commit, 19 files, zero frontend overlap. |
| `npm run build` in `frontend` | TypeScript and Vite passed. |
| `npm test` in `frontend` | 8 passed. |
| `CHROME_BIN=/usr/bin/chromium npm run test:e2e` in `frontend` | 10 passed. Covers approval eligibility and refresh, edit and approval versioning, interrupted chat, keyboard focus, filters, and recovery. |
| `.venv/bin/python -m pytest tests/ -q` | 94 passed, 3 skipped, 1 failed on both baseline and redesign. See the resume defect below. |
| `npm run build && cp -a dist /tmp/sdr-before && node e2e/serve-proof.mjs /tmp/sdr-before 4176` in `frontend` on baseline | Served the baseline production build and bundled proof fixture. |
| `node e2e/serve-proof.mjs dist 4177` in `frontend` | Served the redesigned production build and the same fixture. |
| `CHROME_BIN=/usr/bin/chromium node e2e/proof.mjs http://127.0.0.1:4176 before /workspace/work/evidence captures` in `frontend` | 36 checks, no failures. |
| `CHROME_BIN=/usr/bin/chromium node e2e/proof.mjs http://127.0.0.1:4177 after /workspace/work/evidence captures` in `frontend` | 36 checks, no failures. |
| `CHROME_BIN=/usr/bin/chromium node e2e/proof.mjs http://127.0.0.1:4177 audit /workspace/work/evidence` in `frontend` | 72 route renders and eight overlay audits, no axe violations or overflow in either theme. |
| `node /workspace/work/states.mjs http://127.0.0.1:4176 before /workspace/work/evidence` and `node /workspace/work/states.mjs http://127.0.0.1:4177 after /workspace/work/evidence` | At 390, 768 and 1440 px, passed loading, empty, unavailable and reload for Overview, Leads and Draft mails, offline and reconnect for Chat, invalid Chat input, and rejected approval with retry available. |
| `IMPECCABLE_HOME=/workspace/work/impeccable-cache /workspace/work/impeccable/.agents/skills/impeccable/scripts/impeccable detect --json dist` in `frontend` | Empty finding array. Zero P0 and P1 findings. |
| `node /workspace/work/hallmark/skills/hallmark/scripts/sloplint.mjs dist` in `frontend` | Zero static failures. |
| `CHROME_PATH=/workspace/work/hallmark-chromium HALLMARK_PUPPETEER=/workspace/work/hallmark-tools node /workspace/work/hallmark/skills/hallmark/scripts/sloplint.mjs dist/assets/*.css --render --scope app --url 'http://127.0.0.1:4177/#/' --url 'http://127.0.0.1:4177/#/chat' --url 'http://127.0.0.1:4177/#/leads' --url 'http://127.0.0.1:4177/#/drafts'` in `frontend` | Zero failures. Two reflex findings waived above. Chromium produced 20 renders. |
| `git diff --check` | Passed. |

The [before-and-after captures](captures/) show nine views at 390, 768, and 1440 px, including the filtered campaign queue and both pipeline instances. Filenames begin with `before-` or `after-`. The sample people, companies, and counts come from the repo’s browser fixture. They represent test records.

**Pre-existing defect.** `tests/test_round9_logic.py::test_default_resume_path_resolves_to_a_real_file` fails because neither default path contains the expected `Sivasai_Boggu_Resume.pdf` in this checkout. An unconfigured sender relying on that path would have no attachment. The redesign leaves the test and backend source intact.
