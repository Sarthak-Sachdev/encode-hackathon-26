// Captures the real app screens the 60-second showcase is built from, into demo-video/assets/shots/.
// Expects the app already running in offline AI mode on a throwaway database:
//   backend:  LLM_DISABLED=1 DATABASE_URL=sqlite:////tmp/pg-video.db FRONTEND_ORIGIN=http://localhost:3010 \
//             .venv/bin/uvicorn app.main:app --port 8010          (in backend/)
//   frontend: NEXT_PUBLIC_API_URL=http://localhost:8010 npm run dev -- --port 3010   (in frontend/)
// Run from the repo root: node demo-video/showcase/capture.mjs
import { chromium } from "../../deck/node_modules/playwright/index.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "../..");
const out = join(here, "assets/shots");
mkdirSync(out, { recursive: true });
const BACKEND = "http://localhost:8010";
const FRONTEND = "http://localhost:3010";
const data = (dir, name) => join(repo, "sample-data", dir, name);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const shot = async (name, opts = {}) => {
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(out, `${name}.png`), ...opts });
  console.log("shot", name);
};
const go = (path) => page.goto(FRONTEND + path, { waitUntil: "networkidle" });

// 1. Ledger: start empty, load the demo statement through the UI.
await fetch(`${BACKEND}/api/demo/reset?load=false`, { method: "POST" });
await go("/upload");
await page.click("text=Load the Northwind Studio demo statement");
await page.waitForSelector("text=Statement imported");
await shot("upload-done");

await go("/payees");
await shot("payees");
await page.getByRole("button", { name: "Notion", exact: true }).click();
await page.waitForSelector("text=Merged from");
await shot("payee-notion");

// 2. Invoice Check: a genuine invoice, an unusual one, then the fake one.
async function check(name) {
  await go("/invoices");
  await page.setInputFiles("input[type=file]", [data("invoices", `${name}.pdf`), data("emails", `${name}.eml`)]);
  return async () => {
    await page.click("text=Check invoice");
    await page.waitForSelector("[aria-label=Verdict]");
  };
}
let run = await check("legit_acme_ACME-2026-037");
await shot("invoice-ready");
await run();
await shot("invoice-safe");
await (await check("edge_lumen_LP-096"))();
await shot("invoice-caution");
await (await check("fraud_acme_ACME-2026-038"))();
await shot("invoice-fraud", { fullPage: true });

// 3. Drafted action for the fake invoice.
await page.setViewportSize({ width: 1440, height: 1000 });
await page.click("button:text-is('Verify with supplier')");
await page.getByRole("dialog").getByText("Checklist").waitFor();
await shot("verify-email");
await page.keyboard.press("Escape");
await page.setViewportSize({ width: 1440, height: 900 });

// 4. Spend Audit and a drafted cancellation.
await go("/audit");
await page.waitForSelector("text=Needs attention");
await shot("audit", { fullPage: true });
await page.locator("text=Draft cancellation").nth(1).click(); // Adobe Creative Cloud
await page.getByRole("dialog").waitFor();
await shot("cancel-email");
await page.keyboard.press("Escape");

// 5. Dashboard after the run.
await go("/");
await page.waitForSelector("text=Drafted actions");
await shot("dashboard", { fullPage: true });
await browser.close();

// The fake invoice PDF itself, at the same 2x scale.
execFileSync("pdftoppm", ["-png", "-r", "220", "-singlefile",
  data("invoices", "fraud_acme_ACME-2026-038.pdf"), join(out, "pdf-fraud")]);
console.log("pdf pdf-fraud");
