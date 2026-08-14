import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { probeTushareApis } from "@alpha/alphabase/market/tushareAdapter";

async function main() {
  const token = process.env.TUSHARE_TOKEN;
  const outDir = path.join(process.cwd(), "scripts", "out");
  mkdirSync(outDir, { recursive: true });

  if (!token) {
    const report = {
      status: "skipped",
      reason: "TUSHARE_TOKEN not set",
      recommendation: "Run with TUSHARE_TOKEN=... npm run probe:tushare",
      defaultProvider: "fixture",
      license: "See docs/adr/0001-tushare-usage-boundary.md",
    };
    writeFileSync(path.join(outDir, "tushare-capability.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  const results = await probeTushareApis(token);
  const report = {
    status: "completed",
    probedAt: new Date().toISOString(),
    results,
    coreOk: ["stock_basic", "daily", "daily_basic", "adj_factor"].every((api) =>
      results.some((r) => r.api === api && r.ok),
    ),
  };
  writeFileSync(path.join(outDir, "tushare-capability.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (!report.coreOk) process.exitCode = 2;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
