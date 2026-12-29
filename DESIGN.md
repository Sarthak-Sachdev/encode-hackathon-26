# DESIGN.md — PayeeGuard "Ledger"

**This file wins** whenever a design tool, component library or snippet disagrees with it.
Direction pinned by the user on 2026-12-29: variant **A · Ledger** of the Invoice Check prototypes
(`docs/redesign/directions/A-ledger.png`), chosen over B · Instrument and C · Plain answer.
Product truth lives in `PRODUCT.md`.

## 1. The idea
A careful bookkeeper's ledger on good paper. Warm off-white pages, black ink, ruled lines, figures
set in a mono face so pennies line up. The app is calm and quiet, and **red ink only appears when
money is at risk**, as a rubber stamp a person can't miss. Precision is the decoration.

- Operate screens (Dashboard, Payees, Audit, Invoice Check, Upload): restraint, ruled tables, density
  where it helps comparison. Persuade screen (/welcome): bigger type, one bold stamp moment.
- Words do the work: every state is a sentence a non-expert understands.

## 2. Colour
Tokens live in `frontend/app/globals.css` (`@theme`). Use the token names, never raw hex in components.

| Token | Hex | Use |
|---|---|---|
| `paper` | #F4F1EA | page background |
| `sheet` | #FBFAF6 | raised surfaces: cards, table body, drawer, modal |
| `sunken` | #ECE7DC | wells, inputs on sheet, hover rows, code/evidence blocks |
| `rule` | #D8D2C4 | 1 px rules, borders, dividers |
| `ink` | #1C1B19 | primary text, primary buttons (paper text), 2 px header rules |
| `ink-2` | #4A4740 | secondary text (8.2:1 on paper) |
| `ink-3` | #605C53 | tertiary text, labels (5.9:1 on paper); never lighter for text |
| `risk` | #B3261E | high risk: stamp, icon, "this invoice" evidence (5.8:1 on paper) |
| `risk-tint` | #F5DFDA | high-risk wash behind evidence, never behind body text blocks |
| `caution` | #8A5A00 | caution: stamp, icon, text (5.3:1 on paper) |
| `caution-tint` | #F3E6C8 | caution wash |
| `safe` | #2E6B3C | safe: tick, label (5.7:1 on paper) |
| `safe-tint` | #DCE9DB | safe wash |
| `focus` | #1F4E8C | keyboard focus ring only |

Rules:
- **Colour means risk, and only risk.** Actions, navigation and links are ink. Green, ochre and red never
  appear on a button, nav item or decoration.
- **Never colour alone:** every risk colour comes with an icon (✓ ! ✕) **and** a word (Safe to pay, Caution,
  High risk / Serious, Worth checking). The three verdicts also differ in **shape** (§6).
- Text contrast ≥ 4.5:1 against its actual background. No text lighter than `ink-3`.
- Category tags (Payroll, Supplier, Subscription…) are neutral: `ink-2` text, `rule` outline.

## 3. Type
| Role | Face | Notes |
|---|---|---|
| Display / headings / verdict stamp | **Source Serif 4** (600–700) | the ledger voice; headings only, never UI labels |
| UI and body | **IBM Plex Sans** (400–600) | everything people read and click |
| Figures and references | **IBM Plex Mono** (400–500) | money, sort codes, accounts, invoice numbers, domains, dates in tables; `tabular-nums` |

Scale (px, line-height): 12/16 caption · 14/20 small · 16/24 body · 18/28 lead · 22/28 h3 · 28/34 h2 ·
36/42 h1 · 52/56 display (landing only). Money in tables right-aligned, mono, `tabular-nums`.
Uppercase only for short column heads and eyebrow labels (≤ 3 words, tracking 0.12em, 12 px, `ink-3`).
Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.

## 4. Space, layout, radius, elevation
- 4 px base; steps 4, 8, 12, 16, 24, 32, 48, 64.
- App frame: top bar (logo + nav), content max-width 1200 px, 40 px side padding (16 px on phones).
- Tables are ledgers: a **2 px ink rule** above the column heads, 1 px `rule` between rows, no zebra, no
  outer card shadow. Numeric columns right-aligned.
- Radius: 2 px (sheets, inputs, tags), 4 px (buttons), stamps 2 px. Nothing pill-shaped except the
  segmented control's track.
- Elevation: flat. The only shadow is for overlays (drawer, modal, toast):
  `0 16px 40px -12px rgb(28 27 25 / 0.28)`. Overlay scrim: ink at 30%.

## 5. Motion
- 160 ms ease-out for hovers and state changes; 220 ms for overlays (slide + fade).
- One signature moment: the verdict stamp lands (scale 1.04 → 1, opacity 0 → 1, 200 ms). Landing page may
  reveal sections on scroll (opacity + 8 px rise), once.
- `prefers-reduced-motion: reduce` → no transforms, opacity only or none.
- No looping, pulsing, parallax or glow.

## 6. Components
- **Verdict** (Invoice Check, the most important component): the stamp leads.
  - High risk: rotated −2°, 3 px `risk` double-weight border, serif uppercase "✕ Do not pay yet", sub-line
    "High risk · N of 8 checks failed". Loud on purpose.
  - Caution: upright, 2 px `caution` border, "! Check first", "Caution · N of 8 checks flagged".
  - Safe: no stamp. A quiet line with a `safe` ✓ disc: "✓ Safe to pay · all 8 checks passed".
  - Then the backend's summary sentence in serif 28 px, then the matched payee line.
- **Evidence ledger:** columns *What we checked · Previously · This invoice*; high flags first. "This invoice"
  values in `risk` mono with a wavy underline for high, `caution` for medium. Severity is icon + word at the
  start of the row, never a grey tag at the end.
- **Buttons:** primary = `ink` fill, `sheet` text, 4 px radius, 40 px tall; secondary = 1 px `ink` outline;
  quiet = underlined ink text. Focus: 2 px `focus` outline, 2 px offset. Disabled: 40% opacity + not-allowed.
- **Segmented control** (Used / Not used, filters): `sunken` track, selected segment `sheet` with ink text
  and 1 px rule; `aria-pressed`/radio semantics.
- **Inputs:** `sheet` fill, 1 px `rule` border, ink focus border + focus ring; placeholder `ink-3`.
- **Drop zone:** 1.5 px dashed `ink-3` border on `sheet`, serif prompt; dragging → solid ink border.
- **Drawer (payee) and modal (draft email):** `sheet`, overlay shadow, Radix focus trap, Escape closes,
  labelled title. In the draft modal the **checklist comes first**; the recipient block message is `risk`
  with ✕ and text.
- **Empty states:** serif sentence + one ink button + a quiet link to the demo statement.
- **Loading:** skeleton rules (sunken bars) shaped like the content; invoice check shows its 3 steps.
- **Errors:** inline, `risk` ✕ icon + sentence that says what to do next. Never a raw status code.
- **Mark:** a serif "P" set in a ruled square (ledger stamp); favicon is the same.

## 7. Don'ts
Purple or blue gradients, glassmorphism, glows, emoji, pill badges in many hues, uppercase everywhere,
Inter/Geist, card grids of identical KPI tiles with icons, invented numbers or testimonials.
