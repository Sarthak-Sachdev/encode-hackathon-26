# Recording the final demo video

You record the demo **on your own computer**: the app runs locally, you drive it in a browser
and capture the screen. This guide gets you from a fresh clone to a finished video.

> Status: the whole demo flow works (Phases 0–6), in the "Ledger" redesign (see `DESIGN.md`). The shot list below was run end to end
> 3 times in a row with both `make demo` and `make demo-offline` after the redesign, with no errors (about 6 s a
> run when driven by a script; your take will be about 3 minutes). Your talking script and
> answers to likely judge questions are in [QA_PREP.md](QA_PREP.md).

## 1. One-time setup (≈10 minutes)

**You need:** Git, Python 3.11+, Node.js 20+ (22 recommended), and `make`
(built in on macOS/Linux; on Windows use WSL, or see "Windows" below).

```bash
git clone https://github.com/sarthak-sachdev/encode-hackathon-26.git
cd encode-hackathon-26
make setup
```

**AI credentials** (for the live AI steps): either

```bash
ant auth login        # or put ANTHROPIC_API_KEY=... in .env
```

ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart

No key, or shaky Wi-Fi at the venue? Use `make demo-offline`: every AI step switches to its
rule-based fallback and the demo still works end to end.

## 2. Before every take (pre-flight checklist)

- [ ] `git pull` to get the latest code, then `make setup` if dependencies changed
- [ ] `make check-llm` ends with "All AI steps ran live." (every line says `live AI`), or you've decided to record offline
- [ ] `make demo` (resets the database to a clean state and starts both servers)
- [ ] Open http://localhost:3000. The footer of every page shows **Backend: OK** (and whether AI is on).
- [ ] Do a full dry run, then click **Reset demo** (the faint link at the bottom right of every
      page; it asks first) so the recorded take starts clean. It empties the database, the same as
      restarting `make demo`, and opens Upload Statement.
- [ ] Have these files ready in a Finder/Explorer window to drag in:
  - `sample-data/statements/northwind_2026H2.csv`
  - `sample-data/invoices/legit_acme_ACME-2026-037.pdf`
  - `sample-data/invoices/fraud_acme_ACME-2026-038.pdf` + `sample-data/emails/fraud_acme_ACME-2026-038.eml`
  - (optional) `fraud_unknown_GDS-77120.pdf`, `edge_lumen_LP-096.pdf`

## 3. Screen and browser setup

- Resolution **1920×1080** (or record a 1920×1080 region). Browser zoom 110–125% so text reads on a projector.
- Use a clean browser profile or a guest window: no bookmarks bar, no extensions, no other tabs.
- Turn on **Do Not Disturb** / Focus mode. Close Slack, email, anything that pops up.
- Hide the desktop clutter and the dock/taskbar if you can.
- Use a headset or external mic; record in a quiet room.

## 4. Recording tools (all free)

| OS | Tool | How |
|---|---|---|
| macOS | QuickTime / Screenshot app | `Cmd+Shift+5` → Record Selected Portion → Options → choose microphone |
| Windows | Xbox Game Bar or Clipchamp | `Win+Alt+R` to start/stop (Game Bar records one window) |
| Any | **OBS Studio** (recommended) | Display Capture + Mic source, 1920×1080, 30 fps, output MP4 |

Settings: MP4 (H.264), 1080p, 30 fps. Record a few seconds of silence first to check levels.

## 5. Shot list (≈3 minutes, from `planning/phase-6-polish-and-demo.md`)

| Time | On screen | Say |
|---|---|---|
| 0:00 | Title slide, or the landing page at http://localhost:3000/welcome | The hook: one fake "we've changed banks" email costs a small studio thousands. |
| 0:30 | Upload Statement → drop `sample-data/statements/northwind_2026H2.csv` | "This is Northwind Studio's real-world-messy bank export." |
| 0:45 | Dashboard / Spend Audit | £755/month on 23 subscriptions, 2 breached vendors, 2 price rises, 5 likely-unused tools (~£981/year). |
| 1:05 | Breached vendor → Draft GDPR deletion | "One click, and the request to delete our data is ready." |
| 1:20 | Payees → Acme Print Ltd | "We've paid Acme every month, always to the same account." |
| 1:30 | Invoice Check → legit Acme invoice | "Safe to pay" with a tick: all 8 checks passed. |
| 1:45 | Invoice Check → fraud Acme invoice + email | The red "Do not pay yet" stamp, then the evidence table: changed bank details, look-alike domain, urgency. |
| 2:15 | Verify with supplier | It writes to the *real* Acme address from your supplier records, never the fraudster's; try typing the fraud domain to show it's blocked. |
| 2:30 | Back to Dashboard ("Open this invoice" links straight back to it) | Close: "Every pound leaving your business, checked." |

Tips: move the mouse slowly, pause a beat on each verdict, and record the voice-over
separately if live narration is hard. Trimming the start and end is fine; avoid cuts in the
middle of the fraud catch so judges can see it is real.

## 6. Editing and export

- Trim with QuickTime (`Cmd+T`), Clipchamp, iMovie, DaVinci Resolve or Shotcut.
- Optional: captions (CapCut and Clipchamp auto-generate them), a title card, background music at low volume.
- Export **MP4, 1080p**. Keep it under the hackathon's time limit.
- Upload as **unlisted** on YouTube (or to Google Drive with link sharing) and paste the link into the submission and the README.
- Videos are git-ignored (`recordings/`, `*.mp4`, `*.mov`). Don't commit them.

## Troubleshooting

| Problem | Fix |
|---|---|
| Dashboard says "Backend: unreachable" | Is `make dev` still running? Is something else on port 8000? `make dev BACKEND_PORT=8001` and set `NEXT_PUBLIC_API_URL` in `frontend/.env.local`. |
| Port 3000 in use | `make dev FRONTEND_PORT=3001` and open that port. |
| AI step slow or failing | Re-record with `make demo-offline`. |
| Data looks wrong after experimenting | Click **Reset demo** (bottom right), or restart `make demo`. `make data` regenerates the sample files. |

### Windows (without WSL)
Run the two servers in two terminals:

```powershell
cd backend;  python -m venv .venv; .venv\Scripts\pip install -r requirements.txt -r ..\sample-data\requirements.txt
.venv\Scripts\uvicorn app.main:app --reload --port 8000
# second terminal
cd frontend; npm install; npm run dev
```
To reset the demo, click **Reset demo** at the bottom right of the app (or stop the backend and delete `backend\payeeguard.db`).
