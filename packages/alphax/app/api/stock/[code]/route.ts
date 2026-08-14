import { NextResponse } from "next/server";
import { getMarketData } from "@alpha/alphabase/market";
import { percentileRank } from "@alpha/alphabase/analytics/returns";
import { yearsAgoYmd, yyyymmdd } from "@alpha/alphabase/utils/dates";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ code: string }> },
) {
  const { code: rawCode } = await ctx.params;
  const code = decodeURIComponent(rawCode);
  const symbol = code.match(/\d{6}/)?.[0] ?? code.replace(/\.(SH|SZ|BJ)$/i, "");
  const market = getMarketData();
  const matches = await market.searchSecurities(symbol);
  const security =
    matches.find(
      (m) =>
        m.tsCode === code ||
        m.tsCode.toUpperCase() === code.toUpperCase() ||
        m.symbol === symbol ||
        m.tsCode.startsWith(`${symbol}.`),
    ) ?? matches[0];
  if (!security) {
    return NextResponse.json({ error: "not found", code, symbol }, { status: 404 });
  }

  const period = { start: yearsAgoYmd(2), end: yyyymmdd() };
  const pe = await market.getSeries({
    tsCode: security.tsCode,
    metric: "pe_ttm",
    period,
  });
  const close = await market.getSeries({
    tsCode: security.tsCode,
    metric: "close",
    period,
    adjust: "qfq",
  });
  const roe = await market.getSeries({
    tsCode: security.tsCode,
    metric: "roe",
    period,
  });
  const disclosures = await market.getDisclosures({
    tsCode: security.tsCode,
    categories: ["announcement", "forecast"],
    period: { start: yearsAgoYmd(1), end: yyyymmdd() },
  });

  const lastPe = pe.points.at(-1)?.value;
  const pePct =
    lastPe == null ? null : percentileRank(
      pe.points.map((p) => p.value),
      lastPe,
    );

  return NextResponse.json({
    security,
    peSeries: pe,
    closeSeries: close,
    financialSummary: {
      roePoints: roe.points,
      methodology: roe.methodology,
    },
    valuation: {
      peTtm: lastPe ?? null,
      percentile: pePct == null ? null : Number(pePct.toFixed(1)),
      asOf: pe.points.at(-1)?.date ?? null,
    },
    disclosures,
    sources: [...pe.sources, ...close.sources, ...roe.sources],
  });
}
