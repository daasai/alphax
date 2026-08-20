import { NextResponse } from "next/server";
import { getMarketData, resolveMarketProvider } from "@/lib/alphabase/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();

    if (!q) {
      return NextResponse.json({ results: [] });
    }

    const provider = await resolveMarketProvider();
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
  } catch (error) {
    const message = error instanceof Error ? error.message : "securities unavailable";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
