import { expect, type Page } from "@playwright/test";

const E2E_USER = "E2E Test User";

/** Log in via test-login API (requires AUTH_TEST_MODE or missing WECHAT_APP_ID). */
export async function loginAsTestUser(page: Page, name = E2E_USER, testIdentity?: string) {
  const res = await page.request.post("/api/auth/test-login", {
    data: { name, testIdentity },
  });
  if (!res.ok()) {
    throw new Error(`test-login failed (${res.status()}): ${await res.text()}`);
  }
  // Warm session on the app origin so route guards see the cookie.
  await page.goto("/dashboard");
  await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
  await expect(page.getByTitle("AlphaX")).toBeVisible({ timeout: 15_000 });
}

/** Seed demo portfolio + watchlist for investments e2e when DB is empty. */
export async function ensureE2EDemoData(page: Page, name = E2E_USER, testIdentity?: string) {
  await loginAsTestUser(page, name, testIdentity);

  const portfoliosRes = await page.request.get("/api/portfolio");
  const portfolios = (await portfoliosRes.json()) as Array<{ id: string; name: string }>;

  if (!portfolios.some((p) => p.name === "AI 光模块研究组合")) {
    const createRes = await page.request.post("/api/portfolio", {
      data: { name: "AI 光模块研究组合" },
    });
    if (!createRes.ok()) {
      throw new Error(`create portfolio failed: ${await createRes.text()}`);
    }
    const portfolio = (await createRes.json()) as { id: string };
    await page.request.post(`/api/portfolio/${portfolio.id}/holdings`, {
      data: [
        { tsCode: "300502.SZ", name: "新易盛", weight: 40, referenceCost: 168.5 },
        { tsCode: "300308.SZ", name: "中际旭创", weight: 35, referenceCost: 142.2 },
        { tsCode: "688256.SH", name: "寒武纪", weight: 25, referenceCost: 620 },
      ],
    });
  }

  const watchlistRes = await page.request.get("/api/watchlist");
  const watchlist = (await watchlistRes.json()) as Array<{ tsCode: string }>;

  if (!watchlist.some((w) => w.tsCode === "600519.SH")) {
    await page.request.post("/api/watchlist", {
      data: { tsCode: "600519.SH", name: "贵州茅台" },
    });
  }
}

/** Clear persisted Zustand slice but keep auth cookie. Requires an active page context. */
export async function resetClientStore(page: Page) {
  await page.evaluate(() => {
    localStorage.removeItem("alphax-reference-magnifi");
    localStorage.removeItem("alphax-ui-prefs");
  });
}
