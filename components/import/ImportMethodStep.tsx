"use client";

import { ClipboardList, FileSpreadsheet, Sparkles } from "lucide-react";
import { IMPORT_METHODS, SAMPLE_PORTFOLIOS, type ImportMethod } from "./importSources";

const ICONS = {
  manual: ClipboardList,
  csv: FileSpreadsheet,
  sample: Sparkles,
} as const;

export function ImportMethodStep({
  method,
  onSelect,
  sampleId,
  onSelectSample,
}: {
  method: ImportMethod | null;
  onSelect: (m: ImportMethod) => void;
  sampleId: string;
  onSelectSample: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-base font-semibold">选择导入方式</h3>
        <p className="mt-1 text-xs text-on-surface-variant">
          研究组合只保存在你的浏览器本地，不连接券商账户，也不会产生任何交易。
        </p>
      </div>

      <div className="space-y-2">
        {IMPORT_METHODS.map((m) => {
          const Icon = ICONS[m.id];
          const active = method === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              aria-pressed={active}
              className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left ${
                active
                  ? "border-primary bg-primary-fixed"
                  : "border-outline-variant bg-surface-container-lowest hover:border-primary/40"
              }`}
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-semibold">{m.label}</span>
                <span className="mt-0.5 block text-xs text-on-surface-variant">{m.desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      {method === "sample" && (
        <div className="rounded-xl border border-outline-variant bg-surface-container-low p-3">
          <div className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            选择一个示例组合
          </div>
          <div className="mt-2 space-y-2">
            {SAMPLE_PORTFOLIOS.map((s) => (
              <label
                key={s.id}
                className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 ${
                  sampleId === s.id
                    ? "border-primary bg-surface-container-lowest"
                    : "border-outline-variant bg-surface-container-lowest"
                }`}
              >
                <input
                  type="radio"
                  name="sample-portfolio"
                  checked={sampleId === s.id}
                  onChange={() => onSelectSample(s.id)}
                  className="mt-1 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium">{s.name}</span>
                  <span className="block text-xs text-on-surface-variant">
                    {s.desc} · {s.rows.length} 只
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
