"use client";

import { useState } from "react";
import { PORTFOLIO, WATCHLIST, WORKSPACES } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";

type Tab = "portfolio" | "watch" | "workspace" | "method";

export function ObjectDrawer({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("portfolio");
  const selected = useAppStore((s) => s.selectedObjectTokens);
  const toggle = useAppStore((s) => s.toggleObjectToken);

  const rows =
    tab === "portfolio"
      ? PORTFOLIO.map((p) => ({ token: `组合 > ${p.name}`, sub: p.theme }))
      : tab === "watch"
        ? WATCHLIST.map((w) => ({ token: `关注 > ${w.name}`, sub: w.reason }))
        : tab === "workspace"
          ? WORKSPACES.filter((w) => w.status !== "草稿").map((w) => ({
              token: `研究 > ${w.title.slice(0, 18)}…`,
              sub: w.status,
            }))
          : [
              { token: "方法 > 高速互联持仓策略", sub: "v3" },
              { token: "方法 > AI 算力主题跟踪策略", sub: "v1" },
            ];

  return (
    <div className="absolute bottom-full left-0 mb-2 w-[22rem] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between border-b border-outline-variant/60 px-3 py-2">
        <span className="text-sm font-semibold tracking-normal">研究对象</span>
        <button type="button" onClick={onClose} className="text-xs text-on-surface-variant">
          关闭
        </button>
      </div>
      <div className="flex gap-1 border-b border-outline-variant/60 px-2 py-2">
        {(
          [
            ["portfolio", "组合"],
            ["watch", "关注"],
            ["workspace", "研究"],
            ["method", "方法"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              tab === id ? "bg-primary-fixed text-primary" : "text-on-surface-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="max-h-56 overflow-y-auto p-2 custom-scrollbar">
        {rows.map((r) => {
          const on = selected.includes(r.token);
          return (
            <button
              key={r.token}
              type="button"
              onClick={() => toggle(r.token)}
              className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm ${
                on ? "bg-primary-fixed/70" : "hover:bg-surface-container-low"
              }`}
            >
              <div className="font-medium">{r.token}</div>
              <div className="text-[11px] text-on-surface-variant line-clamp-1">{r.sub}</div>
            </button>
          );
        })}
      </div>
      <p className="border-t border-outline-variant/60 px-3 py-2 text-[11px] text-on-surface-variant">
        选中对象以可移除 token 显示；不会隐式带入未选择的私有对象。
      </p>
    </div>
  );
}
