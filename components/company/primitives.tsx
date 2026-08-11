"use client";

/**
 * 个股页 overlay 的共用骨架件。
 * 转录依据：docs/research/magnifi-transcript/10-company-page.md §3、§16
 * 统一骨架 = 区块标签 → 一句话结论 → 速读 → 编号小节，每层都带 Ask 微入口。
 */

import type { ReactNode } from "react";
import { MessageCircleQuestion } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useAskSubmit } from "@/lib/useAskSubmit";

/** Ask 微入口 —— 点击后关闭 overlay 并把语境带进对话 */
export function AskChip({
  question,
  label = "问一问",
  variant = "ghost",
}: {
  question: string;
  label?: string;
  variant?: "ghost" | "solid";
}) {
  const { submit, isAsking } = useAskSubmit();
  const closeCompany = useAppStore((s) => s.closeCompany);

  return (
    <button
      type="button"
      data-ask-entry
      disabled={isAsking}
      title={question}
      onClick={() => {
        closeCompany();
        void submit(question);
      }}
      className={
        variant === "solid"
          ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-on-primary disabled:opacity-50"
          : "inline-flex shrink-0 items-center gap-1 rounded-full border border-outline-variant bg-surface-container-lowest px-2.5 py-1 text-[11px] font-medium text-primary hover:border-primary disabled:opacity-50"
      }
    >
      <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden />
      {label}
    </button>
  );
}

/** tab 级外壳：大写区块标签 + 一句话结论 + 速读段 */
export function TabShell({
  label,
  headline,
  subtitle,
  quickReadTitle = "速读",
  quickRead,
  askQuestion,
  children,
}: {
  label: string;
  headline: string;
  subtitle?: string;
  quickReadTitle?: string;
  quickRead?: ReactNode;
  askQuestion: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-on-surface-variant">
            {label}
          </div>
          <h2 className="font-display mt-1.5 text-lg font-bold leading-snug tracking-tight text-on-surface">
            {headline}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-sm text-on-surface-variant">{subtitle}</p>
          ) : null}
        </div>
        <AskChip question={askQuestion} variant="solid" />
      </header>

      {quickRead ? (
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-on-surface-variant">
            {quickReadTitle}
          </div>
          <div className="mt-2 text-sm leading-relaxed text-on-surface">{quickRead}</div>
        </div>
      ) : null}

      {children}
    </div>
  );
}

/** 编号小节：01 / 02 / 03，右上角带区块级 Ask */
export function Section({
  index,
  title,
  subtitle,
  askQuestion,
  id,
  children,
}: {
  index?: string;
  title: string;
  subtitle?: string;
  askQuestion: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4 space-y-3">
      <div className="flex items-start justify-between gap-3 border-b border-outline-variant pb-2">
        <div className="min-w-0">
          <h3 className="flex items-baseline gap-2 text-sm font-semibold text-on-surface">
            {index ? (
              <span className="font-mono text-xs text-on-surface-variant">{index}</span>
            ) : null}
            <span className="uppercase tracking-[0.08em]">{title}</span>
          </h3>
          {subtitle ? (
            <p className="mt-1 text-xs text-on-surface-variant">{subtitle}</p>
          ) : null}
        </div>
        <AskChip question={askQuestion} />
      </div>
      {children}
    </section>
  );
}

/** 无编号的轻量子块 */
export function SubBlock({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
          {title}
        </div>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export type MetricItem = {
  label: string;
  value: string;
  note?: string | null;
  tone?: "default" | "up" | "down";
};

export function MetricGrid({ items, columns = 3 }: { items: MetricItem[]; columns?: 2 | 3 | 4 }) {
  const cols =
    columns === 2 ? "sm:grid-cols-2" : columns === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3";
  return (
    <div className={`grid grid-cols-2 gap-3 ${cols}`}>
      {items.map((m) => (
        <div
          key={m.label}
          className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3"
        >
          <div className="text-[11px] font-medium text-on-surface-variant">{m.label}</div>
          <div
            className={`font-display mt-1 text-base font-bold tracking-tight ${
              m.tone === "up" ? "text-primary" : m.tone === "down" ? "text-error" : "text-on-surface"
            }`}
          >
            {m.value}
          </div>
          {m.note ? (
            <div className="mt-1 text-[11px] text-on-surface-variant">{m.note}</div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** 周期 / 报表类型切换 chip 组 */
export function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1 rounded-lg bg-surface-container p-1"
    >
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={o.key === value}
          onClick={() => onChange(o.key)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            o.key === value
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** 表格外壳 —— 统一边框与横向滚动 */
export function TableShell({
  children,
  minWidth = 520,
}: {
  children: ReactNode;
  minWidth?: number;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
}: {
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={`px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  mono,
  tone,
}: {
  children: ReactNode;
  align?: "left" | "right";
  mono?: boolean;
  tone?: "default" | "up" | "down" | "muted";
}) {
  return (
    <td
      className={`px-3 py-2.5 ${align === "right" ? "text-right" : ""} ${
        mono ? "font-mono text-xs" : ""
      } ${
        tone === "up"
          ? "text-primary font-semibold"
          : tone === "down"
            ? "text-error font-semibold"
            : tone === "muted"
              ? "text-on-surface-variant"
              : ""
      }`}
    >
      {children}
    </td>
  );
}

/** 带正负色的百分比 */
export function SignedPct({ value, digits = 2 }: { value: number; digits?: number }) {
  const up = value >= 0;
  return (
    <span className={up ? "text-primary" : "text-error"}>
      {up ? "+" : ""}
      {value.toFixed(digits)}%
    </span>
  );
}

/** 空态与降级态的统一写法 */
export function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-4 text-sm text-on-surface-variant">
      {children}
    </div>
  );
}

export const DASH = "—";
