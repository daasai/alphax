"use client";

/** Tab 5 消息面 —— 转录 §8：情绪汇总 → 新闻卡（这对我意味着什么？/ 查看原文）→ 显示更多。 */

import { useState } from "react";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { DisclaimerBlock, DisclaimerNote } from "@/components/common/Disclaimer";
import { NEWS_SENTIMENT_LABELS, type CompanyNewsItem } from "@alpha/alphabase/company/types";
import { AskChip, Section, TabShell } from "../primitives";
import { askFor, type CompanyTabProps } from "../tabProps";

const PAGE_SIZE = 3;

function sentimentClass(s: CompanyNewsItem["sentiment"]) {
  if (s === "upbeat") return "text-primary";
  if (s === "cautious") return "text-error";
  return "text-on-surface-variant";
}

export function NewsTab({ profile, tabMeta }: CompanyTabProps) {
  const news = profile.news;
  const [shown, setShown] = useState(PAGE_SIZE);
  const { name, tsCode } = profile.identity;

  const total = Math.max(1, news.counts.total);
  const segments = [
    { key: "upbeat", n: news.counts.upbeat, cls: "bg-primary" },
    { key: "cautious", n: news.counts.cautious, cls: "bg-error" },
    { key: "neutral", n: news.counts.neutral, cls: "bg-surface-container-high" },
  ];

  return (
    <TabShell
      label={tabMeta.sectionLabel}
      headline={news.headline}
      quickRead={news.sentimentSummary}
      askQuestion={askFor(profile, "消息面：本周消息里哪条最关键？")}
    >
      <Section
        index="01"
        title="情绪汇总"
        askQuestion={askFor(profile, "01 情绪汇总的口径与分布")}
      >
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <div className="flex h-2 overflow-hidden rounded-full bg-surface-container">
            {segments.map((s) => (
              <div key={s.key} className={s.cls} style={{ width: `${(s.n / total) * 100}%` }} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
            <span>共 {news.counts.total} 条</span>
            <span className="text-primary">正面 {news.counts.upbeat}</span>
            <span className="text-error">谨慎 {news.counts.cautious}</span>
            <span>中性 {news.counts.neutral}</span>
          </div>
          <DisclaimerNote kind="aiNarrative" />
        </div>
      </Section>

      <Section
        index="02"
        title="逐条消息"
        subtitle="官方披露优先于媒体二次解读"
        askQuestion={askFor(profile, "02 逐条消息里官方披露说了什么？")}
      >
        <div className="space-y-3">
          {news.items.slice(0, shown).map((item) => (
            <article
              key={item.id}
              className={`rounded-xl border bg-surface-container-lowest p-4 ${
                item.official ? "border-primary/40" : "border-outline-variant"
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                <span className="font-medium text-on-surface-variant">{item.source}</span>
                <span className="text-on-surface-variant" aria-hidden>
                  ·
                </span>
                <span className="font-mono text-on-surface-variant">{item.date}</span>
                <span className="text-on-surface-variant" aria-hidden>
                  ·
                </span>
                <span className={`font-medium ${sentimentClass(item.sentiment)}`}>
                  {NEWS_SENTIMENT_LABELS[item.sentiment]}
                </span>
                {item.official ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 font-semibold text-on-primary">
                    <BadgeCheck className="h-3 w-3" aria-hidden />
                    官方披露
                  </span>
                ) : (
                  <span className="rounded-full border border-outline-variant px-2 py-0.5 text-on-surface-variant">
                    媒体二次解读
                  </span>
                )}
              </div>

              <h4
                className={`mt-2 text-sm leading-snug ${
                  item.official ? "font-semibold text-on-surface" : "font-medium text-on-surface"
                }`}
              >
                {item.title}
              </h4>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-on-surface-variant">
                {item.summary}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <AskChip
                  label="这对我意味着什么？"
                  question={`「${item.title}」（${item.source} · ${item.date}）这条消息，对我在${name}（${tsCode}）上的仓位意味着什么？`}
                />
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-on-surface-variant hover:text-primary"
                >
                  <ExternalLink className="h-3 w-3" aria-hidden />
                  查看原文
                </a>
              </div>
            </article>
          ))}
        </div>

        {shown < news.items.length ? (
          <button
            type="button"
            onClick={() => setShown((v) => v + PAGE_SIZE)}
            className="mt-3 w-full rounded-lg border border-outline-variant py-2 text-xs font-medium text-primary hover:border-primary"
          >
            显示更多消息（剩余 {news.items.length - shown} 条）
          </button>
        ) : null}
      </Section>

      <DisclaimerBlock
        kinds={tabMeta.disclaimers}
        asOf={profile.identity.asOf}
        providers={profile.providers}
      />
    </TabShell>
  );
}
