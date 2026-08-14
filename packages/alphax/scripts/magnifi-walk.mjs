/**
 * Magnifi exhaustive automated transcript walk.
 * Uses saved storageState on the correct host (magnifi.com).
 *
 * Safety: never clicks anything matching DANGER (order submit, transfers,
 * logout, delete/unlink, payment). Forms are opened and captured, never submitted.
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dirname, "../../docs/research/magnifi-transcript");
const OUT = path.join(ROOT, "capture-output");
const SHOTS = path.join(ROOT, "screenshots");
const AUTH = path.resolve(import.meta.dirname, ".magnifi-auth.json");
const BASE = "https://magnifi.com";

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(SHOTS, { recursive: true });

const DANGER =
  /(place\s*order|submit\s*order|confirm\s*order|review\s*order|withdraw|deposit|transfer\s*funds|log\s*out|sign\s*out|delete|unlink|disconnect|remove\s*account|cancel\s*subscription|subscribe|checkout|pay\s*now|start\s*(free\s*)?trial)/i;

const coverage = [];
let seq = 0;

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

async function record(page, module, label) {
  seq += 1;
  const name = `${module}-${String(seq).padStart(3, "0")}-${slug(label)}`;
  let shot = null;
  try {
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
    shot = `${name}.png`;
  } catch {}
  let dump = null;
  try {
    dump = await page.evaluate(() => {
      const vis = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
      };
      const pick = (sel, limit = 400) =>
        [...document.querySelectorAll(sel)]
          .filter(vis)
          .map((el) => ({
            tag: el.tagName.toLowerCase(),
            role: el.getAttribute("role"),
            text: (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240),
            aria: el.getAttribute("aria-label"),
            href: el.getAttribute("href"),
            placeholder: el.getAttribute("placeholder"),
            name: el.getAttribute("name"),
            type: el.getAttribute("type"),
            checked: el.type === "checkbox" || el.type === "radio" ? el.checked : undefined,
            value: el.tagName === "INPUT" || el.tagName === "SELECT" ? el.value : undefined,
            state: el.getAttribute("data-state") || el.getAttribute("aria-selected") || undefined,
            disabled: el.disabled ?? undefined,
          }))
          .filter((x) => x.text || x.aria || x.placeholder || x.name)
          .slice(0, limit);

      const tokens = {};
      const probe = {
        body: "body",
        sidebar: "nav, aside, [class*='sidebar']",
        heading: "h1",
        primaryButton: "button",
        input: "textarea, input[type='text']",
        activeTab: "[aria-selected='true'], [data-state='active']",
      };
      for (const [k, sel] of Object.entries(probe)) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const s = getComputedStyle(el);
        tokens[k] = {
          fontFamily: s.fontFamily,
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          color: s.color,
          backgroundColor: s.backgroundColor,
          borderRadius: s.borderRadius,
          borderColor: s.borderColor,
          boxShadow: s.boxShadow,
          padding: s.padding,
        };
      }

      return {
        url: location.href,
        title: document.title,
        viewport: { w: innerWidth, h: innerHeight },
        bodyText: (document.body?.innerText || "").replace(/\n{3,}/g, "\n\n").slice(0, 22000),
        headings: pick("h1,h2,h3,h4,h5"),
        buttons: pick("button,[role='button']"),
        links: pick("a[href]"),
        tabs: pick("[role='tab'],[aria-selected],[data-state]"),
        inputs: pick("input,textarea,select,[role='switch'],[role='checkbox']"),
        dialogs: pick("[role='dialog'],[role='alertdialog'],[class*='modal']", 60),
        tables: [...document.querySelectorAll("table")].slice(0, 4).map((t) => ({
          headers: [...t.querySelectorAll("thead th, thead td")].map((h) =>
            (h.innerText || "").replace(/\s+/g, " ").trim()
          ),
          firstRows: [...t.querySelectorAll("tbody tr")].slice(0, 4).map((r) =>
            [...r.children].map((c) => (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80))
          ),
        })),
        tokens,
      };
    });
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(dump, null, 2));
  } catch (e) {
    dump = { error: String(e) };
  }
  coverage.push({ name, module, label, url: dump?.url, screenshot: shot, ok: !dump?.error });
  console.log(`  · ${name}`);
  return dump;
}

async function calm(page, ms = 2600) {
  await page.waitForTimeout(ms);
  // dismiss the Premium coach-mark and any escapable overlay
  for (const t of ["Got it", "Close", "Dismiss"]) {
    const l = page.getByRole("button", { name: new RegExp(`^${t}$`, "i") });
    if (await l.count().catch(() => 0)) {
      await l.first().click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(400);
    }
  }
}

async function goto(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await calm(page, 4200);
}

/** Click a visible element by exact-ish text. Returns true when clicked. */
async function click(page, label, { allowDanger = false, timeout = 4000 } = {}) {
  if (!allowDanger && DANGER.test(label)) {
    console.log(`  ! skipped (danger): ${label}`);
    coverage.push({ module: "safety", label, skipped: "danger-blocklist" });
    return false;
  }
  const rx = new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  const cands = [
    page.getByRole("tab", { name: rx }),
    page.getByRole("button", { name: rx }),
    page.getByRole("link", { name: rx }),
    page.getByText(rx, { exact: false }),
  ];
  for (const c of cands) {
    const n = await c.count().catch(() => 0);
    for (let i = 0; i < Math.min(n, 3); i++) {
      const el = c.nth(i);
      if (!(await el.isVisible().catch(() => false))) continue;
      try {
        await el.click({ timeout });
        await calm(page, 2400);
        return true;
      } catch {
        try {
          await el.click({ force: true, timeout: 1500 });
          await calm(page, 2200);
          return true;
        } catch {}
      }
    }
  }
  console.log(`  ? not found: ${label}`);
  return false;
}

async function walkTabs(page, module, tabs, { reRoute = null } = {}) {
  for (const t of tabs) {
    if (reRoute) await goto(page, reRoute);
    if (await click(page, t)) await record(page, module, t);
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 1512, height: 950 },
    storageState: AUTH,
    deviceScaleFactor: 1,
  });
  ctx.setDefaultTimeout(15000);
  const page = await ctx.newPage();

  // ---------- 01 Shell + 03 Home ----------
  console.log("[home]");
  await goto(page, "/dashboard");
  const home = await record(page, "home", "default");
  fs.writeFileSync(path.join(OUT, "_sidebar-links.json"), JSON.stringify(home?.links ?? [], null, 2));
  await click(page, "WATCHLIST") && (await record(page, "home", "treemap-watchlist"));
  await click(page, "HOLDINGS");
  for (const t of ["$", "%"]) if (await click(page, t)) await record(page, "home", `treemap-toggle-${t === "$" ? "dollar" : "percent"}`);

  // ---------- 02 Composer: My Asks + Holdings picker ----------
  console.log("[composer]");
  await goto(page, "/dashboard");
  const composerBtns = page.locator("textarea").locator("xpath=ancestor::*[self::div][3]").locator("button");
  const nBtns = await composerBtns.count().catch(() => 0);
  let opened = null;
  for (let i = 0; i < Math.min(nBtns, 6); i++) {
    await composerBtns.nth(i).click({ timeout: 3000 }).catch(() => {});
    await calm(page, 1800);
    const txt = await page.evaluate(() => (document.body.innerText || "").slice(0, 4000)).catch(() => "");
    if (/Fast Actions|Popular/i.test(txt) && opened !== "myasks") {
      opened = "myasks";
      await record(page, "composer", "my-asks-popular");
      for (const t of ["Portfolio", "Research", "Ideas", "Fast Actions", "Trade", "Education", "My Asks"]) {
        if (await click(page, t)) await record(page, "composer", `my-asks-${slug(t)}`);
      }
      await page.keyboard.press("Escape").catch(() => {});
      await calm(page, 1200);
    } else if (/Watchlist/i.test(txt) && /Holdings/i.test(txt) && opened !== "picker") {
      opened = "picker";
      await record(page, "composer", "context-picker-holdings");
      if (await click(page, "Watchlist")) await record(page, "composer", "context-picker-watchlist");
      await page.keyboard.press("Escape").catch(() => {});
      await calm(page, 1200);
    }
  }

  // ---------- 04 Notifications ----------
  console.log("[notifications]");
  await goto(page, "/notifications/alerts");
  await record(page, "notifications", "alerts-default");
  if (await click(page, "Settings")) await record(page, "notifications", "settings-full");
  await goto(page, "/notifications/settings");
  await record(page, "notifications", "settings-direct");

  // ---------- 05 Investments ----------
  console.log("[investments]");
  await goto(page, "/investments");
  await record(page, "investments", "accounts-holdings-default");
  for (const t of ["Holdings", "Top Positions", "Accounts"]) {
    if (await click(page, t)) await record(page, "investments", `sub-${slug(t)}`);
  }
  for (const t of ["Virtual Portfolios", "Watchlist", "Accounts & Holdings"]) {
    await goto(page, "/investments");
    if (await click(page, t)) await record(page, "investments", `tab-${slug(t)}`);
  }
  await goto(page, "/investments");
  if (await click(page, "Add Investments")) await record(page, "investments", "add-investments-modal");
  await page.keyboard.press("Escape").catch(() => {});
  await goto(page, "/investments");
  if (await click(page, "Virtual Portfolios")) {
    for (const t of ["Create", "Create Portfolio", "New Portfolio", "Create Virtual Portfolio"]) {
      if (await click(page, t)) {
        await record(page, "investments", "virtual-portfolio-create-form");
        break;
      }
    }
  }
  await page.keyboard.press("Escape").catch(() => {});

  // ---------- 06 Research ----------
  console.log("[research]");
  await goto(page, "/research");
  await record(page, "research", "default");
  if (await click(page, "Get Premium Research")) await record(page, "research", "premium-upsell");
  await page.keyboard.press("Escape").catch(() => {});

  // ---------- 07 Search ----------
  console.log("[search]");
  await goto(page, "/search/search");
  await record(page, "search", "default");
  for (const t of ["Stocks", "Funds", "For You"]) if (await click(page, t)) await record(page, "search", `scope-${slug(t)}`);
  await goto(page, "/search/search");
  if (await click(page, "Saved Search")) await record(page, "search", "saved-search");
  await goto(page, "/search/search");
  if (await click(page, "Guide me")) await record(page, "search", "guide-me");

  // ---------- 08 Trade ----------
  console.log("[trade]");
  await goto(page, "/trade");
  await record(page, "trade", "tradelist-default");
  await walkTabs(page, "trade", ["Pending", "Transaction History", "Cash & Transfers", "Tradelist"], { reRoute: "/trade" });
  await goto(page, "/trade");
  for (const t of ["NEW TRADE", "New Trade", "+ NEW TRADE"]) {
    if (await click(page, t)) {
      await record(page, "trade", "new-trade-form");
      // capture order-type options without submitting
      for (const o of ["Buy", "Sell", "Market", "Limit"]) {
        if (await click(page, o)) await record(page, "trade", `new-trade-${slug(o)}`);
      }
      break;
    }
  }
  await page.keyboard.press("Escape").catch(() => {});

  // ---------- 09 History ----------
  console.log("[history]");
  await goto(page, "/history");
  await record(page, "history", "default");
  if (await click(page, "Sort: Newest")) await record(page, "history", "sort-menu");
  await page.keyboard.press("Escape").catch(() => {});

  // ---------- 10 Company page: 10 tabs ----------
  console.log("[company]");
  const stockRoutes = ["/stock/TSLA", "/security/TSLA", "/company/TSLA", "/ticker/TSLA"];
  let stockOk = false;
  for (const r of stockRoutes) {
    await goto(page, r);
    const d = await page.evaluate(() => (document.body.innerText || "").slice(0, 1200)).catch(() => "");
    if (/The Bottom Line|Bottom Line/i.test(d)) {
      await record(page, "company", `tsla-route-${slug(r)}`);
      stockOk = true;
      break;
    }
  }
  if (!stockOk) {
    // reach it from the dashboard ticker/treemap
    await goto(page, "/dashboard");
    for (const t of ["Tesla, Inc.", "TSLA", "PLTR", "NVDA"]) {
      if (await click(page, t)) {
        const d = await page.evaluate(() => (document.body.innerText || "").slice(0, 1200)).catch(() => "");
        if (/Bottom Line/i.test(d)) {
          await record(page, "company", "opened-from-dashboard");
          stockOk = true;
          break;
        }
      }
    }
  }
  if (stockOk) {
    await record(page, "company", "tab-01-the-bottom-line");
    const tabs = ["Position", "Performance", "Basics", "News", "Financials", "Ratings", "Estimates", "Ownership", "Health"];
    for (let i = 0; i < tabs.length; i++) {
      if (await click(page, tabs[i])) await record(page, "company", `tab-${String(i + 2).padStart(2, "0")}-${slug(tabs[i])}`);
    }
  } else {
    coverage.push({ module: "company", label: "entry", ok: false, note: "could not open company page" });
  }

  // ---------- 11 Answer surfaces: run one research query ----------
  console.log("[answer]");
  await goto(page, "/dashboard");
  try {
    const ta = page.locator("textarea").first();
    await ta.click({ timeout: 5000 });
    await ta.fill("Gold ETFs with expense ratios and sources");
    await record(page, "answer", "composer-filled");
    await ta.press("Enter");
    for (const [i, ms] of [3000, 6000, 9000, 12000].entries()) {
      await page.waitForTimeout(ms - (i ? [3000, 6000, 9000, 12000][i - 1] : 0));
      await record(page, "answer", `streaming-t${ms / 1000}s`);
    }
    await page.waitForTimeout(14000);
    await record(page, "answer", "result-final");
  } catch (e) {
    coverage.push({ module: "answer", ok: false, note: String(e) });
  }

  fs.writeFileSync(path.join(OUT, "_coverage.json"), JSON.stringify(coverage, null, 2));
  await ctx.storageState({ path: AUTH });
  await browser.close();

  const ok = coverage.filter((c) => c.ok !== false && !c.skipped).length;
  console.log(`\nDONE — ${ok} captures, ${coverage.filter((c) => c.skipped).length} danger-skips`);
}

main().catch((e) => {
  fs.writeFileSync(path.join(OUT, "_coverage.json"), JSON.stringify(coverage, null, 2));
  console.error("FATAL", e);
  process.exit(1);
});
