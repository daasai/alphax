import type { AiPortfolioPayload } from "@/lib/types";

export function PortfolioAnswer({ payload }: { payload: AiPortfolioPayload }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <p className="text-sm leading-relaxed text-on-surface">{payload.summary}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric label="期间" value={payload.period} />
          <Metric
            label="组合收益"
            value={`${payload.portfolioReturn >= 0 ? "+" : ""}${payload.portfolioReturn.toFixed(2)}%`}
            tone={payload.portfolioReturn >= 0 ? "up" : "down"}
          />
          <Metric
            label={payload.benchmark}
            value={`${payload.benchmarkReturn >= 0 ? "+" : ""}${payload.benchmarkReturn.toFixed(2)}%`}
            tone={payload.benchmarkReturn >= 0 ? "up" : "down"}
          />
          <Metric label="Beta" value={payload.beta.toFixed(2)} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric label="Sharpe" value={payload.sharpe.toFixed(2)} />
          {payload.volatility != null && (
            <Metric label="年化波动率" value={`${payload.volatility.toFixed(2)}%`} />
          )}
          {payload.maxDrawdown != null && (
            <Metric
              label="最大回撤"
              value={`${payload.maxDrawdown.toFixed(2)}%`}
              tone="down"
            />
          )}
          {!payload.volatility && <Metric label="风险说明" value={payload.riskNote} small />}
        </div>
        {payload.sampleWindow && (
          <p className="mt-2 text-[11px] text-on-surface-variant">
            样本窗口：{payload.sampleWindow}
          </p>
        )}
      </div>

      {payload.formulas && (
        <details className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <summary className="cursor-pointer text-xs font-semibold text-on-surface-variant hover:text-on-surface">
            计算口径与公式 ▾
          </summary>
          <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
            {payload.formulas}
          </p>
        </details>
      )}

      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
          归因
        </div>
        <div className="space-y-2">
          {payload.attribution.map((a) => (
            <div key={a.ticker} className="flex items-center justify-between text-sm">
              <span className="font-mono text-xs font-semibold text-primary">{a.ticker}</span>
              <span
                className={`font-mono text-xs ${
                  a.contribution >= 0 ? "text-primary" : "text-error"
                }`}
              >
                {a.contribution >= 0 ? "+" : ""}
                {a.contribution.toFixed(2)} 点
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
        {payload.boundary}
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
  small,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
  small?: boolean;
}) {
  return (
    <div className="rounded-lg bg-surface-container-low px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">
        {label}
      </div>
      <div
        className={`mt-0.5 ${small ? "text-xs leading-snug" : "font-display text-base font-semibold"} ${
          tone === "up" ? "text-primary" : tone === "down" ? "text-error" : "text-on-surface"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
