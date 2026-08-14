"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { Badge, EvidenceStatusBadge } from "@/components/ui/Badges";
import { MiniChart } from "@/components/ui/MiniChart";
import { COMPANIES } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";
import type { CompanyEvent } from "@/lib/types";

const TABS = ["判断摘要", "经营驾驶舱", "事件与证据", "更多资料"] as const;

export default function CompanyPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const company = COMPANIES[code];
  const workspaces = useAppStore((s) => s.workspaces);
  const [tab, setTab] = useState<(typeof TABS)[number]>("判断摘要");

  const linkedWs = useMemo(
    () => workspaces.filter((w) => w.relatedCodes.includes(code)),
    [workspaces, code]
  );

  const eventsByPremise = useMemo(() => {
    if (!company) return [] as [string, CompanyEvent[]][];
    const map = new Map<string, CompanyEvent[]>();
    for (const e of company.events) {
      const key = e.affectedPremise || "未映射前提";
      const list = map.get(key) || [];
      list.push(e);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [company]);

  if (!company) {
    return (
      <AppShell>
        <p className="text-sm">暂无该公司资料（原型仅内置 300502 新易盛）。</p>
        <Link href="/company/300502" className="mt-2 inline-block text-sm text-primary">
          打开新易盛
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell
      suggestions={[
        `过去四季度${company.name}毛利率怎样？`,
        `${company.name}这条中报讲了什么？`,
      ]}
    >
      <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-normal">{company.name}</h1>
              <span className="text-sm text-on-surface-variant">{company.code}</span>
              {company.held && <Badge tone="primary">已持有</Badge>}
              {company.watched && <Badge tone="ok">已关注</Badge>}
            </div>
            <p className="mt-1 text-sm text-on-surface-variant">
              {company.market} · {company.industry} · 主题：{company.themes.join("、")}
            </p>
            <p className="mt-1 text-xs text-outline">{company.dataStatus}</p>
          </div>
          {company.priceSeries && (
            <div className="w-40 shrink-0 opacity-80">
              <MiniChart series={company.priceSeries} height={56} />
            </div>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => router.push("/workspace/ws-xinyisheng")}
            className="rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-on-primary"
          >
            在我的研究中打开
          </button>
          <button
            type="button"
            onClick={() =>
              router.push(`/plan?q=${encodeURIComponent(`${company.name}的经营证据支持什么？`)}`)
            }
            className="rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold"
          >
            深度研究
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-1 overflow-x-auto custom-scrollbar pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              tab === t ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "判断摘要" && (
        <div className="mt-4 space-y-4">
          <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase text-on-surface-variant">当前判断</span>
              <Badge tone="primary">{company.bottomLineTag}</Badge>
            </div>
            {linkedWs[0]?.judgmentHistory[0] ? (
              <>
                <p className="mt-2 text-base leading-relaxed">
                  「{linkedWs[0].judgmentHistory[0].text}」
                </p>
                <p className="mt-1 text-[11px] text-outline">
                  来自「{linkedWs[0].title}」判断 v{linkedWs[0].judgmentHistory[0].version} ·{" "}
                  {linkedWs[0].judgmentHistory[0].confirmedAt}
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 text-base leading-relaxed">{company.bottomLine}</p>
                <p className="mt-1 text-[11px] text-outline">公共研究摘要草稿 · 非用户个人判断</p>
              </>
            )}
          </section>

          {linkedWs.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase text-on-surface-variant">在我的判断中扮演的角色</h2>
              <div className="mt-2 space-y-2">
                {linkedWs.map((w) => (
                  <Link
                    key={w.id}
                    href={`/workspace/${w.id}`}
                    className="block rounded-xl border border-outline-variant bg-surface-container-lowest p-3 hover:border-primary/40"
                  >
                    <div className="text-sm font-semibold">{w.title}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {w.premises.slice(0, 3).map((p) => (
                        <EvidenceStatusBadge key={p.id} status={p.evidenceStatus} />
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-xs font-bold uppercase text-on-surface-variant">最高优先级信号</h2>
            <div className="mt-2 space-y-2">
              {company.signals.map((s, i) => (
                <div key={s.title} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="mr-2 text-[11px] font-bold text-outline">#{i + 1}</span>
                      <span className="text-sm font-semibold">{s.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          // quick path via home ask — navigate with query hint by using plan for deep, else stay
                          s.title.includes("毛利率")
                            ? `/company/${code}`
                            : `/plan?q=${encodeURIComponent(`研究：${company.name} · ${s.title}`)}`
                        )
                      }
                      className="shrink-0 rounded-full bg-primary-fixed px-2.5 py-1 text-[11px] font-bold text-primary"
                    >
                      研究这一点
                    </button>
                  </div>
                  <p className="mt-1 text-xs">事实：{s.fact}</p>
                  <p className="mt-0.5 text-xs text-on-surface-variant">影响前提：{s.premise}</p>
                  <p className="mt-0.5 text-xs text-outline">缺口：{s.gap}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "经营驾驶舱" && (
        <div className="mt-4 space-y-4">
          {company.trendData.map((series) => (
            <div key={series.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
              <MiniChart series={series} />
              {series.id === "ms-gm" && (
                <p className="mt-2 text-xs text-j-warn">
                  预期—实际：机构隐含毛利率区间约 30%+；实际 Q2 29.1%，偏差约 -0.9pct（示意）。
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "事件与证据" && (
        <div className="mt-4 space-y-4">
          {eventsByPremise.map(([premise, events]) => (
            <section key={premise}>
              <h2 className="text-xs font-bold uppercase text-on-surface-variant">影响前提：{premise}</h2>
              <ul className="mt-2 space-y-2">
                {events.map((e, i) => (
                  <li
                    key={`${e.date}-${i}`}
                    className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5"
                  >
                    <div className="text-sm font-semibold">{e.title}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="text-outline">{e.date}</span>
                      {e.materialRole && <Badge tone="neutral">{e.materialRole}</Badge>}
                      {e.impact && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-bold ${
                            e.impact === "支持"
                              ? "bg-primary-fixed text-primary"
                              : e.impact === "削弱" || e.impact === "冲突"
                                ? "bg-j-warn-bg text-j-warn"
                                : "bg-surface-container text-on-surface-variant"
                          }`}
                        >
                          {e.impact}
                        </span>
                      )}
                      {e.verification && <span className="text-outline">{e.verification}</span>}
                    </div>
                    <div className="mt-0.5 text-xs text-on-surface-variant">{e.source}</div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {tab === "更多资料" && (
        <div className="mt-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          财务详情、业务与结构、估值、所有权、风险等资料层即将上线。P0 只做深三个工作面，避免空页签。
          <p className="mt-2 text-xs">不生成目标价、买卖建议或不透明健康分。</p>
        </div>
      )}
    </AppShell>
  );
}
