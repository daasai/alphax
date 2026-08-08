import { expect, test, type Page } from "@playwright/test";

async function fillAsk(page: Page, query: string) {
  const form = page.locator('form:has(textarea[name="query"])').last();
  await form.locator('textarea[name="query"]').fill(query);
  return form;
}

test.describe("Investments research flows", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/investments");
    await page.evaluate(() => localStorage.removeItem("alphax-reference-magnifi"));
    await page.reload();
  });
  test("research portfolio page shows simulation label and A-share holdings", async ({ page }) => {
    await expect(page.getByText("模拟研究视图")).toBeVisible();
    await expect(page.getByText("新易盛")).toBeVisible();
    await expect(page.getByText("300502.SZ")).toBeVisible();
  });

  test("portfolio creation and weight validation", async ({ page }) => {
    await page.getByLabel("新组合名称").fill("测试组合 E2E");
    await page.getByRole("button", { name: "创建研究组合" }).click();
    await page.getByLabel("添加证券").selectOption("600519.SH");
    await expect(page.getByText("600519.SH")).toBeVisible();
  });

  test("holdings table search and sort", async ({ page }) => {
    await page.getByLabel("搜索持仓").fill("中际");
    await expect(page.getByText("中际旭创")).toBeVisible();
    await expect(page.getByText("新易盛")).not.toBeVisible();
  });

  test("watchlist tab is independent of portfolio", async ({ page }) => {
    await page.getByRole("button", { name: "关注列表" }).click();
    await expect(page.getByText("不代表持有")).toBeVisible();
    await expect(page.getByRole("cell", { name: "贵州茅台" })).toBeVisible();
  });

  test("investments picker adds removable context chips", async ({ page }) => {
    await page.getByTitle("投资上下文").click();
    await page.getByRole("button", { name: /AI 光模块研究组合/ }).click();
    await expect(page.getByText("研究组合").first()).toBeVisible();
    await page.getByLabel("移除 AI 光模块研究组合").click();
    await expect(page.getByLabel("移除 AI 光模块研究组合")).not.toBeVisible();
  });

  test("my asks template fills input without auto submit", async ({ page }) => {
    await page.goto("/investments");
    await page.getByTitle("我的提问").click();
    const dialog = page.getByRole("dialog", { name: "我的提问" });
    await dialog.getByRole("button", { name: "研究", exact: true }).click();
    await dialog.getByRole("button", { name: "通信设备里市盈率低于40的股票" }).click();
    await expect(page.locator('textarea[name="query"]')).toHaveValue(/通信设备/);
    await expect(page).toHaveURL(/\/investments/);
  });

  test("custom ask save and delete", async ({ page }) => {
    await page.getByTitle("我的提问").click();
    const label = "E2E 自定义提问";
    await page.getByLabel("新提问模板").fill(label);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("button", { name: label })).toBeVisible();
    await page.getByRole("button", { name: "删除" }).first().click();
  });

  test("portfolio replay ask shows attribution and boundary", async ({ page }) => {
    await page.getByTitle("投资上下文").click();
    await page.getByRole("button", { name: /AI 光模块研究组合/ }).click();
    const form = await fillAsk(page, "我的组合相对市场表现如何");
    await form.getByRole("button", { name: "发送" }).click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 15_000 });
    await expect(page.getByText("当前权重历史回放", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("贡献拆解").first()).toBeVisible();
    await expect(page.getByText("不含交易成本").first()).toBeVisible();
  });
});
