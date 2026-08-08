import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("__alphax_e2e_boot") === "1") return;
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem("__alphax_e2e_boot", "1");
  });
});

const ROUTES = [
  { path: "/dashboard", heading: /欢迎回来/ },
  { path: "/conversations", heading: /开始对话|对话/ },
  { path: "/notifications", heading: /通知/ },
  { path: "/investments", heading: /投资|研究组合/ },
  { path: "/research", heading: /研究|Premium/ },
  { path: "/search", heading: /搜索|趋势搜索|A 股/ },
  { path: "/trade", heading: /能力边界|交易/ },
  { path: "/history", heading: /历史/ },
];

function shellAside(page: import("@playwright/test").Page) {
  return page.locator("aside").filter({ has: page.getByRole("link", { name: "Alpha" }) });
}

test.describe("Magnifi shell baseline", () => {
  for (const route of ROUTES) {
    test(`route ${route.path} renders shell`, async ({ page }) => {
      await page.goto(route.path);
      await expect(page.getByPlaceholder("有什么可以帮你？").last()).toBeVisible({ timeout: 15_000 });
      await expect(shellAside(page).getByRole("link", { name: "仪表盘" })).toBeVisible();
      await expect(page.getByText(route.heading).first()).toBeVisible({ timeout: 15_000 });
    });
  }

  test("home redirects to dashboard", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15_000 });
  });

  test("sidebar exposes eight primary destinations", async ({ page }) => {
    await page.goto("/dashboard");
    const hrefs = await shellAside(page).locator("nav a").evaluateAll((els) =>
      els.map((el) => (el as HTMLAnchorElement).getAttribute("href")),
    );
    expect(hrefs).toEqual([
      "/conversations",
      "/dashboard",
      "/notifications",
      "/investments",
      "/research",
      "/search",
      "/trade",
      "/history",
    ]);
  });
});
