import { expect, test, type Page } from "@playwright/test";
import { ensureE2EDemoData, resetClientStore } from "./helpers/auth";

test.beforeEach(async ({ page }) => {
  await ensureE2EDemoData(page);
  await resetClientStore(page);
});

async function waitForSavedSearch(page: Page) {
  await expect(page.getByRole("button", { name: "已保存" })).toBeVisible();
  await expect.poll(async () => {
    const res = await page.request.get("/api/saved-searches");
    if (!res.ok()) return 0;
    const rows = (await res.json()) as unknown[];
    return rows.length;
  }).toBeGreaterThan(0);
}

async function ask(page: Page, query: string) {
  await page.goto("/dashboard");
  const form = page.locator('form:has(textarea[name="query"])').last();
  await form.locator('textarea[name="query"]').fill(query);
  await form.getByRole("button", { name: "发送" }).click();
  await expect(page).toHaveURL(/\/conversations/, { timeout: 15_000 });
  await expect(
    page.getByText("需要澄清").or(page.getByText("筛选结果")).or(page.getByText("来源与口径")).first(),
  ).toBeVisible({ timeout: 60_000 });
}

test.describe("A-share golden paths", () => {
  test("screen query returns A-share table", async ({ page }) => {
    await ask(page, "通信设备里市盈率低于40的股票");
    await expect(page.getByText("筛选结果")).toBeVisible();
    await expect(page.getByText("编译条件")).toBeVisible();
    await expect(page.getByRole("cell", { name: "中际旭创", exact: true }).first()).toBeVisible();
    await expect(page.getByText("测试数据")).toBeVisible();
  });

  test("table columns are sortable", async ({ page }) => {
    await ask(page, "通信设备里市盈率低于40的股票");
    await page.getByRole("button", { name: /市盈率TTM|PE_TTM/ }).click();
    await expect(page.getByRole("button", { name: /市盈率TTM|PE_TTM/ })).toContainText(/↑|↓/);
  });

  test("citations open source drawer", async ({ page }) => {
    await ask(page, "通信设备里市盈率低于40的股票");
    await page.getByRole("button", { name: /预览来源 1/ }).first().click();
    await expect(page.getByText("来源与口径").first()).toBeVisible();
  });

  test("metric trend query renders chart", async ({ page }) => {
    await ask(page, "新易盛过去两年市盈率走势");
    await expect(page.getByText(/新易盛|pe_ttm|市盈率/i).first()).toBeVisible();
    await expect(page.locator("svg").first()).toBeVisible();
  });

  test("stock page loads from fixture API", async ({ page }) => {
    await page.goto("/stock/300502.SZ");
    await expect(page.getByRole("heading", { name: /新易盛/ })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("不能推出：买卖时点、目标价或综合评分")).toBeVisible();
  });

  test("clarify path for underspecified ask", async ({ page }) => {
    await ask(page, "毛利率怎么样");
    await expect(page.getByText("需要澄清").first()).toBeVisible();
  });

  test("guided search starts a verifiable screening conversation", async ({ page }) => {
    await page.goto("/search");
    await page.getByRole("button", { name: /找值得研究的标的/ }).click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 10_000 });
    await expect(page.getByText("筛选结果")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("编译条件")).toBeVisible();
  });

  test("trade page shows compliance boundary without order controls", async ({ page }) => {
    await page.goto("/trade");
    await expect(page.getByRole("heading", { name: /本产品不提供交易执行/ })).toBeVisible();
    await expect(page.getByText(/不接入券商交易通道/)).toBeVisible();
    await expect(page.getByRole("button", { name: /提交|买入|卖出|新建交易/ })).toHaveCount(0);
  });

  test("notifications support read vs review and manual refresh", async ({ page }) => {
    const monitor = await page.request.post("/api/monitor-conditions", {
      data: {
        object: "新易盛 (300502.SZ)",
        metricOrSource: "PCT_CHG",
        operator: "≥",
        threshold: "-999",
        frequency: "手动刷新",
        limitations: "测试条件",
      },
    });
    expect(monitor.ok()).toBeTruthy();
    await page.goto("/notifications");
    await page.getByRole("button", { name: "手动刷新检查" }).click();
    await expect(page.getByText("PCT_CHG 条件触发").first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "标为已读" }).first().click();
    await page.getByRole("button", { name: "标记复核完成" }).first().click();
    await expect(page.getByText("已处理").first()).toBeVisible();
    await page.getByRole("button", { name: "设置" }).click();
    await expect(page.getByText("新建关注条件")).toBeVisible();
  });

  test("dashboard shows A-share indices and simulation labels", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText("上证指数")).toBeVisible();
    await expect(page.getByText("沪深300", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("模拟研究组合市值")).toBeVisible();
    await expect(
      page.getByText(/非券商账户余额|非真实账户|权重与成本为手工录入/).first(),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /中际旭创最近有哪些重要公告/ })).toBeVisible();
  });
});

test.describe("saved search and persistence", () => {
  test("save, reopen snapshot, and rerun", async ({ page }) => {
    await ask(page, "通信设备里市盈率低于40的股票");
    await page.getByRole("button", { name: "保存筛选" }).click();
    await waitForSavedSearch(page);

    await page.goto("/search");
    await page.getByRole("button", { name: "已保存筛选" }).click();
    await page.getByRole("button", { name: "打开快照" }).first().click();
    await expect(page.getByText("编译条件")).toBeVisible();
    await expect(page.getByText("快照视图")).toBeVisible();

    await page.getByRole("button", { name: "重跑" }).first().click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 10_000 });
    await expect(page.getByText("[重跑]")).toBeVisible({ timeout: 15_000 });
  });

  test("history reopens conversation snapshot", async ({ page }) => {
    await ask(page, "通信设备里市盈率低于40的股票");
    await page.goto("/history");
    await page.getByText("通信设备里市盈率低于40的股票").first().click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 10_000 });
    await expect(page.getByText("筛选结果")).toBeVisible();
  });

  test("compare selected securities", async ({ page }) => {
    await ask(page, "通信设备里市盈率低于40的股票");
    const checkboxes = page.locator('tbody input[type="checkbox"]');
    await checkboxes.nth(0).check();
    await checkboxes.nth(1).check();
    await expect(page.getByText("并排比较")).toBeVisible();
  });
});

test.describe("disclosure research surface", () => {
  test("research action opens a scoped company conversation", async ({ page }) => {
    await page.goto("/research");
    await page.getByRole("button", { name: /帮我分析新易盛/ }).click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 15_000 });
    await expect(page.getByText(/新易盛|来源与口径/).first()).toBeVisible({
      timeout: 60_000,
    });
  });

  test("disclosure ask from conversations", async ({ page }) => {
    await ask(page, "新易盛最近公告");
    await expect(
      page.getByText("新易盛 披露").or(page.getByText("半年度报告")).first(),
    ).toBeVisible({
      timeout: 60_000,
    });
  });
});

test.describe("search page ask flow", () => {
  test("search page uses api ask", async ({ page }) => {
    await page.goto("/search");
    await page.getByLabel("搜索投资标的").fill("通信设备里市盈率低于40的股票");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/conversations/, { timeout: 10_000 });
    await expect(page.getByText("筛选结果")).toBeVisible({ timeout: 25_000 });
  });
});
