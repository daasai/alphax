/**
 * Pass 3 — company page (Owned, 10 tabs) + composer icon panels + dropdown filters.
 * Company page is an overlay opened from an Investments row, not from the ticker strip.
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
let seq = 200;
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 52);

async function record(page, module, label) {
  seq += 1;
  const name = `${module}-${seq}-${slug(label)}`;
  try {
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
  } catch {}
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
          text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 180),
          aria: el.getAttribute("aria-label"),
          placeholder: el.getAttribute("placeholder"),
          checked: el.type === "checkbox" || el.type === "radio" ? el.checked : undefined,
          state: el.getAttribute("data-state") || el.getAttribute("aria-selected") || undefined,
        })).filter((x) => x.text || x.aria || x.placeholder).slice(0, limit);
      return {
        url: location.href,
        bodyText: (document.body?.innerText || "").slice(0, 26000),
        buttons: pick("button,[role='button']"),
        inputs: pick("input,textarea,select,[role='switch']"),
        headings: pick("h1,h2,h3,h4"),
      };
    });
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(dump, null, 2));
  } catch (e) {
    dump = { error: String(e) };
  }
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

  // ===== 10 COMPANY PAGE (Owned, TSLA) — from Investments holdings row =====
  console.log("[company TSLA owned]");
  await goto(page, "/investments");
  await click(page, /^Holdings$/i);
  const opened = await click(page, /TSLA\s*\$?[\d.,]*\s*Tesla, Inc\./i) || await click(page, /^TSLA$/i);
  if (opened) {
    await record(page, "company", "tsla-owned-01-the-bottom-line");
    const tabs = ["Position", "Performance", "Basics", "News", "Financials", "Ratings", "Estimates", "Ownership", "Health"];
    for (let i = 0; i < tabs.length; i++) {
      if (await click(page, new RegExp(`^${tabs[i]}$`, "i"))) {
        await record(page, "company", `tsla-owned-${String(i + 2).padStart(2, "0")}-${slug(tabs[i])}`);
      }
    }
    // inline Ask + overflow
    if (await click(page, /^Ask$/i)) await record(page, "company", "tsla-inline-ask");
  }

  // ===== 10b VALE remaining tabs (not-owned form) =====
  console.log("[company VALE remaining]");
  await goto(page, "/investments?tab=watchlist");
  if (await click(page, /Vale S\.A\./i)) {
    for (const t of ["Basics", "News", "Financials", "Ratings", "Estimates", "Ownership"]) {
      if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "company", `vale-${slug(t)}`);
    }
  }

  // ===== 02 COMPOSER icon panels — tag the bottom-strip icon buttons then click =====
  console.log("[composer panels]");
  await goto(page, "/dashboard");
  const tagged = await page.evaluate(() => {
    const input = document.querySelector('input[placeholder="How can I help?"]');
    if (!input) return 0;
    const row = input.getBoundingClientRect();
    let n = 0;
    for (const b of document.querySelectorAll("button")) {
      const r = b.getBoundingClientRect();
      const sameStrip = Math.abs(r.top - row.top) < 130 && r.width > 0 && r.width < 90;
      if (sameStrip) {
        b.setAttribute("data-walk", `composer-${n}`);
        n += 1;
      }
    }
    return n;
  });
  console.log(`  tagged composer buttons: ${tagged}`);
  const panels = new Set();
  for (let i = 0; i < tagged; i++) {
    await page.locator(`[data-walk="composer-${i}"]`).click({ timeout: 3000 }).catch(() => {});
    await calm(page, 2400);
    const body = await page.evaluate(() => (document.body.innerText || "").slice(0, 6000)).catch(() => "");
    if (/Fast Actions/i.test(body) && !panels.has("asks")) {
      panels.add("asks");
      await record(page, "composer", "my-asks-popular");
      for (const t of ["Portfolio", "Research", "Ideas", "Fast Actions", "Trade", "Education"]) {
        if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "composer", `my-asks-${slug(t)}`);
      }
      await page.keyboard.press("Escape").catch(() => {});
    } else if (/Watchlist/i.test(body) && /Holdings/i.test(body) && !panels.has("picker")) {
      panels.add("picker");
      await record(page, "composer", "context-picker-holdings");
      if (await click(page, /^Watchlist$/i)) await record(page, "composer", "context-picker-watchlist");
      await page.keyboard.press("Escape").catch(() => {});
    }
    if (panels.size === 2) break;
    await goto(page, "/dashboard");
    await page.evaluate(() => {
      const input = document.querySelector('input[placeholder="How can I help?"]');
      if (!input) return;
      const row = input.getBoundingClientRect();
      let n = 0;
      for (const b of document.querySelectorAll("button")) {
        const r = b.getBoundingClientRect();
        if (Math.abs(r.top - row.top) < 130 && r.width > 0 && r.width < 90) {
          b.setAttribute("data-walk", `composer-${n}`);
          n += 1;
        }
      }
    });
  }

  // ===== 05 dropdown filters =====
  console.log("[investments dropdowns]");
  await goto(page, "/investments");
  await click(page, /^Holdings$/i);
  if (await click(page, /^All$/i)) await record(page, "investments", "holdings-filter-dropdown");
  await page.keyboard.press("Escape").catch(() => {});
  await goto(page, "/investments");
  if (await click(page, /^All Accounts$/i)) await record(page, "investments", "account-selector-dropdown");
  await page.keyboard.press("Escape").catch(() => {});
  await goto(page, "/investments?tab=watchlist");
  if (await click(page, /^Custom$/i)) await record(page, "investments", "watchlist-view-dropdown");
  await page.keyboard.press("Escape").catch(() => {});
  await goto(page, "/investments?tab=watchlist");
  if (await click(page, /^1Y$/i)) await record(page, "investments", "watchlist-timeframe-dropdown");

  // ===== 11 answer: full settle + follow-ups =====
  console.log("[answer settle]");
  await goto(page, "/dashboard");
  try {
    const ci = page.locator('input[placeholder="How can I help?"]').first();
    await ci.click({ timeout: 6000 });
    await ci.fill("How is my portfolio performing compared with the market, and what is driving the difference?");
    await ci.press("Enter");
    await page.waitForTimeout(20000);
    await record(page, "answer", "portfolio-analysis-mid");
    await page.waitForTimeout(20000);
    await record(page, "answer", "portfolio-analysis-final");
  } catch (e) {
    coverage.push({ module: "answer", ok: false, note: String(e) });
  }

  fs.writeFileSync(path.join(OUT, "_coverage3.json"), JSON.stringify(coverage, null, 2));
  await ctx.storageState({ path: AUTH });
  await browser.close();
  console.log(`\nDONE3 — ${coverage.filter((c) => c.ok !== false).length} captures`);
}

main().catch((e) => {
  fs.writeFileSync(path.join(OUT, "_coverage3.json"), JSON.stringify(coverage, null, 2));
  console.error("FATAL", e);
  process.exit(1);
});
