// Captures real screenshots of the running app into deck/assets/.
// Starts the backend and frontend itself (fallback AI mode, fresh demo DB) and stops them after.
// Add a new entry to SHOTS whenever a phase ships a screen worth showing.
import { chromium } from "playwright";
import { spawn, execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync, rmSync } from "node:fs";

const deck = dirname(fileURLToPath(import.meta.url));
const repo = join(deck, "..");
const assets = join(deck, "assets");
const BACKEND = "http://localhost:8010";
const FRONTEND = "http://localhost:3010";

// name -> { path, prepare(page)?, fullPage? }
const SHOTS = {
  // Loads the demo statement the same way the app's "Load demo statement" button does;
  // later shots reuse that data, so keep this one first.
  "payee-notion": {
    path: "/payees",
    prepare: async (page) => {
      const r = await fetch(`${BACKEND}/api/demo/reset`, { method: "POST" });
      if (!r.ok) throw new Error(`demo reset failed: ${r.status}`);
      await page.reload({ waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Notion", exact: true }).click();
      await page.waitForSelector("text=Merged from");
      await page.evaluate(() => window.scrollTo(0, 0));
    },
    clip: { x: 0, y: 0, width: 1440, height: 810 },
  },
  // Headline cards, what needs attention and the top vendors (demo data from the shot above).
  audit: {
    path: "/audit",
    prepare: (page) => page.waitForSelector("text=Needs attention"),
    clip: { x: 100, y: 64, width: 1240, height: 700 },
  },
  "invoice-fraud": {
    path: "/invoices",
    prepare: (page) => checkInvoice(page, "fraud_acme_ACME-2026-038"),
    fullPage: true,
    clip: { x: 100, y: 180, width: 1240, height: 720 },
  },
  // Phase 5: the drafted verification email for the fake invoice. It makes the window taller, so only the dashboard follows it.
  "actions-verify": {
    path: "/invoices",
    prepare: async (page) => {
      await page.setViewportSize({ width: 1440, height: 1000 }); // tall enough for the whole dialog
      await checkInvoice(page, "fraud_acme_ACME-2026-038");
      await page.click("button:text-is('Verify with supplier')");
      await page.getByRole("dialog").getByText("Checklist").waitFor();
    },
    clip: { x: 264, y: 8, width: 912, height: 984 },
  },
  // Phase 6: the Dashboard after a demo run (for the README). Rebuilds its own data through the API,
  // so the earlier shots' repeated checks don't show: one genuine and one fake invoice, two drafts.
  dashboard: {
    path: "/",
    prepare: async (page) => {
      const post = async (path, init) => {
        const r = await fetch(BACKEND + path, { method: "POST", ...init });
        if (!r.ok) throw new Error(`${path} failed: ${r.status}`);
        return r.json();
      };
      await post("/api/demo/reset");
      let fraudId;
      for (const name of ["legit_acme_ACME-2026-037", "fraud_acme_ACME-2026-038"]) {
        const body = new FormData();
        body.append("invoice", new Blob([readFileSync(join(repo, "sample-data/invoices", `${name}.pdf`))]), `${name}.pdf`);
        body.append("email_file", new Blob([readFileSync(join(repo, "sample-data/emails", `${name}.eml`))]), `${name}.eml`);
        fraudId = (await post("/api/invoices", { body })).invoice.id;
      }
      const json = (o) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
      const payees = await (await fetch(`${BACKEND}/api/payees`)).json();
      const pixel = payees.find((p) => p.canonical_name === "PixelVault Stock");
      await post("/api/actions/draft", json({ type: "gdpr_delete", payee_id: pixel.id }));
      await post("/api/actions/draft", json({ type: "verify_supplier", invoice_id: fraudId }));
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForSelector("text=Drafted actions");
    },
    clip: { x: 100, y: 0, width: 1240, height: 900 },
  },
  // Redesign: the /welcome landing page's first screen (for the README). Needs no data.
  welcome: {
    path: "/welcome",
    prepare: (page) => page.setViewportSize({ width: 1440, height: 810 }),
    clip: { x: 0, y: 0, width: 1440, height: 640 },
  },
};

// Drop a demo invoice PDF and its email on the Invoice Check page and wait for the verdict.
async function checkInvoice(page, name) {
  await page.setInputFiles("input[type=file]", [
    join(repo, "sample-data/invoices", `${name}.pdf`),
    join(repo, "sample-data/emails", `${name}.eml`),
  ]);
  await page.click("text=Check invoice");
  await page.waitForSelector("[aria-label=Verdict]");
}

const procs = [];
function start(cmd, args, cwd, env = {}) {
  const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: "ignore", detached: true });
  procs.push(p);
}
function stopAll() {
  for (const p of procs) { try { process.kill(-p.pid, "SIGTERM"); } catch {} }
}
async function waitFor(url, ms = 90000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`timed out waiting for ${url}`);
}

const dbPath = join(deck, "capture.db");
rmSync(dbPath, { force: true });
start(join(repo, "backend/.venv/bin/uvicorn"), ["app.main:app", "--port", "8010"], join(repo, "backend"),
  { LLM_DISABLED: "1", DATABASE_URL: `sqlite:///${dbPath}`, FRONTEND_ORIGIN: FRONTEND });
start("npm", ["run", "dev", "--", "--port", "3010"], join(repo, "frontend"),
  { NEXT_PUBLIC_API_URL: BACKEND });

try {
  await waitFor(`${BACKEND}/api/health`);
  await waitFor(FRONTEND);
  let browser;
  try { browser = await chromium.launch(); }
  catch { browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 });
  for (const [name, shot] of Object.entries(SHOTS)) {
    await page.goto(FRONTEND + shot.path, { waitUntil: "networkidle" });
    if (shot.prepare) await shot.prepare(page);
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(assets, `app-${name}.png`), fullPage: !!shot.fullPage, clip: shot.clip });
    console.log("screenshot", name);
  }
  await browser.close();

  // Real demo documents, rendered from the generated PDFs.
  for (const f of ["legit_acme_ACME-2026-037", "fraud_acme_ACME-2026-038"]) {
    execFileSync("pdftoppm", ["-png", "-r", "110", "-singlefile",
      join(repo, "sample-data/invoices", `${f}.pdf`), join(assets, `pdf-${f}`)]);
    console.log("pdf", f);
  }
} finally {
  stopAll();
  rmSync(dbPath, { force: true });
}
