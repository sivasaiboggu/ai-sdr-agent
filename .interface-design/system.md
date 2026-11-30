# Outreach ledger

AI SDR Agent is a sales workspace for researching companies, finding verified people, reviewing draft mail, and tracking outreach. The pipeline gives the work an order. Lead rows and mail sheets keep the records legible.

## Master

| Role | Light anchor |
| --- | --- |
| Ink | `#18212D` |
| Muted text | `#4B5969` |
| Workspace | `#F2F4F7` |
| Sheet | `#F9FCFF` |
| Divider | `#CFD6DF` |
| Action and focus | `#194FAA` |

Use Archivo for headings, body, controls, and figures. Use tabular figures for changing counts. Headings use 1.1 line-height and body uses 1.6 with a 68-character measure. Status text uses semantic tones. Use Lucide with 1.5 px strokes alongside regular text and 2 px alongside stronger text. Keep labels visible.

Use the 4 px spacing grid. Group gaps are 24 or 32 px, and local gaps are 4 to 12 px. Use 0, 4, 8, and 16 px radii. Keep records flat and reserve elevation for overlays. Cap the workspace at 1320 px. Use a 40 px desktop target and 44 px touch target. Focus appears immediately. Pointer feedback uses background and transform only, with reduced-motion support. Preserve both theme modes.

## Overrides

- **Overview.** Give the next task the inverse surface. Set the pipeline beside it and keep totals and send history in the main column.
- **Agent chat.** Keep the composer below the transcript. Show the current run and its draft records in the second column. Stack at phone width.
- **Leads.** Use a proper table with aligned score and verification fields. Reflow into labeled records at phone width. Open the existing lead drawer from a name.
- **Pipeline.** Show the stage order with numbered marks, a check for completion, and explicit state text. Outline focus on controls only.
- **Draft mails.** Keep the recipient index beside the letter. Put the subject first and give company approval its own footer. Preserve the existing eligibility checks and show failed approval beside the action.
