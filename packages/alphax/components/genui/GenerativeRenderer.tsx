"use client";

import type { ComponentNode } from "@/lib/genui/contracts";

function Status({ state }: { state?: string }) {
  const labels: Record<string, string> = { partial: "数据不完整", stale: "数据已过期", conflict: "数据存在冲突", failed: "生成失败" };
  return state && state !== "ready" ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800">{labels[state] ?? state}</span> : null;
}

export function GenerativeRenderer({ node, isSelected = false, onSelect }: { node: ComponentNode; isSelected?: boolean; onSelect?: (id: string) => void }) {
  const props = node.props as Record<string, unknown>;
  const selected = node.persistable && Boolean(onSelect);
  const blocked = node.state === "failed" || node.state === "conflict";
  return (
    <section className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm" aria-labelledby={`${node.id}-title`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 id={`${node.id}-title`} className="font-display text-sm font-semibold text-on-surface">{String(props.title ?? node.fallback.title)}</h3>
        <div className="flex items-center gap-2"><Status state={node.state} />{selected && !blocked ? <button type="button" aria-pressed={isSelected} onClick={() => onSelect?.(node.id)} className="rounded-full border border-outline-variant px-2.5 py-1 text-xs text-on-surface-variant hover:bg-surface-container-low">{isSelected ? "已选择，取消保存" : "选择保存"}</button> : null}</div>
      </div>
      {node.state && node.state !== "ready" ? <div role="status" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{node.state === "partial" ? "部分数据暂不可用；现有数值仍保留来源与截止时间。" : node.state === "stale" ? "当前结果已过期，请检查截止时间后重新计算。" : node.fallback.text}{node.fallback.evidenceIds.length ? <span className="mt-1 block">证据：{node.fallback.evidenceIds.join("、")}</span> : null}</div> : null}
      {blocked ? <p className="text-sm leading-6 text-on-surface-variant">{node.fallback.text}</p> : node.type === "metric_comparison" ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {(props.metrics as Array<{ label: string; values: Record<string, number | null>; unit: string; status?: string }>).map((metric) => (
            <div key={metric.label} className="rounded-xl bg-surface-container-low p-3">
              <div className="flex items-center justify-between text-xs text-on-surface-variant"><span>{metric.label}</span><Status state={metric.status} /></div>
              <div className="mt-2 flex gap-5 text-lg font-semibold tabular-nums text-on-surface">
                {Object.entries(metric.values).map(([entity, value]) => <span key={entity} title={entity}>{value == null ? "—" : `${value.toFixed(2)}${metric.unit}`}</span>)}
              </div>
            </div>
          ))}
        </div>
      ) : node.type === "series_comparison" ? (
        <div className="grid gap-2 sm:grid-cols-2">{(props.entities as string[]).map((entity) => <div key={entity} className="rounded-xl bg-surface-container-low p-3"><div className="text-xs text-on-surface-variant">{entity}</div><div className="mt-2 flex items-end gap-1" aria-label={`${entity} 净值序列`}>{((props.series as Record<string, Array<{ value: number }>>)[Object.keys(props.series as object)[(props.entities as string[]).indexOf(entity)] ?? ""] ?? []).map((point, index) => <span key={index} className="h-8 w-2 rounded-t bg-primary/70" style={{ height: `${Math.max(8, Math.min(48, point.value * 28))}px` }} />)}</div></div>)}</div>
      ) : node.type === "exposure_table" ? (
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-outline-variant/50 text-xs text-on-surface-variant"><th className="py-2">维度</th><th>510300.SH</th><th>510880.SH</th></tr></thead><tbody>{(props.rows as Array<{ name: string; values: Record<string, number>; unit: string }>).map((row) => <tr key={row.name} className="border-b border-outline-variant/30"><th className="py-2 font-medium">{row.name}</th><td>{row.values["510300.SH"]}{row.unit}</td><td>{row.values["510880.SH"]}{row.unit}</td></tr>)}</tbody></table></div>
      ) : node.type === "evidence_list" ? (
        <ul className="space-y-2 text-sm text-on-surface-variant">{(props.sources as Array<{ id: string; title: string; provider: string; asOf?: string; note?: string }>).map((source) => <li key={source.id} className="rounded-xl bg-surface-container-low p-3"><div className="font-medium text-on-surface">{source.title}</div><div className="mt-1 text-xs">{source.provider} · 截止 {source.asOf ?? "—"}{source.note ? ` · ${source.note}` : ""}</div></li>)}</ul>
      ) : node.type === "parameter_controls" ? <div className="flex flex-wrap gap-2 text-sm"><span className="rounded-lg bg-primary-fixed px-3 py-2">周期：{String(props.period)}</span><span className="rounded-lg bg-primary-fixed px-3 py-2">基准：{String(props.benchmark)}</span></div>
        : <p className="text-sm leading-6 text-on-surface-variant">{String(props.text ?? node.fallback.text)}</p>}
    </section>
  );
}
