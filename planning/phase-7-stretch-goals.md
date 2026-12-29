# Phase 7 — Stretch Goals (only if time remains)

**Rule:** Only start a stretch goal if Phase 6's demo-reliability checklist is complete. Each item must be behind a flag so it can't break the demo.

Ranked by **demo value ÷ effort**:

| # | Stretch goal | Effort | Demo value | Notes |
|---|---|---|---|---|
| 1 | **Domain age check** (WHOIS/RDAP) | Low | High | "This domain was registered 3 days ago" is a powerful extra flag (`NEW_DOMAIN`). RDAP is a free JSON API. Cache results. |
| 2 | **Email header analysis** (SPF/DKIM/DMARC results from `Authentication-Results`) | Low–Med | Med | Parse headers from uploaded `.eml`; flag `fail`/`softfail`. |
| 3 | **Forward-to-check inbox** | Med | High | A dedicated address (e.g. via a Mailgun/SendGrid inbound webhook) that runs the check and replies with a verdict. |
| 4 | **Card exposure map** | Low | Med | If the statement shows card last-4: "Card ••4421 is held by 17 vendors, 2 breached. Reissue it, then update these 15." |
| 5 | **Multiple bank CSV formats** | Low–Med | Low | Auto-detect column mappings (an LLM can map headers once). |
| 6 | **Open Banking sandbox** | High | High | Connect a sandbox bank account via an AIS provider; replaces CSV upload. Great "real product" signal but risky in a hackathon. |
| 7 | **Accounting integration** (Xero/QuickBooks sandbox) | High | Med | Pull bills and suppliers directly. |
| 8 | **Approval workflow** | Med | Low | Second-person approval for high-risk invoices over £X. |
| 9 | **Weekly digest email** | Low | Low | "This week: 1 new subscription, 1 price rise, 0 risky invoices." |

## Post-hackathon roadmap (for the pitch's "what's next" slide)
1. Open Banking + Xero/QuickBooks integrations → no manual uploads
2. Inbox add-in (Gmail/Outlook) → invoices checked automatically on arrival
3. Accountant mode → one accountant monitors 50 client businesses
4. Bank white-label → offered as a pre-payment check inside business banking apps
