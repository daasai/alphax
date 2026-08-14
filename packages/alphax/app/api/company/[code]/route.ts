import { NextResponse } from "next/server";
import { buildCompanyProfileFromMarket } from "@alpha/alphabase/company/buildFromMarket";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ code: string }> },
) {
  const { code } = await ctx.params;
  const profile = await buildCompanyProfileFromMarket(code);
  if (!profile) {
    return NextResponse.json({ error: "not found", code }, { status: 404 });
  }
  return NextResponse.json(profile);
}
