// Renders every sketch in sketches.js to deck/assets/sketch-<name>.png
import { chromium } from "playwright";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const deck = join(here, "..");
const nm = join(deck, "node_modules");
const font = (f) => pathToFileURL(join(nm, "@fontsource/caveat/files", f)).href;

const html = `<!doctype html><html><head><style>
@font-face { font-family: Caveat; font-weight: 400; src: url(${font("caveat-latin-400-normal.woff2")}); }
@font-face { font-family: Caveat; font-weight: 700; src: url(${font("caveat-latin-700-normal.woff2")}); }
body { margin: 0; }
</style>
<script src="${pathToFileURL(join(nm, "roughjs/bundled/rough.js")).href}"></script>
<script>${readFileSync(join(here, "lib.js"), "utf8")}</script>
<script>${readFileSync(join(here, "sketches.js"), "utf8")}</script>
</head><body><canvas id="c" width="1600" height="900"></canvas></body></html>`;

async function launch() {
  try { return await chromium.launch(); }
  catch { return chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
}

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
const pagePath = join(here, "_page.html");
writeFileSync(pagePath, html);
await page.goto(pathToFileURL(pagePath).href);
const names = await page.evaluate(async () => {
  await document.fonts.load("400 30px Caveat");
  await document.fonts.load("700 30px Caveat");
  return Object.keys(SKETCHES);
});
for (const name of names) {
  await page.evaluate((n) => SKETCHES[n](setup()), name);
  await page.locator("#c").screenshot({ path: join(deck, "assets", `sketch-${name}.png`) });
  console.log("sketch", name);
}
await browser.close();
rmSync(pagePath);
