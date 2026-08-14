"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { EXPLORE_CARDS } from "@/lib/mockData";
import { buildGuideReply } from "@/lib/askEngine";

const GROUPS = ["主题驱动", "经营变化", "估值/预期", "风险与反方", "比较研究"];

export default function ExplorePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [guide, setGuide] = useState(false);
  const [compiled, setCompiled] = useState(false);
  const [conditions, setConditions] = useState({
    objects: "沪深 300 高股息候选",
    fields: "股息率、自由现金流、行业",
    time: "近 3 年",
    sources: "公开披露",
    exclude: "金融、能源",
    uncertain: "自由现金流行业中位数基准未建立",
  });

  const cards = useMemo(() => EXPLORE_CARDS, []);
  const guideReply = buildGuideReply();

  const runCompile = () => {
    setCompiled(true);
    setGuide(false);
  };

  return (
    <AppShell>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">探索</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-normal">发现公司、主题与研究线索</h1>
      <p className="mt-1 text-sm text-on-surface-variant">
        自然语言 → 可确认条件 → 研究集合。不做「热门推荐」或买卖排序。
      </p>

      <div className="mt-4 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="例如：高股息但不想过度集中金融能源"
          className="flex-1 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={() => {
            if (!query.trim()) {
              setGuide(true);
              return;
            }
            if (query.includes("不知道") || query.length < 6) {
              setGuide(true);
              return;
            }
            runCompile();
          }}
          className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-on-primary"
        >
          编译条件
        </button>
        <button
          type="button"
          onClick={() => setGuide(true)}
          className="rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-semibold"
        >
          Guide me
        </button>
      </div>

      {guide && (
        <div className="mt-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-[11px] font-bold uppercase text-on-surface-variant">引导澄清</div>
          <p className="mt-2 text-sm">{guideReply.clarification}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {guideReply.followUps.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setQuery(q);
                  setGuide(false);
                  if (q.includes("复核")) router.push("/alerts");
                  else router.push(`/plan?q=${encodeURIComponent(q)}`);
                }}
                className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs hover:bg-primary-fixed"
              >
                {q}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setGuide(false);
              router.push(`/plan?q=${encodeURIComponent(query || "只建立计划，不开始收集")}`);
            }}
            className="mt-3 text-xs font-semibold text-primary"
          >
            只建立计划，不开始收集 →
          </button>
        </div>
      )}

      {compiled && (
        <div className="mt-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="text-[11px] font-bold uppercase text-on-surface-variant">条件编译区（确认前不广泛检索）</div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["objects", "对象范围"],
                ["fields", "字段"],
                ["time", "时间"],
                ["sources", "来源"],
                ["exclude", "排除"],
                ["uncertain", "不确定部分"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-xs">
                <span className="font-semibold text-on-surface-variant">{label}</span>
                <input
                  value={conditions[key]}
                  onChange={(e) => setConditions({ ...conditions, [key]: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-outline-variant px-2 py-1.5 text-sm outline-none focus:border-primary"
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => router.push(`/plan?q=${encodeURIComponent(query || "按已确认条件建立研究")}`)}
              className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-on-primary"
            >
              确认并建立研究计划
            </button>
            <button
              type="button"
              className="rounded-full border border-outline-variant px-4 py-2 text-xs font-semibold"
            >
              保存探索条件
            </button>
          </div>
          <div className="mt-4 rounded-lg bg-surface-container-low p-3">
            <div className="text-xs font-bold">结果预览（示意）</div>
            <p className="mt-1 text-sm text-on-surface-variant">
              范围已确认 · 预估 12 家公司 · 覆盖：定期报告完整 · 缺口：{conditions.uncertain}
            </p>
            <div className="mt-2 space-y-1 text-sm">
              {["中国神华（非能源集中？需核对）", "长江电力", "中国移动"].map((name) => (
                <div key={name} className="flex items-center justify-between rounded-md bg-surface-container-lowest px-2 py-1.5">
                  <span>{name}</span>
                  <span className="text-[11px] text-outline">纳入：股息率门槛；未覆盖自由现金流基准</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-outline">排序仅按股息率字段；无「值得买」默认排序。</p>
          </div>
        </div>
      )}

      <section className="mt-6">
        <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">探索卡</h2>
        {GROUPS.map((g) => {
          const items = cards.filter((c) => c.group === g);
          if (!items.length) return null;
          return (
            <div key={g} className="mt-3">
              <div className="mb-1.5 text-xs font-semibold text-on-surface-variant">{g}</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => router.push(`/plan?q=${encodeURIComponent(c.title)}`)}
                    className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3 text-left hover:border-primary/40"
                  >
                    <div className="text-sm font-semibold">{c.title}</div>
                    <div className="mt-1 text-xs text-on-surface-variant">{c.description}</div>
                    <div className="mt-2 text-[11px] text-outline">预估范围：{c.estimatedRange}</div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-6">
        <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">保存的探索</h2>
        <div className="mt-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">高股息 · 剔金融能源 · v1</div>
              <div className="mt-0.5 text-xs text-on-surface-variant">
                条件版本 2026-07-20 · 最近运行：未执行 · 字段：股息率 / FCF
              </div>
            </div>
            <Link href="/plan?q=%E9%AB%98%E8%82%A1%E6%81%AF" className="text-xs font-semibold text-primary">
              重跑
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
