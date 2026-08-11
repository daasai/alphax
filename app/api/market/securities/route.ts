import { NextResponse } from "next/server";
import { getMarketData } from "@/lib/market";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  const provider = process.env.MARKET_DATA_PROVIDER ?? "fixture";
  const market = getMarketData();
  const results = await market.searchSecurities(q);

  return NextResponse.json({
    provider,
    results: results.map((r) => ({
      tsCode: r.tsCode,
      name: r.name,
      industry: r.industry,
      _source: provider,
    })),
  });
}
