import { expect, test, type Page } from "@playwright/test";
import { ensureE2EDemoData, resetClientStore } from "./helpers/auth";

async function fillAsk(page: Page, query: string) {
  const form = page.locator('form:has(textarea[name="query"])').last();
  await form.locator('textarea[name="query"]').fill(query);
  return form;
}

/** 一级 tab「账户与持仓」下的二级 tab，默认停在「组合账户」 */
async function openHoldings(page: Page) {
  await page.getByRole("button", { name: "持仓", exact: true }).click();
}

test.describe("Investments research flows", () => {
  test.beforeEach(async ({ page }) => {
    await ensureE2EDemoData(page);
    await resetClientStore(page);
    await page.goto("/investments");
    await page.reload();
  });

  test("research portfolio page shows simulation label and A-share holdings", async ({ page }) => {
    await expect(page.getByText("模拟研究视图")).toBeVisible();
    await openHoldings(page);
    await expect(page.getByText("新易盛")).toBeVisible();
    await expect(page.getByText("300502.SZ")).toBeVisible();
  });

  test("three primary tabs follow the transcript hierarchy", async ({ page }) => {
    for (const name of ["账户与持仓", "虚拟组合", "自选"]) {
      await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
    }
    for (const name of ["组合账户", "持仓", "重仓标的"]) {
      await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
    }
  });

  test("portfolio creation and weight validation", async ({ page }) => {
    await page.getByRole("button", { name: "虚拟组合", exact: true }).click();
    await page.getByRole("button", { name: "手动录入创建" }).click();
    await page.getByLabel("新组合名称").fill("测试组合 E2E");
    await page.getByRole("button", { name: "创建研究组合" }).click();

    await page.getByRole("button", { name: "录入持仓" }).first().click();
    await page.getByRole("button", { name: "继续" }).click();
    const dialog = page.getByRole("dialog", { name: "录入持仓" });
    await dialog.getByPlaceholder("输入代码或名称，如 600519 或 茅台").fill("600519");
    await dialog.getByRole("button", { name: /贵州茅台/ }).click();
    await dialog.getByRole("button", { name: "加入组合" }).click();

    await expect(page.getByText("600519.SH").first()).toBeVisible();
    await expect(page.getByText(/未归一化/)).toBeVisible();
  });

  test("holdings table search and sort", async ({ page }) => {
    await openHoldings(page);
    await page.getByLabel("搜索持仓").fill("中际");
    await expect(page.getByText("中际旭创")).toBeVisible();
    await expect(page.getByText("新易盛")).not.toBeVisible();
  });

  test("holdings heatmap renders with grouping and colour controls", async ({ page }) => {
    await openHoldings(page);
    await page.getByRole("button", { name: "热力图" }).click();
    await expect(page.getByLabel("分组维度")).toBeVisible();
    await expect(page.getByLabel("着色维度")).toBeVisible();
    await page.getByLabel("分组维度").selectOption("industry");
    await expect(page.getByText("通信设备").first()).toBeVisible();
  });

  test("watchlist tab is independent of portfolio", async ({ page }) => {
    await page.getByRole("button", { name: "自选", exact: true }).click();
    await expect(page.getByText("不代表持有")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "打开 贵州茅台 个股档案" }),
    ).toBeVisible();
  });

  test("holdings row opens a conversation, watchlist name opens the company overlay", async ({
    page,
  }) => {
    await openHoldings(page);
    await page.getByRole("button", { name: /用对话研究 新易盛/ }).click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 15_000 });
    // 双阅读路径：持仓行必须进五段叙述，而不是筛选引擎
    await expect(page.getByText("表现要点")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("你的组合暴露")).toBeVisible();
    await expect(page.getByText(/查看 新易盛 的结构化研究视图/)).toBeVisible();

    await page.goto("/investments");
    await page.getByRole("button", { name: "自选", exact: true }).click();
    await page.getByRole("button", { name: /打开 贵州茅台 个股档案/ }).click();
    // 结构化路径是 overlay，不改路由，也不会进对话
    await expect(page).toHaveURL(/\/investments/);
  });

  test("add ticker dialog exposes the four transcript elements", async ({ page }) => {
    await page.request.delete("/api/watchlist/300308.SZ");
    await page.reload();
    await page.getByRole("button", { name: "自选", exact: true }).click();
    await page.getByRole("button", { name: "添加标的到自选" }).click();
    const dialog = page.getByRole("dialog", { name: "添加标的" });
    await expect(dialog.getByPlaceholder("输入代码或名称，如 600519 或 茅台")).toBeVisible();
    await expect(dialog.getByRole("button", { name: "取消" })).toBeVisible();
    await dialog.getByPlaceholder("输入代码或名称，如 600519 或 茅台").fill("中际旭创");
    await dialog.getByRole("button", { name: /中际旭创/ }).click();
    await dialog.getByRole("button", { name: "加入自选" }).click();
    await expect(
      page.getByRole("button", { name: "打开 中际旭创 个股档案" }),
    ).toBeVisible();
  });

  test("investments picker adds removable context chips", async ({ page }) => {
    await page.getByTitle("投资上下文").click();
    await page
      .getByRole("dialog", { name: "投资上下文选择器" })
      .getByRole("button", { name: /AI 光模块研究组合/ })
      .click();
    await expect(page.getByText("研究组合").first()).toBeVisible();
    await page.getByLabel("移除 AI 光模块研究组合").click();
    await expect(page.getByLabel("移除 AI 光模块研究组合")).not.toBeVisible();
  });

  test("my asks template sends prompt immediately", async ({ page }) => {
    await page.goto("/investments");
    await page.getByTitle("我的提问").click();
    const dialog = page.getByRole("dialog", { name: "我的提问" });
    // tab 文案是「热门」+ 条数，不能 exact 「热门」
    await dialog.getByRole("tab", { name: /热门/ }).click();
    await dialog.getByRole("button", { name: "回顾本周研究组合" }).click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 15_000 });
    await expect(page.getByText("回顾本周研究组合").first()).toBeVisible();
  });

  test("custom ask save and delete", async ({ page }) => {
    await page.getByTitle("我的提问").click();
    const label = "E2E 自定义提问";
    await page.getByLabel("新提问模板").fill(label);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("button", { name: label, exact: true })).toBeVisible();
    await page.getByLabel(`删除「${label}」`).click();
  });

  test("import wizard opens from investments page", async ({ page }) => {
    await page.getByRole("button", { name: "导入组合" }).click();
    await expect(page.getByRole("heading", { name: "选择导入方式" })).toBeVisible();
  });
  test("portfolio replay ask shows attribution and boundary", async ({ page }) => {
    await page.getByTitle("投资上下文").click();
    await page
      .getByRole("dialog", { name: "投资上下文选择器" })
      .getByRole("button", { name: /AI 光模块研究组合/ })
      .click();
    const form = await fillAsk(page, "我的组合相对市场表现如何");
    await form.getByRole("button", { name: "发送" }).click();
    await expect(page).toHaveURL(/\/conversations/, { timeout: 15_000 });
    await expect(page.getByText("当前权重历史回放", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("贡献拆解").first()).toBeVisible();
    await expect(page.getByText("不含交易成本").first()).toBeVisible();
  });
});
