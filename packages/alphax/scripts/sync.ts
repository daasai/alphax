/**
 * Local sync entrypoint.
 * Default provider=fixture seeds conceptually from fixtures (no DB required for Slice 1).
 * With DATABASE_URL + TUSHARE_TOKEN, probes and documents capability; full COPY load can extend later.
 */
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

async function main() {
  const provider = process.env.MARKET_DATA_PROVIDER ?? "fixture";
  const outDir = path.join(process.cwd(), "scripts", "out");
  mkdirSync(outDir, { recursive: true });

  if (provider === "fixture") {
    const report = {
      status: "ok",
      provider,
      mode: "fixture-files",
      datasets: [
        "securities",
        "trade_cal",
        "daily",
        "daily_basic",
        "adj_factor",
        "fina_indicator",
        "anns",
        "forecasts",
        "index_daily",
      ],
      note: "Slice 1 reads fixtures directly via FixtureAdapter. Prisma schema ready for later DB projection.",
      syncedAt: new Date().toISOString(),
    };
    writeFileSync(path.join(outDir, "sync-report.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  if (!process.env.TUSHARE_TOKEN) {
    console.error("MARKET_DATA_PROVIDER=tushare requires TUSHARE_TOKEN");
    process.exit(1);
  }

  const { probeTushareApis } = await import("@alpha/alphabase/market");
  const { loadTushareGatewayConfigFromEnv } = await import("@alpha/alphabase/tushare");
  const results = await probeTushareApis(loadTushareGatewayConfigFromEnv());
  const report = {
    status: "partial",
    provider: "tushare",
    mode: "probe-before-bulk-load",
    results,
    next: "Implement COPY upsert after capability matrix is green",
    syncedAt: new Date().toISOString(),
  };
  writeFileSync(path.join(outDir, "sync-report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
