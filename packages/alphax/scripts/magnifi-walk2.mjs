/**
 * Pass 2 — targets the gaps pass 1 missed, using the real selectors:
 *   composer is input[placeholder="How can I help?"]; nav items are SPA buttons;
 *   securities are buttons whose accessible name contains the company name.
 * Safety: never submits an order, never authorizes a brokerage link, never deletes.
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dirname, "../../docs/research/magnifi-transcript");
const OUT = path.join(ROOT, "capture-output");
const SHOTS = path.join(ROOT, "screenshots");
const AUTH = path.resolve(import.meta.dirname, ".magnifi-auth.json");
const BASE = "https://magnifi.com";

const DANGER =
  /(place\s*order|submit|confirm|withdraw|deposit|transfer\s*funds|log\s*out|sign\s*out|delete|unlink|disconnect|authorize|continue\s*to\s*(plaid|bank)|cancel\s*subscription|subscribe|checkout|pay\s*now|create\s*new\s*brokerage)/i;

const coverage = [];
let seq = 100;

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
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden";
      };
      const pick = (sel, limit = 300) =>
        [...document.querySelectorAll(sel)].filter(vis).map((el) => ({
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute("role"),
          text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200),
          aria: el.getAttribute("aria-label"),
          placeholder: el.getAttribute("placeholder"),
          checked: el.type === "checkbox" || el.type === "radio" ? el.checked : undefined,
          state: el.getAttribute("data-state") || el.getAttribute("aria-selected") || undefined,
          disabled: el.disabled ?? undefined,
        })).filter((x) => x.text || x.aria || x.placeholder).slice(0, limit);
      return {
        url: location.href,
        bodyText: (document.body?.innerText || "").slice(0, 24000),
        buttons: pick("button,[role='button']"),
        inputs: pick("input,textarea,select,[role='switch'],[role='checkbox']"),
        tabs: pick("[role='tab'],[aria-selected],[data-state]"),
        dialogs: pick("[role='dialog'],[class*='modal']", 40),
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

/** click by accessible-name SUBSTRING (regex), across roles */
async function click(page, pattern, { allowDanger = false, nth = 0 } = {}) {
  const label = String(pattern);
  if (!allowDanger && DANGER.test(label)) {
    console.log(`  ! danger-skip: ${label}`);
    coverage.push({ module: "safety", label, skipped: "danger-blocklist" });
    return false;
  }
  const rx = pattern instanceof RegExp ? pattern : new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  for (const c of [
    page.getByRole("tab", { name: rx }),
    page.getByRole("button", { name: rx }),
    page.getByRole("link", { name: rx }),
    page.getByText(rx),
  ]) {
    const n = await c.count().catch(() => 0);
    if (n <= nth) continue;
    const el = c.nth(nth);
    if (!(await el.isVisible().catch(() => false))) continue;
    try {
      await el.click({ timeout: 4000 });
      await calm(page, 2600);
      return true;
    } catch {
      try {
        await el.click({ force: true, timeout: 1500 });
        await calm(page, 2200);
        return true;
      } catch {}
    }
  }
  console.log(`  ? not found: ${label}`);
  return false;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 950 }, storageState: AUTH });
  ctx.setDefaultTimeout(15000);
  const page = await ctx.newPage();

  // ============ 10 COMPANY PAGE — 10 tabs (Owned: TSLA) ============
  console.log("[company owned]");
  await goto(page, "/dashboard");
  if (await click(page, /Tesla, Inc\./)) {
    await record(page, "company", "tsla-tab-01-the-bottom-line");
    const tabs = ["Position", "Performance", "Basics", "News", "Financials", "Ratings", "Estimates", "Ownership", "Health"];
    for (let i = 0; i < tabs.length; i++) {
      if (await click(page, new RegExp(`^${tabs[i]}$`, "i"))) {
        await record(page, "company", `tsla-tab-${String(i + 2).padStart(2, "0")}-${slug(tabs[i])}`);
      }
    }
    // bottom pager "Next" advance + overflow menu
    await click(page, /^The Bottom Line$/i);
    await record(page, "company", "tsla-pager-baseline");
  }

  // ============ 10b COMPANY PAGE — watchlist / not-owned (VALE) ============
  console.log("[company watchlist]");
  await goto(page, "/investments?tab=watchlist");
  if (await click(page, /Vale S\.A\./)) {
    await record(page, "company", "vale-not-owned-bottom-line");
    for (const t of ["Position", "Performance", "Health"]) {
      if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "company", `vale-tab-${slug(t)}`);
    }
  }

  // ============ 02 COMPOSER — My Asks + context picker ============
  console.log("[composer]");
  await goto(page, "/dashboard");
  const composer = page.locator('input[placeholder="How can I help?"]').first();
  const zone = composer.locator("xpath=ancestor::div[4]");
  const btns = zone.locator("button");
  const nb = await btns.count().catch(() => 0);
  console.log(`  composer sibling buttons: ${nb}`);
  const seenPanels = new Set();
  for (let i = 0; i < Math.min(nb, 10); i++) {
    const b = btns.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    const txt = (await b.innerText().catch(() => "")).trim();
    if (txt && txt.length > 24) continue; // skip suggestion chips
    await b.click({ timeout: 3000 }).catch(() => {});
    await calm(page, 2200);
    const body = await page.evaluate(() => (document.body.innerText || "").slice(0, 5000)).catch(() => "");
    if (/Fast Actions/i.test(body) && !seenPanels.has("asks")) {
      seenPanels.add("asks");
      await record(page, "composer", "my-asks-popular");
      for (const t of ["Portfolio", "Research", "Ideas", "Fast Actions", "Trade", "Education"]) {
        if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "composer", `my-asks-${slug(t)}`);
      }
      await page.keyboard.press("Escape").catch(() => {});
      await calm(page, 1200);
    } else if (/Holdings/i.test(body) && /Watchlist/i.test(body) && /\$\d/.test(body) && !seenPanels.has("picker")) {
      seenPanels.add("picker");
      await record(page, "composer", "context-picker-holdings");
      if (await click(page, /^Watchlist$/i)) await record(page, "composer", "context-picker-watchlist");
      await page.keyboard.press("Escape").catch(() => {});
      await calm(page, 1200);
    }
    if (seenPanels.size === 2) break;
  }

  // ============ 05 INVESTMENTS — deep ============
  console.log("[investments deep]");
  await goto(page, "/investments");
  await click(page, /^Holdings$/i);
  for (const t of ["Heatmap", "Gainers", "Decliners", "Table"]) {
    if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "investments", `holdings-${slug(t)}`);
  }
  await goto(page, "/investments?tab=watchlist");
  for (const t of ["Heatmap", "Analysis", "Timeline", "Table"]) {
    if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "investments", `watchlist-${slug(t)}`);
  }
  await goto(page, "/investments?tab=watchlist");
  if (await click(page, /Add Ticker/i)) await record(page, "investments", "watchlist-add-ticker-modal");
  await page.keyboard.press("Escape").catch(() => {});

  await goto(page, "/investments?tab=virtual-portfolios");
  await record(page, "investments", "virtual-portfolios-list");
  if (await click(page, /Create New Virtual Portfolio/i)) {
    await record(page, "investments", "virtual-portfolio-create-step1");
    for (const t of ["Next", "Continue"]) if (await click(page, new RegExp(`^${t}$`, "i"))) await record(page, "investments", `virtual-portfolio-create-${slug(t)}`);
  }
  await page.keyboard.press("Escape").catch(() => {});
  await goto(page, "/investments?tab=virtual-portfolios");
  if (await click(page, /Tech Investments/i)) await record(page, "investments", "virtual-portfolio-detail");

  await goto(page, "/investments");
  if (await click(page, /Add Investments/i)) {
    await record(page, "investments", "add-investments-modal");
    for (const t of ["Manually", "Manual", "Link", "Connect"]) {
      if (await click(page, new RegExp(t, "i"))) {
        await record(page, "investments", `add-investments-${slug(t)}`);
        break;
      }
    }
  }
  await page.keyboard.press("Escape").catch(() => {});

  // ============ 04 NOTIFICATIONS SETTINGS — expand each category ============
  console.log("[notifications deep]");
  await goto(page, "/notifications/settings");
  await record(page, "notifications", "settings-baseline");
  for (const cat of ["Market Events", "Portfolio Analysis", "Portfolio Health", "Research", "Execution", "Corporate Events", "Daily Alerts", "Weekly Recap"]) {
    if (await click(page, new RegExp(`^${cat}$`, "i"))) await record(page, "notifications", `settings-${slug(cat)}`);
  }

  // ============ 08 TRADE — NEW TRADE gate (no authorize) ============
  console.log("[trade gate]");
  await goto(page, "/trade");
  if (await click(page, /NEW TRADE/i)) {
    await record(page, "trade", "new-trade-gate");
    if (await click(page, /Connect an Account/i)) await record(page, "trade", "connect-account-step1");
  }
  await page.keyboard.press("Escape").catch(() => {});

  // ============ 09 HISTORY — row kebab + sort options ============
  console.log("[history deep]");
  await goto(page, "/history");
  const kebabs = page.locator("button").filter({ hasText: /^$/ });
  const kn = await kebabs.count().catch(() => 0);
  for (let i = 0; i < Math.min(kn, 12); i++) {
    const b = kebabs.nth(i);
    const box = await b.boundingBox().catch(() => null);
    if (!box || box.x < 900) continue;
    await b.click({ timeout: 2500 }).catch(() => {});
    await calm(page, 1500);
    const body = await page.evaluate(() => (document.body.innerText || "").slice(0, 3000)).catch(() => "");
    if (/Rename|Delete|Pin|Archive/i.test(body)) {
      await record(page, "history", "row-overflow-menu");
      await page.keyboard.press("Escape").catch(() => {});
      break;
    }
    await page.keyboard.press("Escape").catch(() => {});
  }
  await goto(page, "/history");
  if (await click(page, /Sort:/i)) await record(page, "history", "sort-options-open");
  await page.keyboard.press("Escape").catch(() => {});

  // ============ 06 RESEARCH — locked question paywall ============
  console.log("[research deep]");
  await goto(page, "/research");
  if (await click(page, /bull \/ bear|What's Moby/i)) await record(page, "research", "locked-question-paywall");
  await page.keyboard.press("Escape").catch(() => {});
  await goto(page, "/research");
  if (await click(page, /^ORCL$/i)) await record(page, "research", "latest-research-card-open");

  // ============ 01 SHELL — FREE badge / Premium modal ============
  console.log("[shell]");
  await goto(page, "/dashboard");
  if (await click(page, /Free plan\. Click to learn about Premium\.|^FREE$/i)) await record(page, "shell", "premium-explainer-modal");
  await page.keyboard.press("Escape").catch(() => {});

  // ============ 11 ANSWER SURFACES — real query, streaming to final ============
  console.log("[answer]");
  await goto(page, "/dashboard");
  try {
    const ci = page.locator('input[placeholder="How can I help?"]').first();
    await ci.click({ timeout: 6000 });
    await ci.fill("Gold ETFs with expense ratios and sources");
    await record(page, "answer", "composer-filled");
    await ci.press("Enter");
    await page.waitForTimeout(4000);
    await record(page, "answer", "streaming-early");
    await page.waitForTimeout(9000);
    await record(page, "answer", "streaming-mid");
    await page.waitForTimeout(15000);
    await record(page, "answer", "result-table");
    for (const t of ["Edit Columns", "View", "Sources"]) {
      if (await click(page, new RegExp(t, "i"))) await record(page, "answer", `result-${slug(t)}`);
    }
  } catch (e) {
    coverage.push({ module: "answer", ok: false, note: String(e) });
  }

  fs.writeFileSync(path.join(OUT, "_coverage2.json"), JSON.stringify(coverage, null, 2));
  await ctx.storageState({ path: AUTH });
  await browser.close();
  console.log(`\nDONE2 — ${coverage.filter((c) => c.ok !== false && !c.skipped).length} captures`);
}

main().catch((e) => {
  fs.writeFileSync(path.join(OUT, "_coverage2.json"), JSON.stringify(coverage, null, 2));
  console.error("FATAL", e);
  process.exit(1);
});
