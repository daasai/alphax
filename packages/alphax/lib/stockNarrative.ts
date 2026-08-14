import { findCompanyInText, getFixtureCompanyProfile } from "./company";
import type { CompanyProfile } from "@alpha/alphabase/company/types";
import type { PortfolioHolding } from "./types";

/**
 * 个股叙述五段 —— 点行情条/持仓行进入的「叙述式」回答结构。
 * 转录依据：docs/research/magnifi-transcript/11-answer-surfaces.md §5
 * 五段：开场 → 表现要点 → 你的组合暴露 → 风险与回报语境 → 消息面与情绪
 */

export interface NarrativeBullet {
  label: string;
  /** 需要加粗强调的数值 */
  emphasis?: string;
  text: string;
}

export interface NarrativeSection {
  id: "opening" | "performance" | "exposure" | "risk" | "sentiment";
  title: string;
  lead?: string;
  bullets: NarrativeBullet[];
}

export interface StockNarrative {
  tsCode: string;
  name: string;
  sections: NarrativeSection[];
  asOf: string;
  providers: string[];
}

function pct(v: number): string {
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

/**
 * 叙述式路径的意图匹配：行情条/持仓行发起的「说说是什么在驱动 X」这类问法，
 * 走本地确定性叙述而不是筛选引擎。命中要求同时满足「驱动/怎么看/表现」类问法与已覆盖标的。
 *
 * 所有发起叙述路径的 UI **必须**走 `stockNarrativeAsk()`，禁止手写近似文案——
 * 否则会出现「看起来像叙述问句、实际进筛选引擎」的漂移（Investments 曾踩过）。
 */
const NARRATIVE_CUES = ["在驱动", "怎么看", "仔细看看", "最近表现", "什么在推动"];

export type StockNarrativeAskFlavor = "today" | "recent";

/** 生成必定命中 `matchStockNarrativeIntent` cue 的提问文案 */
export function stockNarrativeAsk(
  name: string,
  flavor: StockNarrativeAskFlavor = "recent",
): string {
  return flavor === "today"
    ? `说说今天是什么在驱动${name}`
    : `说说最近是什么在驱动${name}`;
}

export function matchStockNarrativeIntent(text: string): string | undefined {
  if (!NARRATIVE_CUES.some((cue) => text.includes(cue))) return undefined;
  return findCompanyInText(text);
}

/**
 * Build narrative from a company profile.
 * Exposure uses **live portfolio holdings only** — never fixture `position` (F11).
 *
 * @param profileOverride Prefer live `/api/company` profile in production.
 *   Fixture registry is only for unit tests when override is omitted.
 */
export function buildStockNarrative(
  tsCode: string,
  portfolioHoldings: Pick<PortfolioHolding, "tsCode" | "name" | "weight">[] = [],
  profileOverride?: CompanyProfile | null,
): StockNarrative | null {
  const profile = profileOverride ?? getFixtureCompanyProfile(tsCode);
  if (!profile) return null;

  const { identity, performance, news } = profile;
  const holding = portfolioHoldings.find((h) => h.tsCode === tsCode);
  const benchmarkLabel = performance.benchmarkLabel ?? "沪深300";
  const oneYear = performance.returns.find((r) => r.period === "1Y");
  const ranked = [...portfolioHoldings].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
  const rank = ranked.findIndex((h) => h.tsCode === tsCode);

  const sections: NarrativeSection[] = [
    {
      id: "opening",
      title: "开场",
      lead: `我们来仔细看看${identity.name}（${identity.tsCode}），以及它对你的研究组合意味着什么。`,
      bullets: [],
    },
    {
      id: "performance",
      title: "表现要点",
      bullets: [
        {
          label: "最新价",
          emphasis: identity.priceUnavailable ? "—" : identity.price.toFixed(2),
          text: identity.priceUnavailable
            ? "暂无可用现价。"
            : `较上一交易日 ${pct(identity.changePct)}（${identity.changeAbs >= 0 ? "+" : ""}${identity.changeAbs.toFixed(2)}）。`,
        },
        {
          label: "近三个月",
          emphasis: pct(performance.priceChangePct),
          text: `相对${performance.benchmarkLabel} ${pct(performance.relativePct)}。`,
        },
        ...(oneYear
          ? [
              {
                label: "近一年",
                emphasis: pct(oneYear.self),
                text: `同期${performance.benchmarkLabel} ${pct(oneYear.benchmark)}，相对 ${pct(oneYear.relative)}。`,
              },
            ]
          : []),
        {
          label: "52 周区间",
          emphasis: `${performance.range52w.low.toFixed(2)} – ${performance.range52w.high.toFixed(2)}`,
          text: `当前价位于区间 ${performance.range52w.positionPct.toFixed(0)}% 处。`,
        },
      ],
    },
    {
      id: "exposure",
      title: "你的组合暴露",
      bullets: holding
        ? [
            {
              label: "组合权重",
              emphasis:
                holding.weight != null && Number.isFinite(holding.weight)
                  ? `${holding.weight}%`
                  : "—",
              text:
                rank >= 0
                  ? `在你 ${portfolioHoldings.length} 只持仓中排第 ${rank + 1} 位（按研究权重）。`
                  : "按你当前研究组合中的权重计算。",
            },
            {
              label: "标的",
              emphasis: holding.name || identity.name,
              text: "持仓数量与成本以你录入的研究组合为准；此处不展示演示用假股数。",
            },
          ]
        : [
            {
              label: "未持有",
              text: "该标的目前未计入你的研究组合权重，因此没有直接暴露。",
            },
          ],
    },
    {
      id: "risk",
      title: "风险与回报语境",
      bullets: [
        {
          label: "贝塔",
          emphasis: performance.risk.beta,
          text: performance.riskNote,
        },
        {
          label: "三个月波动率",
          emphasis: performance.risk.vol3m,
          text: `同期夏普 ${performance.risk.sharpe3m}，历史最大回撤 ${performance.risk.maxDrawdown}。`,
        },
        {
          label: `相对${benchmarkLabel}`,
          emphasis: pct(performance.relativePct),
          text: "这一差额是判断它在组合里是分散还是放大风险的起点。",
        },
      ],
    },
    {
      id: "sentiment",
      title: "消息面与情绪",
      lead: news.sentimentSummary,
      bullets: [
        {
          label: "偏正面",
          emphasis: `${news.counts.upbeat} 条`,
          text: news.items.find((i) => i.sentiment === "upbeat")?.title ?? "本期无偏正面报道。",
        },
        {
          label: "偏谨慎",
          emphasis: `${news.counts.cautious} 条`,
          text: news.items.find((i) => i.sentiment === "cautious")?.title ?? "本期无偏谨慎报道。",
        },
        {
          label: "中性",
          emphasis: `${news.counts.neutral} 条`,
          text: news.items.find((i) => i.sentiment === "neutral")?.title ?? "本期无中性报道。",
        },
      ],
    },
  ];

  return {
    tsCode,
    name: identity.name,
    sections,
    asOf: identity.asOf,
    providers: profile.providers,
  };
}
