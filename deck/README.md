# Evaluator deck

`PayeeGuard.pptx` is the deck shown to the hackathon evaluators. It is rebuilt at the end of
**every phase** so it always reflects what actually works.

```bash
make deck   # from the repo root
```

What that does:
1. `capture.mjs` starts the app on spare ports (offline AI mode, throwaway DB) and screenshots it with Playwright into `assets/app-*.png`; it also renders the demo invoice PDFs.
2. `sketches/render.mjs` draws Excalidraw-style diagrams (rough.js + Caveat font) into `assets/sketch-*.png`.
3. `build.js` assembles the slides with pptxgenjs, including speaker notes.

## What the judges require (Encode hackathon)
Evaluation is online (Google Meet) from **30 Dec 2026, 10:00 PM**: **5 min presentation + 3 min Q&A**.
The PPT is submitted through the submission form, and must cover:
1. Problem and proposed solution → slides 2–4
2. Key features and functionalities → slides 5–7
3. Tech stack and technical implementation → slide 8
4. Practical feasibility and real-world applications → slide 9
5. Operating costs, API charges or subscription costs → slide 9 (upper estimates; swap in measured
   costs from the Claude Console usage page: the `rows` table in `build.js`, marked with a comment)
6. Scalability, future scope and development plans → slide 10
7. Individual roles and contributions → slide 11 (solo build)

Judging: originality and innovation; technical implementation; UI/UX; practical utility and impact.
Submission also needs: GitHub link, demo video (`docs/DEMO_RECORDING.md`), project description; a live link is optional.
Speaker notes carry the timing for each slide (total 5:00). Keep it at about 12 slides.

## At the end of each phase
- Update `status.json` (the progress slide reads it).
- Add the new screen to `SHOTS` in `capture.mjs`.
- In `build.js` → `IMAGES`, swap the concept sketch for the real screenshot (`concept: false`).
  Concept sketches carry a caption saying so, so evaluators never mistake a mock-up for the product.
- `make deck`, check the slides, commit `PayeeGuard.pptx`.
