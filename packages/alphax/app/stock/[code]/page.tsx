import Link from "next/link";
import { notFound } from "next/navigation";
import { getMarketData } from "@alpha/alphabase/market";
import { percentileRank } from "@alpha/alphabase/analytics/returns";
import { yearsAgoYmd, yyyymmdd, formatYmdDisplay } from "@alpha/alphabase/utils/dates";
import { OpenResearchOverlayButton } from "./OpenResearchOverlayButton";
import { StockWatchButton } from "./StockWatchButton";

function MiniTrend({ points }: { points: Array<{ date: string; value: number }> }) {
  if (points.length < 2) return <div className="text-xs text-on-surface-variant">等待数据</div>;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const w = 480;
  const h = 120;
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p.value - min) / (max - min || 1)) * (h - 10) - 5;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-32 w-full text-primary">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default async function StockPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: rawCode } = await params;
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
  if (!security) notFound();

  const period = { start: yearsAgoYmd(2), end: yyyymmdd() };
  const [pe, close, roe, disclosures, snapshot] = await Promise.all([
    market.getSeries({ tsCode: security.tsCode, metric: "pe_ttm", period }),
    market.getSeries({
      tsCode: security.tsCode,
      metric: "close",
      period,
      adjust: "qfq",
    }),
    market.getSeries({ tsCode: security.tsCode, metric: "roe", period }),
    market.getDisclosures({
      tsCode: security.tsCode,
      categories: ["announcement", "forecast"],
      period: { start: yearsAgoYmd(1), end: yyyymmdd() },
    }),
    market.getSnapshot({ tsCodes: [security.tsCode], limit: 1 }),
  ]);

  const quoteRow = snapshot.rows.find((r) => r.security.tsCode === security.tsCode);
  const lastPrice = quoteRow?.close ?? close.points.at(-1)?.value;
  const lastChangePct = quoteRow?.pctChg ?? null;

  const lastPe = pe.points.at(-1)?.value;
  const pePct =
    lastPe == null ? null : percentileRank(pe.points.map((p) => p.value), lastPe);

  // Dedupe ROE points that share the same report date (F32).
  const roeByDate = new Map<string, { date: string; value: number }>();
  for (const p of roe.points) roeByDate.set(p.date, p);
  const roePoints = [...roeByDate.values()];

  return (
    <div className="custom-scrollbar h-full overflow-y-auto px-6 py-6 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link href="/dashboard" className="text-xs text-primary underline">
              ← 仪表盘
            </Link>
            <h1 className="mt-2 font-display text-3xl">
              {security.name}{" "}
              <span className="text-lg text-on-surface-variant">{security.tsCode}</span>
            </h1>
            <p className="text-sm text-on-surface-variant">{security.industry ?? "—"}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              {lastPrice != null && Number.isFinite(lastPrice) ? (
                <>
                  ¥{lastPrice.toFixed(2)}
                  {lastChangePct != null && Number.isFinite(lastChangePct) ? (
                    <span
                      className={`ml-2 text-base font-medium ${
                        lastChangePct >= 0 ? "text-primary" : "text-error"
                      }`}
                    >
                      {lastChangePct >= 0 ? "+" : ""}
                      {lastChangePct.toFixed(2)}%
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="text-base font-medium text-on-surface-variant">暂无现价</span>
              )}
            </p>
            {snapshot.asOf ? (
              <p className="text-xs text-on-surface-variant">
                行情截至 {formatYmdDisplay(snapshot.asOf)}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <OpenResearchOverlayButton tsCode={security.tsCode} />
            <StockWatchButton tsCode={security.tsCode} name={security.name} />
          </div>
        </div>

        <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <h2 className="text-sm font-medium">关键变化摘要</h2>
          <ul className="mt-2 space-y-1 text-sm text-on-surface-variant">
            <li>
              估值：PE_TTM {lastPe ?? "—"}
              {pePct != null ? `，窗口分位 ${pePct.toFixed(1)}%` : ""}
              {pe.points.at(-1)?.date ? `（数据时间 ${formatYmdDisplay(pe.points.at(-1)!.date)}）` : ""}
            </li>
            <li>财务：ROE 序列 {roePoints.length} 个报告期点</li>
            <li>披露：近一年元数据 {disclosures.length} 条</li>
            <li>不能推出：买卖时点、目标价或综合评分</li>
          </ul>
        </section>

        <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <h2 className="text-sm font-medium">前复权收盘价趋势</h2>
          <MiniTrend points={close.points} />
          <p className="mt-2 text-xs text-on-surface-variant">{close.methodology}</p>
        </section>

        <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <h2 className="text-sm font-medium">PE_TTM 与历史分位</h2>
          <MiniTrend points={pe.points} />
          <p className="mt-2 text-xs text-on-surface-variant">{pe.methodology}</p>
        </section>

        <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <h2 className="text-sm font-medium">财务摘要（ROE）</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {roePoints.map((p) => (
              <li key={p.date} className="flex justify-between">
                <span>{formatYmdDisplay(p.date)}</span>
                <span>{p.value}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-on-surface-variant">{roe.methodology}</p>
        </section>

        <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <h2 className="text-sm font-medium">业绩预告 / 公告</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {disclosures.map((d) => (
              <li key={d.id} className="rounded-lg bg-surface-container-low px-3 py-2">
                <div className="text-xs text-on-surface-variant">
                  {formatYmdDisplay(d.date)} · {d.category}
                </div>
                {d.url ? (
                  <a href={d.url} className="text-primary underline" target="_blank" rel="noreferrer">
                    {d.title}
                  </a>
                ) : (
                  d.title
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
