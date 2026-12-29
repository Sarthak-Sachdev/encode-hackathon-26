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
const status = JSON.parse(fs.readFileSync(path.join(__dirname, "status.json"), "utf8"));

// Swap these to real screenshots as phases ship (e.g. spendAudit: A("app-audit.png")).
const IMAGES = {
  problem: { file: A("sketch-problem.png"), ratio: 16 / 9, concept: false },
  architecture: { file: A("sketch-architecture.png"), ratio: 16 / 9, concept: false },
  invoiceCheck: { file: A("app-invoice-fraud.png"), ratio: 900 / 600, concept: false },
  spendAudit: { file: A("sketch-spendAudit.png"), ratio: 16 / 9, concept: true },
  gpam: { file: A("sketch-gpam.png"), ratio: 16 / 9, concept: false },
  dashboard: { file: A("app-dashboard.png"), ratio: 1000 / 330, concept: false },
  payees: { file: A("app-payees.png"), ratio: 1440 / 520, concept: false },
  payeeNotion: { file: A("app-payee-notion.png"), ratio: 1210 / 810, concept: false },
  pdfLegit: { file: A("pdf-legit_acme_ACME-2026-037.png"), ratio: 910 / 1287 },
  pdfFraud: { file: A("pdf-fraud_acme_ACME-2026-038.png"), ratio: 910 / 1287 },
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
pres.addSection({ title: "Intro" });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Intro" });
  s.addText("PayeeGuard", { placeholder: "title" });
  s.addText("Every pound leaving your business, checked.\nCatches fake invoices and unseen card billers before small businesses pay them.",
    { placeholder: "body" });
  text(s, "Encode Hackathon 2026 · Open Innovation\nFinance & FinTech · Cybersecurity & Privacy · AI & Automation", {
    x: M, y: 6.2, w: 9, h: 0.8, fontSize: 14, color: "B7D7CF", objectName: "track" });
  s.addShape(pres.shapes.OVAL, { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "badge" });
  text(s, "£", { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fontSize: 120, bold: true, color: C.background1, align: "center",
    valign: "middle", fontFace: THEME.headFontFace, objectName: "badge glyph" });
  s.addNotes("Open with the hook: a small studio gets an email from a supplier it has paid every month. Same logo, same tone, " +
    "'we've changed banks, please pay today'. They pay, and the money is gone. PayeeGuard stops that, and also shows " +
    "every vendor quietly billing the company card.");
}

pres.addSection({ title: "Problem" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem" });
  title(s, "Two holes where small businesses leak money");
  image(s, "problem", { x: M, y: 1.45, w: 7.6, h: 4.3 });
  stat(s, { x: 8.75, y: 1.5, w: 4.0, big: "$2.77B", small: "lost to business email compromise in 2024, as reported to the FBI (IC3 2024 report)", name: "bec" });
  stat(s, { x: 8.75, y: 3.55, w: 4.0, big: "1 email", small: "is all it takes to redirect a supplier payment", color: C.accent3, name: "one email" });
  text(s, "Banks check who is sending money. Nobody checks who you are paying, or who still has your card.", {
    x: M, y: 6.1, w: W - 2 * M, h: 0.6, fontSize: 17, bold: true, color: C.text2, objectName: "takeaway" });
  s.addNotes("Hole one is invoice fraud, also called business email compromise. Hole two is the company card: forgotten " +
    "subscriptions, silent price rises, and vendors that have been breached. Small businesses have no finance or fraud team.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem" });
  title(s, "Who it's for: the owner who pays the bills herself");
  card(s, { x: M, y: 1.5, w: 5.9, h: 4.6, head: "Priya, runs a 12-person design studio",
    body: "Pays about 15 supplier invoices a month by bank transfer.\n\nHas no idea how many SaaS tools sit on the company card.\n\n" +
      "A friend's business lost thousands to a fake \"we've changed banks\" invoice. She can't afford an accounts team to double-check every payment.",
    color: C.accent4, bodySize: 16, name: "persona" });
  const needs = [
    ["Before paying an invoice", "\"Is this really my supplier, and their real bank account?\"", C.accent2],
    ["Every month", "\"Who is billing my card, and do I still need them?\"", C.accent3],
    ["When something's wrong", "\"Just tell me what to do next.\"", C.accent1],
  ];
  needs.forEach(([h, b, col], i) => card(s, { x: 6.85, y: 1.5 + i * 1.6, w: 5.9, h: 1.4, head: h, body: b, color: col, bodySize: 15 }));
  s.addNotes("Priya is a fictional persona, but the situation is typical of 2 to 50 person businesses and freelancers.");
}

pres.addSection({ title: "Solution" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
  title(s, "One payee ledger powers both features");
  image(s, "architecture", { x: M, y: 1.35, w: 8.3, h: 4.75 });
  const pts = [
    ["Learns your payees", "from the bank statement: names, amounts, cadence, bank accounts, email domains", C.accent4],
    ["Checks every invoice", "against that history before you pay", C.accent2],
    ["Audits every biller", "on the company card", C.accent3],
  ];
  pts.forEach(([h, b, col], i) => card(s, { x: 9.15, y: 1.45 + i * 1.55, w: 3.6, h: 1.4, head: h, body: b, color: col, headSize: 16, bodySize: 13 }));
  s.addNotes("The insight: both problems are 'money leaving to someone who shouldn't get it', and both are solved by knowing your payees.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
  title(s, "Live: the payee ledger, built from one bank statement");
  image(s, "payeeNotion", { x: M, y: 1.35, w: 8.3, h: 4.75, name: "payee ledger screenshot" });
  text(s, "Real screenshot: demo statement uploaded, Notion opened", { x: M, y: 6.15, w: 8.3, h: 0.3, fontSize: 11,
    italic: true, color: C.accent6, objectName: "ledger caption" });
  const pts = [
    ["265 rows → 44 payees", "messy card, Direct Debit and bank-transfer lines grouped and named", C.accent4],
    ["3 spellings, 1 payee", "PAYPAL *NOTIONLABS, NOTION LABS INC and CARD 4421 NOTION.SO are all Notion", C.accent5],
    ["Knows the real bank account", "Acme Print Ltd: 6 payments, always to 20-45-77 ****7265", C.accent1],
  ];
  pts.forEach(([h, b, col], i) => card(s, { x: 9.15, y: 1.45 + i * 1.55, w: 3.6, h: 1.4, head: h, body: b, color: col, headSize: 15, bodySize: 12 }));
  s.addNotes("This is the working Phase 2 build. A seed directory of well-known billers, fuzzy matching and one batched AI call " +
    "turn raw statement lines into payees; account numbers are masked to the last 4 digits on arrival. " +
    "It spots 23 monthly subscriptions and remembers each supplier's bank account, which is what the invoice check compares against.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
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
  s.addNotes("These two PDFs are generated by our sample-data script. The amounts are normal, the logo and address match. " +
    "The only tells are the domain, the bank details and the urgency, which is exactly what PayeeGuard checks.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
  title(s, "Invoice Check: a verdict with reasons, not a black box");
  image(s, "invoiceCheck", { x: M, y: 1.35, w: 8.0, h: 5.0, name: "invoice check screenshot" });
  text(s, "Real screenshot: the fake Acme invoice and its email, checked against the payee ledger", { x: M, y: 6.42, w: 8.0, h: 0.3,
    fontSize: 11, italic: true, color: C.accent6, objectName: "invoice caption" });
  const rules = ["Bank details changed", "Look-alike domain", "New payee, high value", "Unusual amount",
    "Urgency language", "Domain mismatch", "Duplicate invoice", "Free-mail sender"];
  text(s, "8 explainable checks", { x: 8.95, y: 1.45, w: 3.8, h: 0.45, fontSize: 18, bold: true, color: C.text2,
    fontFace: THEME.headFontFace, objectName: "rules head" });
  text(s, rules.map((r, i) => ({ text: r, options: { bullet: true, breakLine: i < rules.length - 1 } })), {
    x: 8.95, y: 2.0, w: 3.8, h: 3.4, fontSize: 15, paraSpaceAfter: 6, valign: "top", objectName: "rules list" });
  text(s, "AI reads the PDF and email. Fixed rules decide the verdict, so every flag can be explained and repeated.", {
    x: 8.95, y: 5.45, w: 3.8, h: 0.9, fontSize: 13, italic: true, color: C.accent6, objectName: "rules note" });
  s.addNotes("Any high-severity flag means high risk. The 'Verify with supplier' button writes to the address from your history, never the one on the suspicious invoice.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
  title(s, "Spend Audit: who has my card?");
  image(s, "spendAudit", { x: M, y: 1.35, w: 8.0, h: 4.5 });
  const finds = [
    ["Breached vendors", "matched against a breach list; replace the card and request data deletion", C.accent2],
    ["Price rises", "flags any jump of 10%+ since the last few charges", C.accent3],
    ["Unused and overlapping", "e.g. Dropbox when you already pay for Google Drive", C.accent6],
  ];
  finds.forEach(([h, b, col], i) => card(s, { x: 8.95, y: 1.45 + i * 1.55, w: 3.8, h: 1.4, head: h, body: b, color: col, headSize: 16, bodySize: 13 }));
  s.addNotes("Numbers on the sketch come from our demo company: about £755 a month on 23 subscriptions, 2 breached vendors, 2 price rises, and around £980 a year in likely-unused tools.");
}

pres.addSection({ title: "How it works" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "How it works" });
  title(s, "Built to be trusted with financial data");
  const cards = [
    ["AI extracts, rules decide", "Claude reads messy PDFs, emails and merchant names. Deterministic rules give the verdict.", C.accent4],
    ["Privacy by default", "Account numbers are masked to the last 4 digits before any AI call. No data is shared.", C.accent1],
    ["Works offline", "Every AI step has a rule-based fallback, so the product (and the demo) never depends on the network.", C.accent3],
    ["Tested against ground truth", "A deterministic demo dataset with expected answers; every phase adds tests against it.", C.accent5],
  ];
  cards.forEach(([h, b, col], i) => card(s, { x: M + (i % 2) * 6.15, y: 1.5 + Math.floor(i / 2) * 2.15, w: 5.95, h: 1.95, head: h, body: b, color: col, bodySize: 15 }));
  text(s, "Stack: Next.js + TypeScript + Tailwind · FastAPI + SQLite · Claude API (Anthropic SDK) · pdfplumber · rapidfuzz", {
    x: M, y: 5.95, w: W - 2 * M, h: 0.5, fontSize: 14, color: C.accent6, objectName: "stack" });
  s.addNotes("Explainability matters for judges and for users: every red flag says exactly what changed and where.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "How it works" });
  title(s, "Progress so far");
  image(s, "payees", { x: M, y: 1.3, w: 6.9, h: 2.5, name: "live payees" });
  text(s, "Live app today: statement upload and the payee ledger", { x: M, y: 3.85, w: 6.9, h: 0.3, fontSize: 11,
    italic: true, color: C.accent6, objectName: "dashboard caption" });
  const colors = { done: C.accent1, next: C.accent3, todo: "C9D3D1" };
  const labels = { done: "Done", next: "Next", todo: "Planned" };
  status.phases.forEach((p, i) => {
    const y = 1.3 + i * 0.75;
    s.addShape(pres.shapes.OVAL, { x: 7.85, y: y + 0.08, w: 0.42, h: 0.42, fill: { color: colors[p.status] },
      line: { color: colors[p.status] }, objectName: `phase ${p.n} dot` });
    text(s, String(p.n), { x: 7.85, y: y + 0.08, w: 0.42, h: 0.42, fontSize: 13, bold: true, align: "center", valign: "middle",
      color: p.status === "todo" ? C.text1 : C.background1, objectName: `phase ${p.n} num` });
    text(s, [{ text: p.name, options: { bold: true } }, { text: `  ${labels[p.status]}`, options: { color: colors[p.status] === "C9D3D1" ? C.accent6 : colors[p.status], bold: true } }],
      { x: 8.45, y, w: 4.3, h: 0.32, fontSize: 15, objectName: `phase ${p.n} name` });
    text(s, p.detail, { x: 8.45, y: y + 0.32, w: 4.3, h: 0.3, fontSize: 12, color: C.accent6, objectName: `phase ${p.n} detail` });
  });
  const done = status.phases.filter((p) => p.status === "done").length;
  stat(s, { x: M, y: 4.45, w: 3.2, big: `${done}/${status.phases.length}`, small: "build phases complete", color: C.accent1, name: "progress" });
  stat(s, { x: 3.95, y: 4.45, w: 3.5, big: "265", small: "transactions in the demo dataset, plus 6 invoices", color: C.accent4, name: "dataset" });
  s.addNotes("This slide is regenerated at the end of every phase from deck/status.json and fresh screenshots.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "How it works" });
  title(s, "How it's built: a disciplined AI-assisted workflow");
  image(s, "gpam", { x: M, y: 1.35, w: 8.0, h: 4.5 });
  const pk = [["G · gstack", "plan, review, ship"], ["P · pstack", "investigate, prove it works"],
    ["A · Karpathy rules", "simple, surgical code"], ["M · Matt Pocock", "PRD, test-driven development"]];
  pk.forEach(([h, b], i) => card(s, { x: 8.95, y: 1.45 + i * 1.12, w: 3.8, h: 1.0, head: h, body: b, color: [C.accent1, C.accent4, C.accent3, C.accent5][i], headSize: 15, bodySize: 12 }));
  s.addNotes("Built solo. Each phase follows the same loop: plan, failing test, simplest code, evidence, review, ship. The rules live in CLAUDE.md in the repo.");
}

pres.addSection({ title: "Impact" });
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Impact" });
  title(s, "Impact and where it goes next");
  stat(s, { x: M, y: 1.45, w: 3.8, big: "£1,331", small: "fraudulent payment stopped in our demo, before it left the account", color: C.accent2, name: "stopped" });
  stat(s, { x: 4.65, y: 1.45, w: 3.8, big: "£981", small: "a year of likely-unused subscriptions found in the demo company", color: C.accent1, name: "saved" });
  stat(s, { x: 8.7, y: 1.45, w: 4.0, big: "0", small: "bank partnerships needed to start: CSV and PDF in", color: C.accent4, name: "nopartner" });
  const next = [
    ["Connect", "Open Banking and Xero / QuickBooks: no manual uploads"],
    ["Inbox add-in", "Gmail and Outlook: invoices checked as they arrive"],
    ["Who pays", "SMEs monthly; accountants for many clients; banks as white-label"],
  ];
  next.forEach(([h, b], i) => card(s, { x: M + i * 4.1, y: 4.0, w: 3.9, h: 1.9, head: h, body: b, color: [C.accent4, C.accent5, C.accent1][i], bodySize: 14 }));
  s.addNotes("Close the business case: one stopped fake invoice pays for years of the product.");
}
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Impact" });
  s.addText("Every pound leaving your business, checked.", { placeholder: "title" });
  s.addText("Live demo: upload a statement, catch the fake Acme invoice, draft the verification email.", { placeholder: "body" });
  text(s, "Code: github.com/sarthak-sachdev/encode-hackathon-26", { x: M, y: 6.2, w: 9, h: 0.5, fontSize: 14, color: "B7D7CF", objectName: "repo" });
  s.addShape(pres.shapes.OVAL, { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "badge" });
  text(s, "✓", { x: 9.9, y: 1.6, w: 2.9, h: 2.9, fontSize: 110, bold: true, color: C.background1, align: "center", valign: "middle", objectName: "badge glyph" });
  s.addNotes("Thank the judges, then go to the live demo or play the demo video.");
}

(async () => {
  const out = path.join(__dirname, "PayeeGuard.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
