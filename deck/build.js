// Builds deck/PayeeGuard.pptx, the evaluator deck. Run `make deck` (captures screenshots,
// renders sketches, then runs this). Edit status.json at the end of each phase; swap a
// concept sketch for a real screenshot in IMAGES once the feature exists.
const pptxgen = require("pptxgenjs");
const path = require("path");
const fs = require("fs");
const { applyTheme } = require(process.env.PPTX_SKILL_DIR
  ? path.join(process.env.PPTX_SKILL_DIR, "scripts/apply_theme.js")
  : "./apply_theme.js");

const A = (f) => path.join(__dirname, "assets", f);
// Width / height of a PNG, read from its header, so a re-cropped screenshot never gets stretched.
const pngRatio = (file) => {
  const b = fs.readFileSync(file);
  return b.readUInt32BE(16) / b.readUInt32BE(20);
};
const shot = (f, extra = {}) => ({ file: A(f), ratio: pngRatio(A(f)), ...extra });
const status = JSON.parse(fs.readFileSync(path.join(__dirname, "status.json"), "utf8"));

// Swap these to real screenshots as phases ship (e.g. spendAudit: A("app-audit.png")).
const IMAGES = {
  problem: shot("sketch-problem.png", { concept: false }),
  architecture: shot("sketch-architecture.png", { concept: false }),
  invoiceCheck: shot("app-invoice-fraud.png", { concept: false }),
  spendAudit: shot("app-audit.png", { concept: false }),
  gpam: shot("sketch-gpam.png", { concept: false }),
  payeeNotion: shot("app-payee-notion.png", { concept: false }),
  actions: shot("app-actions-verify.png", { concept: false }),
  pdfLegit: shot("pdf-legit_acme_ACME-2026-037.png"),
  pdfFraud: shot("pdf-fraud_acme_ACME-2026-038.png"),
};

const THEME = {
  name: "PayeeGuard",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B2B2C", lt1: "FFFFFF", dk2: "0B3B3C", lt2: "EEF4F2",
    accent1: "12B76A", accent2: "E5484D", accent3: "F5A524", accent4: "3E7CB1",
    accent5: "7A5AF8", accent6: "5B6B6C", hlink: "3E7CB1", folHlink: "7A5AF8",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "PayeeGuard: evaluator deck";
pres.author = "PayeeGuard team";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, M = 0.6;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.3, w: 9.5, h: 1.6,
      fontSize: 54, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 4.05, w: 9.5, h: 1.2,
      fontSize: 22, color: "B7D7CF", valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.35, w: W - 2 * M, h: 0.9,
      fontSize: 34, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "PayeeGuard · Encode Hackathon 2026", options: { x: M, y: H - 0.45, w: 6, h: 0.3,
      fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: W - M - 0.6, y: H - 0.45, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});

// ---------- Helpers ----------
function title(slide, text) { slide.addText(text, { placeholder: "title" }); }
function text(slide, str, opts) { slide.addText(str, { isTextBox: true, margin: 0, color: C.text1, fontSize: 16, ...opts }); }

function image(slide, key, { x, y, w, h, caption = true, name }) {
  const img = IMAGES[key];
  // Fit inside the box, keeping the aspect ratio.
  let iw = w, ih = w / img.ratio;
  if (ih > h) { ih = h; iw = h * img.ratio; }
  const ix = x + (w - iw) / 2, iy = y + (h - ih) / 2;
  slide.addImage({ path: img.file, x: ix, y: iy, w: iw, h: ih, objectName: name ?? key,
    altText: name ?? key, shadow: { type: "outer", color: "9AA7A6", opacity: 0.35, blur: 6, offset: 2, angle: 90 } });
  if (caption && img.concept) {
    text(slide, "Concept sketch: replaced with a live screenshot once this phase ships", {
      x: ix, y: iy + ih + 0.08, w: iw, h: 0.3, fontSize: 11, italic: true, color: C.accent6, objectName: key + " caption" });
  }
  return { ix, iy, iw, ih };
}

function card(slide, { x, y, w, h, head, body, color = C.accent1, headSize = 18, bodySize = 14, fill = C.background2, name }) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill },
    line: { color: fill }, objectName: (name ?? head) + " card" });
  slide.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.28, w: 0.22, h: 0.22, fill: { color },
    line: { color }, objectName: (name ?? head) + " dot" });
  text(slide, head, { x: x + 0.6, y: y + 0.18, w: w - 0.8, h: 0.42, fontSize: headSize, bold: true,
    color: C.text2, fontFace: THEME.headFontFace, objectName: (name ?? head) + " head" });
  if (body) text(slide, body, { x: x + 0.6, y: y + 0.62, w: w - 0.8, h: h - 0.75, fontSize: bodySize,
    valign: "top", objectName: (name ?? head) + " body" });
}

function stat(slide, { x, y, w, big, small, color = C.accent2, name }) {
  text(slide, big, { x, y, w, h: 1.0, fontSize: 54, bold: true, color, fontFace: THEME.headFontFace, objectName: name + " number" });
  text(slide, small, { x, y: y + 1.0, w, h: 0.8, fontSize: 15, color: C.text1, valign: "top", objectName: name + " label" });
}

// ---------- Slides ----------
// 11 slides for a 5-minute pitch + 3-minute Q&A. They follow the judges' required topics:
// problem & solution, key features, tech stack, feasibility & costs, scalability & future, team roles.
// Speaker notes carry the timing (total ≈ 5:00).
pres.addSection({ title: "Intro" });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Intro" });
  s.addText("PayeeGuard", { placeholder: "title" });
  s.addText("Every pound leaving your business, checked.\nCatches fake invoices and unseen card billers before small businesses pay them.",
    { placeholder: "body" });
  text(s, "Encode Hackathon 2026 · Open Innovation · Solo build\nFinance & FinTech · Cybersecurity & Privacy · AI & Automation", {
    x: M, y: 6.2, w: 9, h: 0.8, fontSize: 14, color: "B7D7CF", objectName: "track" });
  s.addShape(pres.shapes.OVAL, { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "badge" });
  text(s, "£", { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fontSize: 120, bold: true, color: C.background1, align: "center",
    valign: "middle", fontFace: THEME.headFontFace, objectName: "badge glyph" });
  s.addNotes("[0:00–0:15] A small studio gets an email from a supplier it pays every month. Same logo, same tone: " +
    "'we've changed banks, please pay today'. They pay, and the money is gone. PayeeGuard stops that, and also shows " +
    "every vendor quietly billing the company card.");
}

pres.addSection({ title: "Problem and solution" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem and solution" });
  title(s, "Two holes where small businesses leak money");
  image(s, "problem", { x: M, y: 1.45, w: 7.6, h: 4.3 });
  stat(s, { x: 8.75, y: 1.4, w: 4.0, big: "$2.77B", small: "lost to business email compromise in 2024, as reported to the FBI (IC3 2024 Internet Crime Report)", name: "bec" });
  text(s, "Who it's for: owners of 2–50 person businesses who pay suppliers by bank transfer, put software on one company card, and have no finance team.", {
    x: 8.75, y: 3.65, w: 4.0, h: 1.5, fontSize: 15, color: C.text1, valign: "top", objectName: "who" });
  text(s, "Banks check who is sending money. Nobody checks who you are paying, or who still has your card.", {
    x: M, y: 6.1, w: W - 2 * M, h: 0.6, fontSize: 17, bold: true, color: C.text2, objectName: "takeaway" });
  s.addNotes("[0:15–0:45] Hole one is invoice fraud, called business email compromise: $2.77 billion reported to the FBI in 2024 alone. " +
    "Hole two is the company card: forgotten subscriptions, silent price rises, and vendors that get breached. " +
    "Small businesses have no fraud team to catch either.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem and solution" });
  title(s, "Same supplier, same branding. Spot the difference?");
  const lg = image(s, "pdfLegit", { x: M, y: 1.75, w: 3.9, h: 5.1, name: "legit invoice" });
  const fr = image(s, "pdfFraud", { x: 4.75, y: 1.75, w: 3.9, h: 5.1, name: "fraud invoice" });
  text(s, "Genuine", { x: lg.ix, y: 1.35, w: lg.iw, h: 0.35, fontSize: 14, bold: true, color: C.accent1, align: "center", objectName: "legit label" });
  text(s, "Fraudulent", { x: fr.ix, y: 1.35, w: fr.iw, h: 0.35, fontSize: 14, bold: true, color: C.accent2, align: "center", objectName: "fraud label" });
  const diffs = [
    ["Sender domain", "acme-prints.co.uk, not acme.co.uk"],
    ["Bank details", "new sort code and account, never paid before"],
    ["Pressure", "\"changed banks\", \"pay today\", \"reply by email only\""],
  ];
  diffs.forEach(([h, b], i) => card(s, { x: 8.95, y: 1.45 + i * 1.5, w: 3.8, h: 1.35, head: h, body: b, color: C.accent2, headSize: 16, bodySize: 13 }));
  text(s, "Both are real files from our demo data (fictional company). A busy owner would pay the one on the right.", {
    x: 8.95, y: 6.0, w: 3.8, h: 0.8, fontSize: 12, italic: true, color: C.accent6, objectName: "pdf note" });
  s.addNotes("[0:45–1:10] Two invoices from our demo data. Same logo, same address, a normal amount. " +
    "The only tells are the email domain, the bank details and the pressure, and a busy owner won't spot them. " +
    "Software that remembers your history will.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem and solution" });
  title(s, "The solution: one payee ledger powers both features");
  image(s, "payeeNotion", { x: M, y: 1.35, w: 8.3, h: 4.75, name: "payee ledger screenshot" });
  text(s, "Live app: demo bank statement uploaded, Notion opened", { x: M, y: 6.15, w: 8.3, h: 0.3, fontSize: 11,
    italic: true, color: C.accent6, objectName: "ledger caption" });
  const pts = [
    ["Learns your payees", "265 messy statement lines → 44 payees; 3 spellings of Notion become 1; each supplier's bank account remembered", C.accent4],
    ["Checks every invoice", "against that history, before you pay", C.accent2],
    ["Audits every biller", "on the company card", C.accent3],
  ];
  pts.forEach(([h, b, col], i) => card(s, { x: 9.15, y: 1.45 + i * 1.55, w: 3.6, h: 1.4, head: h, body: b, color: col, headSize: 15, bodySize: 12 }));
  s.addNotes("[1:10–1:40] Upload one bank statement CSV. PayeeGuard cleans and groups every line into payees: " +
    "a merchant directory, fuzzy matching and one AI call. It spots the 23 monthly subscriptions and remembers that Acme Print " +
    "was paid 6 times, always to the same account. Both features run on this ledger.");
}

pres.addSection({ title: "Key features" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Key features" });
  title(s, "Invoice Check: a verdict with reasons, not a black box");
  image(s, "invoiceCheck", { x: M, y: 1.35, w: 8.0, h: 5.0, name: "invoice check screenshot" });
  text(s, "Live app: the fake Acme invoice and its email, checked against the payee ledger", { x: M, y: 6.42, w: 8.0, h: 0.3,
    fontSize: 11, italic: true, color: C.accent6, objectName: "invoice caption" });
  const rules = ["Bank details changed", "Look-alike domain", "New payee, high value", "Unusual amount",
    "Urgency language", "Domain mismatch", "Duplicate invoice", "Free-mail sender"];
  text(s, "8 explainable checks", { x: 8.95, y: 1.45, w: 3.8, h: 0.45, fontSize: 18, bold: true, color: C.text2,
    fontFace: THEME.headFontFace, objectName: "rules head" });
  text(s, rules.map((r, i) => ({ text: r, options: { bullet: true, breakLine: i < rules.length - 1 } })), {
    x: 8.95, y: 2.0, w: 3.8, h: 3.1, fontSize: 15, paraSpaceAfter: 5, valign: "top", objectName: "rules list" });
  stat(s, { x: 8.95, y: 5.05, w: 3.8, big: "6 / 6", small: "demo invoices get the expected verdict", color: C.accent1, name: "accuracy" });
  s.addNotes("[1:40–2:20] Drop in the invoice and its email. In under a second: high risk. The bank details differ from the 6 previous " +
    "payments, the domain imitates acme.co.uk, and the wording is pressure. Each flag shows previously versus this invoice. " +
    "Genuine invoices come back Safe to pay with a tick; a brand-new supplier asking £1,450 gets caution. Rules decide, so it is explainable and repeatable.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Key features" });
  title(s, "Spend Audit: who has my card?");
  image(s, "spendAudit", { x: M, y: 1.35, w: 8.0, h: 4.5 });
  text(s, "Live app: the same demo statement, audited. Unused tools are suggestions the owner confirms", { x: M, y: 5.95,
    w: 8.0, h: 0.3, fontSize: 11, italic: true, color: C.accent6, objectName: "audit caption" });
  const finds = [
    ["Breached vendors", "matched against a breach list; replace the card and request data deletion", C.accent2],
    ["Price rises", "a new price 10%+ above the last 3 charges that has stuck: Adobe +40%, Slack +20%", C.accent3],
    ["Likely unused", "Dropbox when Google Drive is already paid for, or a tool still billed after a £1 trial", C.accent6],
  ];
  finds.forEach(([h, b, col], i) => card(s, { x: 8.95, y: 1.45 + i * 1.55, w: 3.8, h: 1.4, head: h, body: b, color: col, headSize: 16, bodySize: 13 }));
  s.addNotes("[2:20–2:40] The same ledger audits the card: about £755 a month on 23 subscriptions in the demo company, " +
    "2 breached vendors, 2 price rises (Adobe +40%, Slack +20%), and about £981 a year in tools that look unused. " +
    "The owner confirms each one.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Key features" });
  title(s, "Drafted actions: from warning to a ready email");
  image(s, "actions", { x: M, y: 1.3, w: 4.6, h: 5.1, name: "drafted email screenshot" });
  text(s, "Live app: the verification email for the fake Acme invoice", { x: M, y: 6.45, w: 4.6, h: 0.3, fontSize: 11,
    italic: true, color: C.accent6, objectName: "actions caption" });
  const acts = [
    ["Verify with the supplier", "addressed from your own records, never the invoice; call on your number, then report to Report Fraud", C.accent2],
    ["Cancel a subscription", "for unused tools and price rises, with what to check on the next statement", C.accent3],
    ["Data-deletion request", "UK GDPR Article 17 erasure for breached or dropped vendors", C.accent4],
    ["You send it", "the app never sends. Replying to the fraudster's domain is blocked. AI wording is fact-checked, or the template is used", C.accent1],
  ];
  acts.forEach(([h, b, col], i) => card(s, { x: 5.6, y: 1.3 + i * 1.3, w: 7.15, h: 1.18, head: h, body: b, color: col, headSize: 15, bodySize: 13 }));
  s.addNotes("[2:40–3:05] A warning is only useful if you act on it. One click drafts the email: here, to Acme's real address " +
    "from your records, not the look-alike one, with a checklist to call them on the number you already have. " +
    "The same works for cancelling a subscription and asking a breached vendor to delete your data. " +
    "PayeeGuard never sends anything, and it won't let you write back to the fraudster.");
}

pres.addSection({ title: "Implementation" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Implementation" });
  title(s, "Tech stack: AI extracts, rules decide");
  image(s, "architecture", { x: M, y: 1.35, w: 6.6, h: 4.2, name: "architecture sketch" });
  const cards = [
    ["Explainable", "Claude reads messy PDFs, emails and merchant names. Fixed rules give the verdict.", C.accent4],
    ["Private by design", "Account numbers are masked to the last 4 digits before storage and before any AI call.", C.accent1],
    ["Works offline", "Every AI step has a rule-based fallback, so the product and the demo never depend on the network.", C.accent3],
    ["Tested", "107 automated tests against a deterministic demo dataset with known answers.", C.accent5],
  ];
  cards.forEach(([h, b, col], i) => card(s, { x: 7.45, y: 1.35 + i * 1.3, w: 5.3, h: 1.18, head: h, body: b, color: col, headSize: 15, bodySize: 13 }));
  text(s, "Next.js + TypeScript + Tailwind · FastAPI + SQLite · Claude API (Anthropic SDK, structured outputs) · pdfplumber · rapidfuzz", {
    x: M, y: 5.85, w: 6.6, h: 0.8, fontSize: 13, color: C.accent6, objectName: "stack" });
  s.addNotes("[3:05–3:30] Next.js front end, FastAPI and SQLite behind it, and the Claude API with structured outputs. " +
    "The AI only extracts: invoice fields and merchant names. Eight deterministic rules decide, so every flag can be explained. " +
    "Account numbers are masked before anything reaches the AI, and every AI step has a fallback, so it runs offline. " +
    "107 automated tests check it against ground truth.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Implementation" });
  title(s, "Feasibility and operating costs");
  const head = { bold: true, color: C.background1, fill: { color: C.text2 } };
  // Upper estimates from published prices. Replace with measured figures from the Claude Console usage page.
  const rows = [
    [{ text: "What runs", options: head }, { text: "AI cost (upper estimate)", options: head }],
    ["Check one invoice", "under $0.05"],
    ["Upload a bank statement (merchant names cached after)", "under $0.07"],
    ["Typical small business: 20 invoices + 1 statement a month", "about $1 a month"],
    ["Offline mode (rules only)", "$0"],
  ];
  s.addTable(rows, { x: M, y: 1.4, w: 7.6, colW: [4.9, 2.7], fontSize: 16, color: C.text1, border: { type: "solid", color: "D5DEDC", pt: 1 },
    fill: { color: C.background1 }, rowH: 0.68, margin: 0.1, objectName: "cost table" });
  text(s, "Claude Opus 5.6 at $4 / $20 per million input / output tokens (Anthropic API pricing, Dec 2026). Budgets assumed: " +
    "2,000 in + 2,000 out tokens per invoice, 1,000 in + 3,000 out per statement. Live usage not yet measured.", {
    x: M, y: 5.0, w: 7.6, h: 0.7, fontSize: 11, italic: true, color: C.accent6, objectName: "cost source" });
  const pts = [
    ["Hosting", "one small server: web app, API and a SQLite file. No other paid services.", C.accent4],
    ["Room to cut", "Claude Haiku 5.5 is 40× cheaper per token, if quality holds on tests.", C.accent1],
    ["Works with today's data", "CSV and PDF exports every bank and supplier already produce. No bank partnership needed.", C.accent3],
  ];
  pts.forEach(([h, b, col], i) => card(s, { x: 8.75, y: 1.4 + i * 1.5, w: 4.0, h: 1.38, head: h, body: b, color: col, headSize: 15, bodySize: 13 }));
  text(s, "One stopped fake invoice (£1,331 in the demo) covers the AI cost many times over.", {
    x: M, y: 5.95, w: W - 2 * M, h: 0.5, fontSize: 17, bold: true, color: C.text2, objectName: "cost takeaway" });
  s.addNotes("[3:30–3:55] It is cheap to run. Checking an invoice costs under 5 cents of AI, a statement under 7, " +
    "so a typical small business costs about a dollar a month. Offline mode costs nothing. Hosting is one small server. " +
    "These are upper estimates from Anthropic's published prices; we haven't metered live calls yet. " +
    "And it works with the CSV and PDF files businesses already have.");
}

pres.addSection({ title: "Impact and future" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Impact and future" });
  title(s, "Impact, scalability and what comes next");
  stat(s, { x: M, y: 1.35, w: 3.8, big: "£1,331", small: "fake invoice stopped in our demo, before it left the account", color: C.accent2, name: "stopped" });
  stat(s, { x: 4.65, y: 1.35, w: 3.8, big: "£981", small: "a year of likely-unused subscriptions found in the demo company", color: C.accent1, name: "saved" });
  stat(s, { x: 8.7, y: 1.35, w: 4.0, big: "0", small: "bank partnerships needed to start: CSV and PDF in", color: C.accent4, name: "nopartner" });
  const next = [
    ["Scales simply", "Stateless API and one ledger per business: add servers, move SQLite to Postgres", C.accent6],
    ["Connect", "Open Banking and Xero / QuickBooks: no manual uploads", C.accent4],
    ["Inbox add-in", "Gmail and Outlook: invoices checked as they arrive", C.accent5],
    ["Who pays", "SMEs monthly; accountants for many clients; banks as white-label", C.accent1],
  ];
  next.forEach(([h, b, col], i) => card(s, { x: M + i * 3.07, y: 3.95, w: 2.92, h: 2.1, head: h, body: b, color: col, headSize: 15, bodySize: 13 }));
  s.addNotes("[3:55–4:30] In the demo it stops a £1,331 fake payment and finds £981 a year of waste. It scales simply: " +
    "the API is stateless and each business has its own ledger. Next we connect Open Banking and accounting software, " +
    "so there is nothing to upload, and add an inbox add-in. Small businesses pay monthly; accountants and banks can offer it to their clients.");
}

pres.addSection({ title: "Team" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Team" });
  title(s, "Team: a solo build, every role");
  const roles = [
    ["Product and pitch", "problem research, demo company and data, this deck, the demo video", C.accent1],
    ["Backend and data", "FastAPI, payee ledger, statement parsing, recurring-charge detection", C.accent4],
    ["AI and risk", "Claude extraction with fallbacks, PII masking, the 8 fraud rules", C.accent2],
    ["Frontend and UX", "Next.js app: upload, payees, Invoice Check, Spend Audit, drafted emails", C.accent3],
  ];
  roles.forEach(([h, b, col], i) => card(s, { x: M + (i % 2) * 3.55, y: 1.35 + Math.floor(i / 2) * 1.6, w: 3.4, h: 1.45, head: h, body: b, color: col, headSize: 15, bodySize: 12 }));
  image(s, "gpam", { x: 7.85, y: 1.35, w: 4.9, h: 2.75, name: "workflow sketch" });
  text(s, "Each phase: plan, failing test first, simplest code, evidence, review, ship.", { x: 7.85, y: 4.15, w: 4.9, h: 0.5,
    fontSize: 12, italic: true, color: C.accent6, objectName: "workflow caption" });
  const colors = { done: C.accent1, next: C.accent3, todo: "C9D3D1" };
  const done = status.phases.filter((p) => p.status === "done").length;
  text(s, `Build progress: ${done} of ${status.phases.length} phases done`, { x: M, y: 4.85, w: 8, h: 0.4, fontSize: 15, bold: true,
    color: C.text2, objectName: "progress head" });
  status.phases.forEach((p, i) => {
    const x = M + i * 1.75;
    s.addShape(pres.shapes.OVAL, { x, y: 5.4, w: 0.36, h: 0.36, fill: { color: colors[p.status] }, line: { color: colors[p.status] }, objectName: `phase ${p.n} dot` });
    text(s, String(p.n), { x, y: 5.4, w: 0.36, h: 0.36, fontSize: 11, bold: true, align: "center", valign: "middle",
      color: p.status === "todo" ? C.text1 : C.background1, objectName: `phase ${p.n} num` });
    text(s, p.name, { x: x + 0.42, y: 5.4, w: 1.3, h: 0.36, fontSize: 11, valign: "middle", objectName: `phase ${p.n} name` });
  });
  s.addNotes("[4:30–4:50] I built this solo, so I covered every role: product, backend, AI and the fraud rules, and the front end. " +
    "Every phase followed the same loop: plan, failing test first, simplest code, evidence, review. This slide is regenerated from the repo at each phase.");
}
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Team" });
  s.addText("Every pound leaving your business, checked.", { placeholder: "title" });
  s.addText("Thank you. Questions welcome.", { placeholder: "body" });
  text(s, "Code: github.com/sarthak-sachdev/encode-hackathon-26", { x: M, y: 6.2, w: 9, h: 0.5, fontSize: 14, color: "B7D7CF", objectName: "repo" });
  s.addShape(pres.shapes.OVAL, { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "badge" });
  text(s, "✓", { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fontSize: 110, bold: true, color: C.background1, align: "center", valign: "middle", objectName: "badge glyph" });
  s.addNotes("[4:50–5:00] PayeeGuard: every pound leaving your business, checked. Thank you. Then 3 minutes of Q&A.");
}

(async () => {
  const out = path.join(__dirname, "PayeeGuard.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
