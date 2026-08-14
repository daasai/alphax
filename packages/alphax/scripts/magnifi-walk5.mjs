/**
 * Pass 5 — History row kebab menu + settled answer surface (follow-ups, feedback).
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dirname, "../../docs/research/magnifi-transcript");
const OUT = path.join(ROOT, "capture-output");
const SHOTS = path.join(ROOT, "screenshots");
const AUTH = path.resolve(import.meta.dirname, ".magnifi-auth.json");
const coverage = [];
let seq = 500;

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1512, height: 950 }, storageState: AUTH });
const page = await ctx.newPage();

async function record(module, label) {
  seq += 1;
  const name = `${module}-${seq}-${slug(label)}`;
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }).catch(() => {});
  const dump = await page
    .evaluate(() => {
      const vis = (el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      return {
        url: location.href,
        bodyText: (document.body?.innerText || "").slice(0, 26000),
        buttons: [...document.querySelectorAll("button,[role='menuitem'],[role='button']")]
          .filter(vis)
          .map((el) => ({ text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120), aria: el.getAttribute("aria-label") }))
          .filter((x) => x.text || x.aria)
          .slice(0, 260),
      };
    })
    .catch((e) => ({ error: String(e) }));
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(dump, null, 2));
  coverage.push({ name, module, label, url: dump.url });
  console.log(`  · ${name}`);
  return dump;
}

const calm = async (ms = 2500) => {
  await page.waitForTimeout(ms);
  const g = page.getByRole("button", { name: /^Got it$/i });
  if (await g.count().catch(() => 0)) await g.first().click({ timeout: 1000 }).catch(() => {});
};

// ---- History row kebab ----
console.log("[history kebab]");
await page.goto("https://magnifi.com/history", { waitUntil: "networkidle", timeout: 60000 });
await calm(7000);
const kebab = await page.evaluate(() => {
  // icon-only buttons in the list column, below the sort control
  const found = [];
  for (const b of document.querySelectorAll("button")) {
    const r = b.getBoundingClientRect();
    if ((b.innerText || "").trim() === "" && r.x > 1080 && r.x < 1200 && r.y > 200 && r.width < 44) {
      found.push({ x: Math.round(r.x), y: Math.round(r.y) });
    }
  }
  found.sort((a, b) => a.y - b.y);
  if (found.length) {
    for (const b of document.querySelectorAll("button")) {
      const r = b.getBoundingClientRect();
      if (Math.round(r.x) === found[0].x && Math.round(r.y) === found[0].y) b.setAttribute("data-hk", "1");
    }
  }
  return found.slice(0, 6);
});
console.log("history icon buttons:", JSON.stringify(kebab));
if (kebab.length) {
  await page.locator('[data-hk="1"]').first().click({ timeout: 4000 }).catch(() => {});
  await calm(2000);
  await record("history", "row-kebab-menu");
}

// ---- sort options ----
await page.goto("https://magnifi.com/history", { waitUntil: "networkidle", timeout: 60000 });
await calm(6000);
const sort = page.getByRole("button", { name: /Sort:/i }).first();
if (await sort.count().catch(() => 0)) {
  await sort.click({ timeout: 4000 }).catch(() => {});
  await calm(1800);
  await record("history", "sort-dropdown-open");
}

// ---- answer surface: settled result with follow-ups ----
console.log("[answer settle]");
await page.goto("https://magnifi.com/dashboard", { waitUntil: "domcontentloaded", timeout: 60000 });
await calm(5000);
const ci = page.locator('input[placeholder="How can I help?"]').first();
await ci.click({ timeout: 6000 }).catch(() => {});
await ci.fill("Show me Gold ETFs").catch(() => {});
await ci.press("Enter").catch(() => {});
await page.waitForTimeout(30000);
await record("answer", "gold-etfs-settled");
await page.waitForTimeout(20000);
const d = await record("answer", "gold-etfs-final");
// scroll to the bottom of the answer for follow-ups / feedback
await page.mouse.wheel(0, 4000);
await calm(2500);
await record("answer", "gold-etfs-bottom-followups");

fs.writeFileSync(path.join(OUT, "_coverage5.json"), JSON.stringify(coverage, null, 2));
await ctx.storageState({ path: AUTH });
await browser.close();
console.log("DONE5");
