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

## At the end of each phase
- Update `status.json` (the progress slide reads it).
- Add the new screen to `SHOTS` in `capture.mjs`.
- In `build.js` → `IMAGES`, swap the concept sketch for the real screenshot (`concept: false`).
  Concept sketches carry a caption saying so, so evaluators never mistake a mock-up for the product.
- `make deck`, check the slides, commit `PayeeGuard.pptx`.
