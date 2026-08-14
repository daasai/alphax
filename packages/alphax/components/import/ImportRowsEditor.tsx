"use client";

import { Plus, Trash2 } from "lucide-react";
import type { DraftRow, RowIssue } from "./importSources";

export function ImportRowsEditor({
  rows,
  issues,
  onChange,
  onAdd,
  onRemove,
}: {
  rows: DraftRow[];
  issues: RowIssue[];
  onChange: (id: string, patch: Partial<DraftRow>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  const issueFor = (id: string) => issues.filter((i) => i.rowId === id).map((i) => i.message);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[1.2fr_1.4fr_0.7fr_auto] gap-2 px-1 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
        <span>代码</span>
        <span>名称</span>
        <span>权重 %</span>
        <span className="sr-only">操作</span>
      </div>

      {rows.map((r) => {
        const rowIssues = issueFor(r.id);
        return (
          <div key={r.id}>
            <div className="grid grid-cols-[1.2fr_1.4fr_0.7fr_auto] items-center gap-2">
              <input
                value={r.tsCode}
                onChange={(e) => onChange(r.id, { tsCode: e.target.value })}
                placeholder="300502.SZ"
                aria-label="标的代码"
                className="min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm outline-none focus:border-primary"
              />
              <input
                value={r.name}
                onChange={(e) => onChange(r.id, { name: e.target.value })}
                placeholder="新易盛"
                aria-label="标的名称"
                className="min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm outline-none focus:border-primary"
              />
              <input
                value={r.weight}
                onChange={(e) => onChange(r.id, { weight: e.target.value })}
                inputMode="decimal"
                placeholder="40"
                aria-label="研究权重"
                className="min-w-0 rounded-lg border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => onRemove(r.id)}
                aria-label={`删除 ${r.tsCode || "该行"}`}
                className="rounded-lg border border-outline-variant p-1.5 text-on-surface-variant hover:text-error"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
            {rowIssues.length > 0 && (
              <p className="mt-1 pl-1 text-[11px] text-error">{rowIssues.join(" · ")}</p>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-outline-variant px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:border-primary/40 hover:text-primary"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
        添加一行
      </button>
    </div>
  );
}
