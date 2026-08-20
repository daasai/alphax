import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { getMarketData } from "@alpha/alphabase/market";
import { probeTushareApis } from "@alpha/alphabase/market";
import {
  createTushareGateway,
  loadTushareGatewayConfigFromEnv,
  probeTushareGateway,
} from "@alpha/alphabase/tushare";

async function main() {
  const outDir = path.join(process.cwd(), "scripts", "out");
  mkdirSync(outDir, { recursive: true });

  if (!process.env.TUSHARE_TOKEN) {
    const report = {
      status: "skipped",
      reason: "TUSHARE_TOKEN not set",
      recommendation: "Run with TUSHARE_TOKEN=... npm run probe:tushare",
      defaultProvider: "fixture",
      license: "See docs/adr/0001-tushare-usage-boundary.md",
    };
    writeFileSync(path.join(outDir, "tushare-capability.json"), JSON.stringify(report, null, 2));
    writeFileSync(path.join(outDir, "tushare-live-verify.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  process.env.MARKET_DATA_PROVIDER = process.env.MARKET_DATA_PROVIDER ?? "tushare";
  const config = loadTushareGatewayConfigFromEnv();
  const gateway = createTushareGateway(config);
  const tradeDate = await gateway
    .query("trade_cal", {
      exchange: "SSE",
      start_date: "20260101",
      end_date: "20261231",
      is_open: "1",
    })
    .then((rows) =>
      rows
        .map((r) => String(r.cal_date))
        .filter(Boolean)
        .sort((a, b) => b.localeCompare(a))[0],
    )
    .catch(() => "20260807");

  const legacyResults = await probeTushareApis(config);
  const liveReport = await probeTushareGateway(gateway, config, tradeDate ?? "20260807");

  let productSmoke: Record<string, unknown> = { skipped: "独立凭证未配置" };
  if (config.independent) {
    try {
      const market = getMarketData();
      const latestTradeDate = await market.getLatestTradeDate();
      const disclosures = await market.getDisclosures({
        tsCode: "600519.SH",
        period: { start: "20250101", end: "20251231" },
        categories: ["announcement", "financial"],
      });
      productSmoke = {
        latestTradeDate,
        disclosuresCount: disclosures.length,
      };
    } catch (e) {
      productSmoke = { skipped: e instanceof Error ? e.message : String(e) };
    }
  }

  const capability = {
    status: "completed",
    probedAt: new Date().toISOString(),
    results: legacyResults,
    coreOk: ["stock_basic", "daily", "daily_basic", "adj_factor"].every((api) =>
      legacyResults.some((r) => r.api === api && r.ok),
    ),
  };

  const liveVerify = {
    ...liveReport,
    steps: {
      ...liveReport.steps,
      productSmoke,
    },
  };

  writeFileSync(path.join(outDir, "tushare-capability.json"), JSON.stringify(capability, null, 2));
  writeFileSync(path.join(outDir, "tushare-live-verify.json"), JSON.stringify(liveVerify, null, 2));
  console.log(JSON.stringify({ capability, liveVerify }, null, 2));

  if (!capability.coreOk) process.exitCode = 2;
  if (config.independent && !liveReport.independentOk) process.exitCode = 2;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
