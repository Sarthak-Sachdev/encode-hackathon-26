# Redesign research (stage 2, 2026-12-29)

Sources: UI UX Pro Max v2.15.0 local database (`search.py`), queries noted below. 21st (`taste_recall`, `find`) and
the shadcn MCP were **not available** in this session (MCP servers pending approval; 21st also needs an API key), so
components are built in shadcn's pattern on its underlying Radix primitives from npm, restyled to DESIGN.md.

## Palettes (`-d color`: "fintech security trust", "banking fraud alert dashboard")
| Source palette | Primary | Background | Notes | Fit for PayeeGuard |
|---|---|---|---|---|
| Banking / Traditional Finance | #0F172A ink | #F8FAFC | navy + gold accent, destructive #DC2626 | Strong: ink as the action colour frees green/amber/red for risk only (critique F2, F3) |
| Insurance Platform | #0369A1 | #F0F9FF | blue trust, green accent | Blue reads "corporate SaaS"; weaker identity |
| Fintech / Crypto | #F59E0B gold on #0F172A | dark | gold + purple | Gold collides with the caution amber |
| Cybersecurity Platform | #00FF41 on black | dark | terminal green | Hacker aesthetic: wrong for owners and bookkeepers |

Takeaway: a neutral, high-contrast action colour (ink), with saturated colour reserved for the three verdicts.

## Type pairings (`-d typography`: "fintech financial precise trustworthy dashboard tabular numbers")
| Pairing | Heading / Body | Notes |
|---|---|---|
| Financial Trust | IBM Plex Sans / IBM Plex Sans (+ Plex Mono) | trustworthy, excellent for data, has tabular figures |
| Dashboard Data | Fira Code / Fira Sans | precise, technical |
| Corporate Trust | Lexend / Source Sans 3 | readability first |
| Calistoga + Inter + JetBrains Mono | display / UI / data labels | warmer, editorial |

## Data tables and status (`-d ux`, `-s shadcn`)
- Semantic `<table>` with `thead`/`tbody`; DataTable pattern for sort/filter (client-side here: no API change).
- Wide tables: horizontal scroll inside the box, or cards on phones.
- **Never colour alone**: pair status colour with an icon and a word (matches PRODUCT.md).
- Text contrast ≥ 4.5:1; badges as one atomic status message, not competing live regions.
- Dialog for the drafted email (focus trap, Escape, labelled title).

## Style references (`-d style`: "fintech precise minimal swiss")
Minimalism / Swiss: grid-based, high contrast, essential elements, few shadows. Good base for the "Operate" screens;
the landing page (Persuade mode) can be bolder.
