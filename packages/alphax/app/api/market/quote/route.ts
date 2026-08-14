import { NextResponse } from "next/server";
import { getMarketData } from "@alpha/alphabase/market";
import { resolveMarketProvider } from "@alpha/alphabase/market/provider";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const codesParam = searchParams.get("codes") ?? "";
    const codes = codesParam
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);

    if (codes.length === 0) {
      return NextResponse.json({ error: "codes query param required" }, { status: 400 });
    }

    const provider = resolveMarketProvider();
    const market = getMarketData();
    const snapshots = await market.getSnapshot({ tsCodes: codes, limit: codes.length });

    const quotes = snapshots.rows.map((s) => ({
      tsCode: s.security.tsCode,
      name: s.security.name,
      price: s.close,
      changePct: s.pctChg,
      asOf: s.tradeDate,
      _source: provider,
    }));

    return NextResponse.json({ provider, quotes });
  } catch (error) {
    const message = error instanceof Error ? error.message : "quote unavailable";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
