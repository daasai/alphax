/**
 * Pass 4 — Owned company page (10 tabs incl. Position).
 * TSLA is held but the Holdings row opens a conversation; only a watchlist
 * company-name click opens the company overlay. So: temporarily add TSLA to the
 * watchlist, capture all 10 tabs, then remove it again (logged in the ledger).
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dirname, "../../docs/research/magnifi-transcript");
const OUT = path.join(ROOT, "capture-output");
const SHOTS = path.join(ROOT, "screenshots");
const AUTH = path.resolve(import.meta.dirname, ".magnifi-auth.json");
const BASE = "https://magnifi.com";

const coverage = [];
let seq = 300;
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 52);

async function record(page, module, label) {
  seq += 1;
  const name = `${module}-${seq}-${slug(label)}`;
  try { await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch {}
  let dump = null;
  try {
    dump = await page.evaluate(() => {
      const vis = (el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
      };
      const pick = (sel, limit = 260) =>
        [...document.querySelectorAll(sel)].filter(vis).map((el) => ({
          tag: el.tagName.toLowerCase(),
          text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200),
          aria: el.getAttribute("aria-label"),
          placeholder: el.getAttribute("placeholder"),
        })).filter((x) => x.text || x.aria || x.placeholder).slice(0, limit);
      return {
        url: location.href,
        bodyText: (document.body?.innerText || "").slice(0, 28000),
        buttons: pick("button,[role='button']"),
        headings: pick("h1,h2,h3,h4"),
        tables: [...document.querySelectorAll("table")].slice(0, 3).map((t) => ({
          headers: [...t.querySelectorAll("th")].map((h) => (h.innerText || "").trim()),
        })),
      };
    });
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(dump, null, 2));
  } catch (e) { dump = { error: String(e) }; }
  coverage.push({ name, module, label, url: dump?.url, ok: !dump?.error });
  console.log(`  · ${name}`);
  return dump;
}

async function calm(page, ms = 2600) {
  await page.waitForTimeout(ms);
  const got = page.getByRole("button", { name: /^Got it$/i });
  if (await got.count().catch(() => 0)) await got.first().click({ timeout: 1200 }).catch(() => {});
}
async function goto(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await calm(page, 4500);
}
async function click(page, rx, nth = 0) {
  for (const c of [page.getByRole("button", { name: rx }), page.getByRole("tab", { name: rx }), page.getByText(rx)]) {
    const n = await c.count().catch(() => 0);
    if (n <= nth) continue;
    const el = c.nth(nth);
    if (!(await el.isVisible().catch(() => false))) continue;
    try { await el.click({ timeout: 4000 }); await calm(page, 2400); return true; } catch {}
    try { await el.click({ force: true, timeout: 1500 }); await calm(page, 2200); return true; } catch {}
  }
  console.log(`  ? not found: ${rx}`);
  return false;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 950 }, storageState: AUTH });
  ctx.setDefaultTimeout(15000);
  const page = await ctx.newPage();
  const ledger = [];

  // ---- document Top Positions row behaviour ----
  console.log("[top positions row]");
  await goto(page, "/investments");
  if (await click(page, /^Top Positions$/i)) {
    if (await click(page, /TSLA \$[\d.,]+ #1/i)) await record(page, "investments", "top-position-row-click-result");
  }

  // ---- add TSLA to watchlist (temporary, restored below) ----
  console.log("[watchlist add TSLA]");
  await goto(page, "/investments?tab=watchlist");
  let added = false;
  if (await click(page, /^Add Ticker$/i)) {
    const inp = page.locator('input[placeholder="Search ticker..."]').first();
    await inp.click({ timeout: 5000 }).catch(() => {});
    await inp.fill("TSLA").catch(() => {});
    await calm(page, 3000);
    await record(page, "investments", "add-ticker-search-tsla");
    await click(page, /Tesla, Inc\./i);
    await record(page, "investments", "add-ticker-selected");
    if (await click(page, /^Add to Watchlist$/i)) {
      added = true;
      ledger.push({ action: "add TSLA to watchlist", at: new Date().toISOString() });
      await record(page, "investments", "watchlist-after-add-tsla");
    }
  }

  // ---- Owned company overlay: all 10 tabs ----
  console.log("[company TSLA owned overlay]");
  await goto(page, "/investments?tab=watchlist");
  let overlay = await click(page, /^Tesla, Inc\.$/i);
  if (!overlay) overlay = await click(page, /Tesla, Inc\./i);
  if (overlay) {
    await record(page, "company", "tsla-owned-tab-01-the-bottom-line");
    const tabs = ["Position", "Performance", "Basics", "News", "Financials", "Ratings", "Estimates", "Ownership", "Health"];
    for (let i = 0; i < tabs.length; i++) {
      if (await click(page, new RegExp(`^${tabs[i]}$`, "i"))) {
        await record(page, "company", `tsla-owned-tab-${String(i + 2).padStart(2, "0")}-${slug(tabs[i])}`);
      }
    }
    if (await click(page, /^Ask$/i)) await record(page, "company", "tsla-inline-ask-panel");
  }

  // ---- restore: remove TSLA from watchlist ----
  if (added) {
    console.log("[restore watchlist]");
    await goto(page, "/investments?tab=watchlist");
    // row overflow menu → remove
    const icons = page.locator("button").filter({ hasText: /^$/ });
    const n = await icons.count().catch(() => 0);
    for (let i = 0; i < Math.min(n, 40); i++) {
      const b = icons.nth(i);
      const box = await b.boundingBox().catch(() => null);
      if (!box || box.x < 1100) continue;
      await b.click({ timeout: 2000 }).catch(() => {});
      await calm(page, 1500);
      const body = await page.evaluate(() => (document.body.innerText || "").slice(0, 3000)).catch(() => "");
      if (/Remove|Delete/i.test(body)) {
        await record(page, "investments", "watchlist-row-overflow-menu");
        const removed =
          (await click(page, /Remove from Watchlist/i)) ||
          (await click(page, /^Remove$/i));
        if (removed) {
          ledger.push({ action: "removed TSLA from watchlist (restored)", at: new Date().toISOString() });
          await record(page, "investments", "watchlist-after-restore");
        }
        break;
      }
      await page.keyboard.press("Escape").catch(() => {});
    }
    const still = await page.evaluate(() => /TSLA/.test(document.body.innerText || "")).catch(() => null);
    ledger.push({ check: "TSLA still in watchlist?", value: still });
  }

  fs.writeFileSync(path.join(OUT, "_coverage4.json"), JSON.stringify({ coverage, ledger }, null, 2));
  await ctx.storageState({ path: AUTH });
  await browser.close();
  console.log("\nLEDGER", JSON.stringify(ledger));
  console.log(`DONE4 — ${coverage.filter((c) => c.ok !== false).length} captures`);
}

main().catch((e) => {
  fs.writeFileSync(path.join(OUT, "_coverage4.json"), JSON.stringify({ coverage, error: String(e) }, null, 2));
  console.error("FATAL", e);
  process.exit(1);
});
