# Review: PayeeGuard 60-second showcase

- 60 s, 1920×1080, 60 fps. Same look as the 10-second film: dark ground, one accent (#E5483D), guidelines and crosshairs, a progress line on the bottom guide, pixel-block dissolve at every chapter change (4.5, 11, 19, 37, 42.5, 51, 54.5, 57.5 s). Silent.
- Chapters: title (0–4.5) · the problem (4.5–11, FBI IC3 2024 figure as cited in the README) · payee ledger (11–19) · Invoice Check: drop files, genuine invoice, fake invoice PDF → evidence → stamp, unusual invoice (19–37) · drafted verification email (37–42.5) · Spend Audit (42.5–51) · Dashboard (51–54.5) · tech stack (54.5–57.5) · repo and call to action (57.5–60).
- Every product screen is a crop of a real screenshot of the running app (`capture.mjs` → `assets/shots/`, `crop.py` → `assets/crops/`), offline AI mode, fictional demo data.
- `hyperframes check`: 0 errors. Warnings kept: `film_silent` (no music source available without a HeyGen sign-in), `first_frame_empty` (the title letters pop in from nothing, as in the 10-second film), a few `line_unread` lines held 1.7–2 s against a 2–2.4 s guideline, and `nested_structure_needs_subcomposition` on the guide overlay (editability only).
- Inspected: every sub-step at its settled state in snapshots, the dissolve seams, and 12 frames of the rendered MP4. No overlaps or cut-off text.
- Weakest shots: the supplier rows of the Payees table and the Spend Audit subscription rows, where the app's 13–14 px text ends up about 20 px tall; the caption under each carries the point.
