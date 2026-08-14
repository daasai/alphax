/**
 * Restore v5 — the watchlist grid needs ~9s to render; earlier passes checked too
 * early. Waits properly, clicks the TSLA row's kebab, and removes it.
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dirname, "../../docs/research/magnifi-transcript");
const OUT = path.join(ROOT, "capture-output");
const SHOTS = path.join(ROOT, "screenshots");
const AUTH = path.resolve(import.meta.dirname, ".magnifi-auth.json");
const log = [];

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1512, height: 950 }, storageState: AUTH });
const page = await ctx.newPage();

const load = async () => {
  await page.goto("https://magnifi.com/investments?tab=watchlist", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(9000);
  const g = page.getByRole("button", { name: /^Got it$/i });
  if (await g.count().catch(() => 0)) await g.first().click({ timeout: 1000 }).catch(() => {});
};

/** locate the watchlist row for a ticker: the ticker button sitting right of the sidebar */
const rowY = async (ticker) =>
  page.evaluate((tk) => {
    for (const b of document.querySelectorAll("button")) {
      if ((b.innerText || "").trim() !== tk) continue;
      const r = b.getBoundingClientRect();
      if (r.x > 300 && r.y > 100) return r.y + r.height / 2;
    }
    return null;
  }, ticker);

await load();
let y = await rowY("TSLA");
log.push({ step: "initial", rowY: y });
console.log("TSLA row y:", y);

if (y != null) {
  const kebabs = await page.evaluate((ry) => {
    const found = [];
    for (const b of document.querySelectorAll("button")) {
      const r = b.getBoundingClientRect();
      if (Math.abs(r.y + r.height / 2 - ry) < 28 && r.x > 1250 && r.width <= 48) {
        b.setAttribute("data-kebab", "tsla");
        found.push({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) });
      }
    }
    return found;
  }, y);
  log.push({ step: "kebabs", kebabs });
  console.log("kebabs:", JSON.stringify(kebabs));

  if (kebabs.length) await page.locator('[data-kebab="tsla"]').first().click({ timeout: 5000 }).catch(() => {});
  else await page.mouse.click(1326, y);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(SHOTS, "investments-450-watchlist-row-kebab-open.png"), fullPage: true });

  const items = await page.evaluate(() =>
    [...document.querySelectorAll("[role='menuitem'],[role='menu'] *,button,[role='button']")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.x > 1000;
      })
      .map((el) => (el.innerText || "").trim())
      .filter((t) => t && t.length < 40)
      .slice(0, 30)
  );
  log.push({ step: "menuItems", items: [...new Set(items)] });
  console.log("menu items:", JSON.stringify([...new Set(items)]));

  for (const rx of [/Remove from Watchlist/i, /^Remove$/i, /Unfollow/i, /^Delete$/i]) {
    const l = page.getByRole("menuitem", { name: rx }).or(page.getByRole("button", { name: rx })).or(page.getByText(rx));
    if (await l.count().catch(() => 0)) {
      await l.first().click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(2500);
      log.push({ step: "clickedRemove", via: String(rx) });
      console.log("clicked:", String(rx));
      break;
    }
  }
  for (const rx of [/^Remove$/i, /^Confirm$/i, /^Yes/i]) {
    const l = page.getByRole("button", { name: rx });
    if (await l.count().catch(() => 0)) {
      await l.first().click({ timeout: 2500 }).catch(() => {});
      await page.waitForTimeout(2000);
      break;
    }
  }

  await load();
  y = await rowY("TSLA");
  log.push({ step: "final", rowY: y, removed: y == null });
  console.log("FINAL TSLA row y:", y, "removed:", y == null);
  await page.screenshot({ path: path.join(SHOTS, "investments-451-watchlist-restored.png"), fullPage: true });
}

fs.writeFileSync(path.join(OUT, "_restore5.json"), JSON.stringify(log, null, 2));
await ctx.storageState({ path: AUTH });
await browser.close();
console.log("RESTORE5_DONE");
