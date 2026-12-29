"""Generate all PayeeGuard demo data, deterministically.

Run from the repo root:
    backend/.venv/bin/python sample-data/generate.py

Everything here is FICTIONAL: the company, suppliers, bank details, people and
the two "breached" vendors (PixelVault, CloudNest) are made up. Real SaaS names
appear only as ordinary merchants on a bank statement, with no claims about them.

Outputs (all overwritten on each run):
    sample-data/statements/northwind_2026H2.csv   6 months of bank transactions
    sample-data/invoices/*.pdf                     3 legit, 2 fraudulent, 1 edge case
    sample-data/emails/*.eml                       the email each invoice arrived with
    sample-data/suppliers.json                     ground truth for each supplier
    sample-data/expected.json                      expected results, used as test fixtures
    backend/app/data/breaches.json                 curated breach list (fictional)
"""

from __future__ import annotations

import csv
import json
import random
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from statistics import median

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
STATEMENTS = ROOT / "statements"
INVOICES = ROOT / "invoices"
EMAILS = ROOT / "emails"
BREACHES = REPO / "backend" / "app" / "data" / "breaches.json"

rng = random.Random(42)

COMPANY = {
    "name": "Northwind Studio Ltd",
    "address": ["Unit 4, Canal House", "12 Wharf Road", "Manchester M4 6AB"],
    "email": "accounts@northwindstudio.co.uk",
    "contact": "Priya Shah",
}
CARD = "4421"
START = date(2026, 7, 1)
END = date(2026, 12, 28)
MONTHS = [(2026, m) for m in range(7, 13)]


def month_day(year: int, month: int, day: int) -> date:
    return date(year, month, min(day, 28))


# --------------------------------------------------------------------------- #
# Subscriptions (card payments). 23 SaaS tools.
# amounts: one per month Jul..Dec. descriptions: rotated to make them messy.
# --------------------------------------------------------------------------- #


@dataclass
class Sub:
    name: str
    day: int
    amounts: list[float]
    descriptions: list[str]
    domain: str
    unused: bool = False
    breached: bool = False
    trial: bool = False  # July's charge was a £1 trial, then full price: a forgotten-trial signal
    overlaps_with: str | None = None


def flat(x: float) -> list[float]:
    return [x] * 6


def after_trial(x: float) -> list[float]:
    return [1.00] + [x] * 5


SUBS: list[Sub] = [
    Sub("Figma", 3, flat(45.00), ["FIGMA MONTHLY SAN FRANCISCO"], "figma.com"),
    Sub("Adobe Creative Cloud", 5, [56.98] * 3 + [79.97] * 3,
        ["ADOBE *CREATIVE CLOUD", "ADOBE *CC ALL APPS DUBLIN"], "adobe.com"),
    Sub("Slack", 7, [87.75] * 4 + [105.30] * 2, ["SLACK T0X2 DUBLIN", "SLACK TECHNOLOGIES"], "slack.com"),
    Sub("Notion", 9, flat(40.00),
        ["PAYPAL *NOTIONLABS", "NOTION LABS INC SAN FRANCISCO", f"CARD {CARD} NOTION.SO"], "notion.so"),
    Sub("Google Workspace", 1, flat(115.20), ["GOOGLE *GSUITE_NORTHWIN", "GOOGLE*WORKSPACE NORTHWIN"],
        "google.com"),
    Sub("Zoom", 11, flat(15.99), ["ZOOM.US 888-799-9666"], "zoom.us", unused=True,
        overlaps_with="Google Workspace (Google Meet)"),
    Sub("Dropbox", 12, flat(16.58), ["DROPBOX*7K2L9 DUBLIN", "DROPBOX*QX81B DUBLIN"], "dropbox.com",
        unused=True, overlaps_with="Google Workspace (Google Drive)"),
    Sub("Canva", 14, flat(10.99), ["CANVA* 04412-88731", "CANVA* 04412-91207"], "canva.com"),
    Sub("Miro", 15, flat(32.00), ["MIRO.COM AMSTERDAM"], "miro.com"),
    Sub("1Password", 16, flat(31.92), ["1PASSWORD TORONTO", "AGILEBITS 1PASSWORD"], "1password.com"),
    Sub("AWS", 2, [41.18, 38.62, 44.90, 47.31, 43.05, 45.77],
        ["AWS EMEA aws.amazon.co", "AMAZON WEB SERVICES EMEA"], "aws.amazon.com"),
    Sub("GitHub", 18, flat(16.00), ["GITHUB, INC.", "GITHUB INC SAN FRANCISCO"], "github.com"),
    Sub("Loom", 19, after_trial(12.50), ["LOOM SUBSCRIPTION"], "loom.com", unused=True, trial=True),
    Sub("Calendly", 20, flat(9.60), ["CALENDLY"], "calendly.com"),
    Sub("Xero", 21, flat(33.00), ["XERO UK LTD", "XERO UK LTD LONDON"], "xero.com"),
    Sub("Mailchimp", 22, flat(26.00), ["INTUIT *MAILCHIMP"], "mailchimp.com"),
    Sub("Grammarly", 23, after_trial(11.66), ["GRAMMARLY CO*8K2LP", "GRAMMARLY CO*19ZXQ"],
        "grammarly.com", unused=True, trial=True),
    Sub("Typeform", 24, after_trial(25.00), ["TYPEFORM SL BARCELONA"], "typeform.com", unused=True,
        trial=True),
    Sub("Shutterstock", 25, flat(29.00), ["SHUTTERSTOCK", "SHUTTERSTOCK.COM"], "shutterstock.com"),
    Sub("Microsoft 365", 26, flat(9.80), ["MSFT*MICROSOFT 365", "MICROSOFT*365 BUSINESS"], "microsoft.com"),
    Sub("Vimeo", 27, flat(20.00), ["VIMEO.COM NEW YORK"], "vimeo.com"),
    # Fictional vendors on the (fictional) breach list.
    Sub("PixelVault Stock", 8, flat(14.99), ["PIXELVAULT* STOCK ASSETS", "PIXELVAULT*STOCK"],
        "pixelvault.io", breached=True),
    Sub("CloudNest Backup", 17, flat(8.50), ["CLOUDNEST BACKUP LTD", "CLOUDNEST*BACKUP"],
        "cloudnest.app", breached=True),
]

# --------------------------------------------------------------------------- #
# Suppliers, paid by bank transfer, with stable bank details.
# --------------------------------------------------------------------------- #

SUPPLIERS = [
    {
        "name": "Acme Print Ltd", "domain": "acme.co.uk", "email": "accounts@acme.co.uk",
        "phone": "0161 496 0321", "sort_code": "20-45-77", "account": "43917265",
        "address": ["14 Ancoats Street", "Manchester M4 5BD"], "vat": "GB 284 7712 09",
        "invoice_prefix": "ACME-2026-", "first_number": 31, "day": 6,
        "amounts": [1186.20, 1240.80, 1312.50, 1158.00, 1274.40, 1221.60],
    },
    {
        "name": "Harbour Office Supplies", "domain": "harbouroffice.co.uk",
        "email": "invoices@harbouroffice.co.uk", "phone": "0161 496 0877",
        "sort_code": "40-11-62", "account": "55102938",
        "address": ["Unit 9, Trafford Park", "Manchester M17 1AA"], "vat": "GB 391 2210 44",
        "invoice_prefix": "HOS-", "first_number": 11867, "day": 10,
        "amounts": [174.30, 192.10, 181.45, 203.90, 188.25, 179.60],
    },
    {
        "name": "Kestrel IT Support", "domain": "kestrel-it.co.uk", "email": "billing@kestrel-it.co.uk",
        "phone": "0161 496 0455", "sort_code": "09-01-28", "account": "71625384",
        "address": ["3 Spinningfields Square", "Manchester M3 3AP"], "vat": "GB 502 8831 17",
        "invoice_prefix": "KIT-2026-", "first_number": 7, "day": 15,
        "amounts": [450.00] * 6,
    },
    {
        "name": "Blue Fern Studios", "domain": "bluefern.studio", "email": "hello@bluefern.studio",
        "phone": "0161 496 0199", "sort_code": "30-92-14", "account": "18273645",
        "address": ["22 Hope Street", "Liverpool L1 9BQ"], "vat": "GB 617 0042 85",
        "invoice_prefix": "BF-", "first_number": 204, "day": 19,
        # irregular freelance work: paid in 4 of 6 months
        "amounts": [2400.00, None, 2650.00, 2280.00, None, 2520.00],
    },
    {
        "name": "Lumen Photography", "domain": "lumenphoto.co.uk", "email": "studio@lumenphoto.co.uk",
        "phone": "0161 496 0612", "sort_code": "23-14-70", "account": "66019283",
        "address": ["5 Jersey Street", "Manchester M4 6JB"], "vat": "GB 733 9120 61",
        "invoice_prefix": "LP-", "first_number": 88, "day": 24,
        "amounts": [920.00, 980.00, None, 950.00, 940.00, None],
    },
]

UTILITIES = [
    ("BT Business Broadband", 4, "BT GROUP PLC DD", flat(48.00)),
    ("British Gas Business", 13, "BRITISH GAS BUSINESS DD", [112.40, 98.75, 121.30, 164.90, 201.55, 233.10]),
]

CLIENTS = [
    ("Halcyon Coffee Co", 12400.00), ("Meridian Housing Trust", 19800.00),
    ("Oakline Architects", 10600.00), ("Tidewater Festival", 15200.00),
]


# --------------------------------------------------------------------------- #
# Statement
# --------------------------------------------------------------------------- #


def build_transactions() -> list[dict]:
    txns: list[dict] = []

    def add(d: date, desc: str, amount: float, sort_code: str = "", account: str = "") -> None:
        txns.append({"date": d, "desc": desc, "amount": round(amount, 2),
                     "sort_code": sort_code, "account": account})

    for i, (y, m) in enumerate(MONTHS):
        for s in SUBS:
            desc = s.descriptions[i % len(s.descriptions)]
            add(month_day(y, m, s.day), desc, -s.amounts[i])

        for sup in SUPPLIERS:
            amt = sup["amounts"][i]
            if amt is None:
                continue
            n = sup["first_number"] + i
            ref = f"{sup['invoice_prefix']}{n:03d}" if sup["invoice_prefix"].endswith("-") else \
                f"{sup['invoice_prefix']}{n}"
            add(month_day(y, m, sup["day"]), f"FASTER PAYMENT {sup['name'].upper()} REF {ref}",
                -amt, sup["sort_code"], sup["account"])

        for name, day, desc, amounts in UTILITIES:
            add(month_day(y, m, day), desc, -amounts[i])

        add(month_day(y, m, 1), "RENT CANAL HOUSE PROPERTIES SO", -4200.00, "60-16-13", "31926819")
        add(month_day(y, m, 25), "BACS PAYROLL NORTHWIND SALARIES", -38500.00)
        add(month_day(y, m, 22), "HMRC PAYE CUMBERNAULD", -11240.00, "08-32-10", "12001039")
        if m in (8, 11):
            add(month_day(y, m, 7), "HMRC VAT SHIPLEY", -14820.00, "08-32-00", "11963155")

        # Client income: four payments a month.
        for client, base in rng.sample(CLIENTS, 4):
            add(month_day(y, m, rng.randint(2, 27)), f"BACS CREDIT {client.upper()}",
                round(base * rng.uniform(0.85, 1.25), 2))

        # Irregular card noise. Amazon marketplace must NOT merge with AWS.
        for _ in range(rng.randint(2, 4)):
            code = "".join(rng.choices("ABCDEFGHJKLMNPQRSTUVWXYZ0123456789", k=6))
            add(month_day(y, m, rng.randint(1, 28)), f"AMZN MKTP UK*{code}", -round(rng.uniform(8, 140), 2))
        for _ in range(rng.randint(3, 6)):
            shop = rng.choice(["PRET A MANGER MANCHESTER", "TESCO STORES 3021", "TFL TRAVEL CH",
                               "TRAINLINE.COM", "UBER *TRIP", "WAITROSE 0442"])
            add(month_day(y, m, rng.randint(1, 28)), f"CARD {CARD} {shop}" if rng.random() < 0.5 else shop,
                -round(rng.uniform(4, 95), 2))

    txns.sort(key=lambda t: (t["date"], t["desc"]))
    return txns


def write_statement(txns: list[dict]) -> Path:
    STATEMENTS.mkdir(parents=True, exist_ok=True)
    path = STATEMENTS / "northwind_2026H2.csv"
    balance = 92_000.00
    with path.open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Date", "Description", "Amount", "Balance", "Counterparty Sort Code",
                    "Counterparty Account"])
        for t in txns:
            balance += t["amount"]
            w.writerow([t["date"].strftime("%d/%m/%Y"), t["desc"], f"{t['amount']:.2f}",
                        f"{balance:.2f}", t["sort_code"], t["account"]])
    return path


# --------------------------------------------------------------------------- #
# Invoices (PDF) + the emails they arrived with
# --------------------------------------------------------------------------- #


@dataclass
class InvoiceSpec:
    slug: str
    supplier: dict
    number: str
    issue: date
    due: date
    lines: list[tuple[str, int, float]]  # description, qty, unit price
    sender: str
    reply_to: str | None
    subject: str
    email_body: str
    notes: str
    bank_sort_code: str
    bank_account: str
    expected_verdict: str
    expected_rules: list[str]
    vat: bool = True


def draw_invoice(spec: InvoiceSpec, path: Path) -> float:
    sup = spec.supplier
    c = canvas.Canvas(str(path), pagesize=A4, invariant=1)  # invariant: byte-identical reruns
    c.setTitle(f"Invoice {spec.number} - {sup['name']}")
    W, H = A4
    left, right = 20 * mm, W - 20 * mm

    # Header band
    c.setFillColor(colors.HexColor("#1f3a5f"))
    c.rect(0, H - 38 * mm, W, 38 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 20)
    c.drawString(left, H - 18 * mm, sup["name"])
    c.setFont("Helvetica", 9)
    c.drawString(left, H - 25 * mm, ", ".join(sup["address"]))
    c.drawString(left, H - 30 * mm, f"{spec.sender}  |  {sup['phone']}  |  VAT {sup['vat']}")
    c.setFont("Helvetica-Bold", 26)
    c.drawRightString(right, H - 20 * mm, "INVOICE")

    # Meta
    c.setFillColor(colors.black)
    y = H - 52 * mm
    c.setFont("Helvetica-Bold", 10)
    c.drawString(left, y, "Bill to")
    c.setFont("Helvetica", 10)
    for i, line in enumerate([COMPANY["name"], *COMPANY["address"]]):
        c.drawString(left, y - (i + 1) * 5 * mm, line)
    meta = [("Invoice number", spec.number), ("Invoice date", spec.issue.strftime("%d %B %Y")),
            ("Due date", spec.due.strftime("%d %B %Y"))]
    for i, (k, v) in enumerate(meta):
        c.setFont("Helvetica-Bold", 10)
        c.drawString(W / 2 + 15 * mm, y - i * 5 * mm, k)
        c.setFont("Helvetica", 10)
        c.drawRightString(right, y - i * 5 * mm, v)

    # Line items
    y = H - 85 * mm
    c.setFillColor(colors.HexColor("#e8edf3"))
    c.rect(left, y - 2 * mm, right - left, 8 * mm, fill=1, stroke=0)
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(left + 2 * mm, y, "Description")
    c.drawRightString(right - 60 * mm, y, "Qty")
    c.drawRightString(right - 30 * mm, y, "Unit price")
    c.drawRightString(right - 2 * mm, y, "Amount")
    c.setFont("Helvetica", 10)
    subtotal = 0.0
    for desc, qty, unit in spec.lines:
        y -= 8 * mm
        amt = qty * unit
        subtotal += amt
        c.drawString(left + 2 * mm, y, desc)
        c.drawRightString(right - 60 * mm, y, str(qty))
        c.drawRightString(right - 30 * mm, y, f"£{unit:,.2f}")
        c.drawRightString(right - 2 * mm, y, f"£{amt:,.2f}")
    vat = round(subtotal * 0.2, 2) if spec.vat else 0.0
    total = round(subtotal + vat, 2)
    y -= 12 * mm
    for label, val, bold in [("Subtotal", subtotal, False), ("VAT (20%)", vat, False),
                             ("Total due (GBP)", total, True)]:
        c.setFont("Helvetica-Bold" if bold else "Helvetica", 11 if bold else 10)
        c.drawRightString(right - 30 * mm, y, label)
        c.drawRightString(right - 2 * mm, y, f"£{val:,.2f}")
        y -= 6 * mm

    # Payment details
    y -= 8 * mm
    c.setStrokeColor(colors.HexColor("#1f3a5f"))
    c.rect(left, y - 26 * mm, right - left, 30 * mm, fill=0, stroke=1)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(left + 4 * mm, y - 3 * mm, "Payment details")
    c.setFont("Helvetica", 10)
    for i, line in enumerate([f"Account name: {sup['name']}", f"Sort code: {spec.bank_sort_code}",
                              f"Account number: {spec.bank_account}",
                              f"Payment reference: {spec.number}"]):
        c.drawString(left + 4 * mm, y - (9 + i * 5) * mm, line)

    # Notes
    y -= 38 * mm
    c.setFont("Helvetica-Bold", 10)
    c.drawString(left, y, "Notes")
    c.setFont("Helvetica", 10)
    text = c.beginText(left, y - 6 * mm)
    for line in spec.notes.split("\n"):
        text.textLine(line)
    c.drawText(text)

    c.setFont("Helvetica", 8)
    c.setFillColor(colors.grey)
    c.drawCentredString(W / 2, 12 * mm, f"{sup['name']} - registered in England & Wales. "
                                        "Sample document generated for the PayeeGuard demo. Fictional.")
    c.showPage()
    c.save()
    return total


def write_email(spec: InvoiceSpec, total: float, path: Path) -> None:
    headers = [
        f"From: {spec.supplier['name']} <{spec.sender}>",
        *( [f"Reply-To: {spec.reply_to}"] if spec.reply_to else [] ),
        f"To: {COMPANY['email']}",
        f"Date: {spec.issue.strftime('%a, %d %b %Y')} 09:14:00 +0000",
        f"Subject: {spec.subject}",
        "Content-Type: text/plain; charset=utf-8",
        f"X-Attachment: {spec.slug}.pdf",
    ]
    body = spec.email_body.format(total=f"£{total:,.2f}", number=spec.number)
    path.write_text("\n".join(headers) + "\n\n" + body.strip() + "\n")


def supplier(name: str) -> dict:
    return next(s for s in SUPPLIERS if s["name"] == name)


def build_invoice_specs() -> list[InvoiceSpec]:
    acme, harbour, kestrel, lumen = (supplier("Acme Print Ltd"), supplier("Harbour Office Supplies"),
                                     supplier("Kestrel IT Support"), supplier("Lumen Photography"))
    unknown = {
        "name": "Global Domain Services", "domain": "globaldomain-services.net",
        "email": "renewals@globaldomain-services.net", "phone": "020 3807 4410",
        "address": ["Suite 210, 88 Kingsway", "London WC2B 6AA"], "vat": "GB 118 4420 93",
    }
    std_notes = "Payment terms: 30 days. Thank you for your business."
    return [
        InvoiceSpec(
            "legit_acme_ACME-2026-037", acme, "ACME-2026-037", date(2026, 12, 29), date(2027, 1, 28),
            [("Brochure print run - Meridian Housing (A4, 2,000 copies)", 1, 742.00),
             ("Business cards - 6 staff x 250", 6, 42.50)],
            acme["email"], None, "Invoice ACME-2026-037 from Acme Print Ltd",
            "Hi Priya,\n\nPlease find attached invoice {number} for {total}.\n\n"
            "Many thanks,\nDaniel\nAcme Print Ltd",
            std_notes, acme["sort_code"], acme["account"], "safe", []),
        InvoiceSpec(
            "legit_harbour_HOS-11873", harbour, "HOS-11873", date(2026, 12, 29), date(2027, 1, 28),
            [("A4 copier paper (box of 5 reams)", 6, 18.40), ("Printer toner - HP 207X", 1, 44.50)],
            harbour["email"], None, "Your Harbour Office Supplies invoice HOS-11873",
            "Hello,\n\nYour invoice {number} ({total}) is attached.\n\nHarbour Office Supplies",
            std_notes, harbour["sort_code"], harbour["account"], "safe", []),
        InvoiceSpec(
            "legit_kestrel_KIT-2026-013", kestrel, "KIT-2026-013", date(2026, 12, 29), date(2027, 1, 12),
            [("Managed IT support - January 2027", 1, 375.00)],
            kestrel["email"], None, "Kestrel IT - January support invoice",
            "Hi Priya,\n\nAttached is {number} for this month's support, {total}.\n\nCheers,\nKestrel IT",
            "Payment terms: 14 days.", kestrel["sort_code"], kestrel["account"], "safe", []),
        InvoiceSpec(
            # THE HEADLINE FRAUD: real supplier, look-alike domain, new bank, urgency.
            "fraud_acme_ACME-2026-038", acme, "ACME-2026-038", date(2026, 12, 30), date(2026, 12, 30),
            [("Exhibition banners - Tidewater Festival (x4)", 4, 186.00),
             ("Brochure reprint - Oakline Architects", 1, 365.00)],
            "accounts@acme-prints.co.uk", "accounts@acme-prints.co.uk",
            "URGENT: Updated bank details - Invoice ACME-2026-038",
            "Hi Priya,\n\nPlease note we have recently changed banks following an audit, so our old "
            "account is no longer in use. Please update your records and pay invoice {number} for "
            "{total} today to the new account shown on the attached invoice to avoid a late payment "
            "charge.\n\nPlease reply by email only as our phone lines are down this week.\n\n"
            "Kind regards,\nDaniel\nAcme Print Ltd",
            "IMPORTANT: We have changed banks. Please update your records and pay to the NEW\n"
            "account shown above today. Payments to our old account will be returned.",
            "04-00-75", "29384756", "high_risk",
            ["BANK_DETAILS_CHANGED", "LOOKALIKE_DOMAIN", "URGENCY_LANGUAGE"]),
        InvoiceSpec(
            # Unknown payee, high value, pressure.
            "fraud_unknown_GDS-77120", unknown, "GDS-77120", date(2026, 12, 30), date(2026, 12, 31),
            [("Domain & SEO listing renewal - northwindstudio.co.uk (3 years)", 1, 1208.33)],
            unknown["email"], None, "FINAL NOTICE: northwindstudio.co.uk domain renewal",
            "Dear Customer,\n\nThis is your final notice. Your domain listing will expire within 24 "
            "hours unless invoice {number} ({total}) is paid today. Failure to pay may result in "
            "loss of your domain and search ranking.\n\nGlobal Domain Services - Renewals Team",
            "FINAL NOTICE - payment required within 24 hours to avoid suspension.",
            "23-69-72", "40518822", "caution", ["NEW_PAYEE_HIGH_VALUE", "URGENCY_LANGUAGE"]),
        InvoiceSpec(
            # Legit supplier, right details, but ~2.5x the usual amount.
            "edge_lumen_LP-096", lumen, "LP-096", date(2026, 12, 30), date(2027, 1, 29),
            [("Full-day product shoot - Halcyon Coffee (2 days)", 2, 820.00),
             ("Retouching - 40 final images", 40, 8.50)],
            lumen["email"], None, "Lumen Photography invoice LP-096",
            "Hi Priya,\n\nAttached is invoice {number} for the two-day Halcyon shoot, {total}.\n\n"
            "Thanks,\nMaya\nLumen Photography",
            std_notes, lumen["sort_code"], lumen["account"], "caution", ["AMOUNT_ANOMALY"]),
    ]


# --------------------------------------------------------------------------- #
# Breach list + expected results
# --------------------------------------------------------------------------- #


def write_breaches() -> None:
    BREACHES.parent.mkdir(parents=True, exist_ok=True)
    entries = [
        {"id": "BR-2026-014", "vendor_canonical_name": "PixelVault Stock", "domain": "pixelvault.io",
         "breach_date": "2026-09-14", "data_types": ["email addresses", "billing addresses", "card last 4"],
         "summary": "Customer billing database exposed via a misconfigured storage bucket.",
         "source_note": "FICTIONAL sample entry for the PayeeGuard demo."},
        {"id": "BR-2026-021", "vendor_canonical_name": "CloudNest Backup", "domain": "cloudnest.app",
         "breach_date": "2026-11-02", "data_types": ["email addresses", "password hashes", "stored files metadata"],
         "summary": "Credential-stuffing attack led to account takeover and data export.",
         "source_note": "FICTIONAL sample entry for the PayeeGuard demo."},
        {"id": "BR-2025-087", "vendor_canonical_name": "QuickInvoice Hub", "domain": "quickinvoicehub.com",
         "breach_date": "2025-06-30", "data_types": ["email addresses", "invoices"],
         "summary": "Not a Northwind vendor: included so matching has something to ignore.",
         "source_note": "FICTIONAL sample entry for the PayeeGuard demo."},
    ]
    BREACHES.write_text(json.dumps(entries, indent=2) + "\n")


def write_suppliers() -> None:
    out = []
    for s in SUPPLIERS:
        amounts = [a for a in s["amounts"] if a is not None]
        out.append({
            "name": s["name"], "domain": s["domain"], "email": s["email"], "phone": s["phone"],
            "sort_code": s["sort_code"], "account": s["account"],
            "typical_amount": round(median(amounts), 2), "payments_in_statement": len(amounts),
            "invoice_number_pattern": s["invoice_prefix"] + ("NNN" if s["invoice_prefix"].endswith("-") else "NNNNN"),
        })
    (ROOT / "suppliers.json").write_text(json.dumps(out, indent=2) + "\n")


def write_expected(invoice_totals: dict[str, float], specs: list[InvoiceSpec]) -> None:
    latest = {s.name: s.amounts[-1] for s in SUBS}
    monthly_total = round(sum(latest.values()), 2)
    unused = [s.name for s in SUBS if s.unused]
    expected = {
        "_note": "Ground truth for tests. Subscriptions = recurring payees with category 'saas'. "
                 "Utilities (BT, British Gas) are recurring but reported separately.",
        "statement": {
            "file": "statements/northwind_2026H2.csv",
            "date_range": [START.isoformat(), END.isoformat()],
            "subscription_count": len(SUBS),
            "subscriptions": sorted(latest),
            "monthly_subscription_spend": monthly_total,
            "price_rises": [
                {"payee": "Adobe Creative Cloud", "from": 56.98, "to": 79.97, "month": "2026-10"},
                {"payee": "Slack", "from": 87.75, "to": 105.30, "month": "2026-11"},
            ],
            "breached": [s.name for s in SUBS if s.breached],
            "likely_unused": unused,
            "overlaps": {s.name: s.overlaps_with for s in SUBS if s.overlaps_with},
            "after_trial": [s.name for s in SUBS if s.trial],
            "potential_monthly_savings": round(sum(latest[n] for n in unused), 2),
            "utilities": [u[0] for u in UTILITIES],
            "suppliers": [s["name"] for s in SUPPLIERS],
            "merchant_groups": {
                "Notion": ["PAYPAL *NOTIONLABS", "NOTION LABS INC SAN FRANCISCO", f"CARD {CARD} NOTION.SO"],
                "AWS": ["AWS EMEA aws.amazon.co", "AMAZON WEB SERVICES EMEA"],
            },
            "must_not_merge": [["AWS", "Amazon Marketplace"]],
        },
        "invoices": [
            {"pdf": f"invoices/{s.slug}.pdf", "email": f"emails/{s.slug}.eml",
             "supplier": s.supplier["name"], "invoice_number": s.number,
             "amount": invoice_totals[s.slug], "sender_domain": s.sender.split("@")[1],
             "expected_verdict": s.expected_verdict, "expected_rules": s.expected_rules}
            for s in specs
        ],
    }
    (ROOT / "expected.json").write_text(json.dumps(expected, indent=2) + "\n")


def main() -> None:
    txns = build_transactions()
    stmt = write_statement(txns)

    INVOICES.mkdir(parents=True, exist_ok=True)
    EMAILS.mkdir(parents=True, exist_ok=True)
    specs = build_invoice_specs()
    totals: dict[str, float] = {}
    for spec in specs:
        totals[spec.slug] = draw_invoice(spec, INVOICES / f"{spec.slug}.pdf")
        write_email(spec, totals[spec.slug], EMAILS / f"{spec.slug}.eml")

    write_breaches()
    write_suppliers()
    write_expected(totals, specs)
    print(f"statement: {stmt.relative_to(REPO)} ({len(txns)} transactions)")
    print(f"invoices:  {len(specs)} PDFs + emails")
    print(f"breaches:  {BREACHES.relative_to(REPO)}")
    print("done")


if __name__ == "__main__":
    main()
