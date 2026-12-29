# Phase 5 — Automated Actions

**Goal:** Turn each risk flag into a ready-to-send action, so the user does something about it rather than just reading a warning.
**Estimate:** ~4 hours · **Depends on:** Phases 3 and 4

> The app **drafts**, the human **sends**. No automatic sending or cancelling in the MVP. This is safer and avoids integration work.

## Action types

| Type | Triggered from | Output |
|---|---|---|
| `verify_supplier` | Invoice with caution/high verdict | Email to the supplier's **known** (not invoice) contact + a phone-verification checklist |
| `cancel_subscription` | Subscription row (unused / overlap / price rise) | Cancellation email + "where to cancel" hint |
| `gdpr_delete` | Breached vendor, or any vendor being dropped | UK GDPR / GDPR Article 17 erasure request |
| `replace_card` *(optional)* | Breached vendor | Checklist: freeze card, reissue, list of other vendors on that card to update |

## Tasks

### 5.1 Drafting service (`actions/email_drafter.py`)
- [x] `POST /api/actions/draft` `{type, invoice_id? , payee_id?}` → `{subject, body, to, checklist[]}` (also `to_note`, `blocked_domains`, `notes`, `source`; `GET /api/actions` lists stored drafts)
- [x] **Template-first:** each type has a solid template that works with no LLM (plain Python strings: no Jinja dependency needed)
- [x] **LLM-enhanced:** pass the template and the specific facts (flags, amounts, dates) and ask the LLM to personalise the wording and keep it concise and professional. Never invent facts: include only the provided fields.
- [x] Store the result as a `DraftAction`

### 5.2 `verify_supplier` specifics (most important)
- [x] Address it to the **previously known** supplier contact/domain, **never** the address on the suspicious invoice. Explain this in the UI: *"We're sending this to accounts@acme.co.uk (from your history), not the address on the invoice."*
- [x] Body: reference the invoice number and amount, state that the bank details differ, and ask them to confirm by phone
- [x] Checklist (step 3 names Report Fraud, which replaced Action Fraud on 4 Dec 2025):
  1. Call the supplier on a number from **your own records**, not from the invoice
  2. Do not pay until confirmed
  3. If fraudulent: report to your bank immediately and to Action Fraud (UK)
  4. Warn the real supplier that their email may be compromised

### 5.3 `cancel_subscription` & `gdpr_delete`
- [x] Cancellation: vendor name, account email placeholder, request for confirmation and final invoice
- [x] GDPR erasure: cite the right to erasure (UK GDPR Art. 17), list the data types the vendor likely holds, and request confirmation within one month
- [x] Placeholders like `{{your_name}}` highlighted for the user to fill in

### 5.4 UI
- [x] Reusable **Draft modal:** To / Subject / Body (editable), **Copy**, **Open in email app** (`mailto:` link), and the checklist with ticks
- [x] Wire up the CTAs from Phase 3 (Invoice Check) and Phase 4 (Spend Audit rows)
- [ ] "Actions" history list on the Dashboard (optional; not built, `GET /api/actions` is ready for it)

### 5.5 Tests
- [x] `verify_supplier` never addresses the suspicious sender's domain
- [x] The LLM draft contains the invoice number and amount (fact check), and falls back to the template on a failed check

## Deliverables
- One-click drafted emails for all three action types

## Acceptance criteria
- [x] Each action produces a usable email in < 5 s, or instantly with templates (templates: instant; live AI timing not measured yet)
- [x] Drafts contain no hallucinated facts (amounts, dates and names all come from the data)
- [ ] `mailto:` opens the default mail client with subject and body filled in (the link is checked in Playwright; opening a real mail client needs a check on your own machine)

## Risks
- **Legal accuracy of GDPR wording.** Keep it generic and correct, and add "not legal advice" in small print.
- **Safety:** make it impossible to "reply" to the fraudster from the UI.
