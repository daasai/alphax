import {
  GOLD_ETF_ROWS,
  GOLD_SOURCES,
  HOLDINGS,
  PORTFOLIO_DAY_PCT,
  PORTFOLIO_VS_MARKET,
  SEARCH_STAGES,
  SPY_PCT,
} from "./mockData";
import type { AiPayload, AskIntent } from "./types";

export function classifyIntent(text: string): AskIntent {
  const q = text.toLowerCase().trim();

  if (
    q.includes("guide me") ||
    q.includes("引导我") ||
    q === "good stocks" ||
    q.includes("好股票") ||
    q.startsWith("good stocks") ||
    q.includes("clarify") ||
    q.includes("澄清")
  ) {
    return "guide";
  }

  if (
    q.includes("etf") ||
    q.includes("funds") ||
    q.includes("基金") ||
    q.includes("show me") ||
    q.includes("给我看") ||
    q.includes("expense") ||
    q.includes("费率") ||
    q.includes("gold") ||
    q.includes("黄金") ||
    q.includes("stocks under") ||
    q.includes("low-fee") ||
    q.includes("低费率") ||
    (q.includes("find") && (q.includes("stock") || q.includes("fund") || q.includes("idea"))) ||
    (q.includes("找") && (q.includes("股票") || q.includes("基金") || q.includes("想法")))
  ) {
    return "search";
  }

  if (
    q.includes("portfolio") ||
    q.includes("组合") ||
    q.includes("how am i") ||
    q.includes("表现如何") ||
    q.includes("compare") ||
    q.includes("相对市场") ||
    q.includes("vs. market") ||
    q.includes("vs market") ||
    q.includes("rate hike") ||
    q.includes("加息") ||
    q.includes("health") ||
    q.includes("健康") ||
    q.includes("doing") ||
    q.includes("attribution") ||
    q.includes("归因") ||
    q.includes("snapshot") ||
    q.includes("快照")
  ) {
    return "portfolio";
  }

  if (q.includes("guide") || q.includes("引导")) return "guide";
  return "generic";
}

export function getStagesForIntent(intent: AskIntent): string[] | null {
  if (intent === "search") return SEARCH_STAGES;
  if (intent === "portfolio") {
    return ["读取组合上下文", "与基准对比", "生成归因"];
  }
  if (intent === "guide") {
    return ["回顾你的目标", "准备澄清问题"];
  }
  return null;
}

export function buildAiPayload(text: string, intent: AskIntent): AiPayload {
  void text;
  if (intent === "search") {
    return {
      kind: "search",
      text: `以下是披露费率且可核对来源的黄金相关 ETF。较低成本的实物黄金选项包括 GLDM[1]、IAUM[2] 与 SGOL[4]。流动性更高的基准包括 GLD[1] 与 IAU[2]。若你想要矿业暴露而非金条，GDX[3] 与 GDXJ[3] 是最常用的工具。`,
      tickers: ["GLDM", "IAUM", "SGOL", "GLD", "IAU", "GDX"],
      citations: [1, 2, 3, 4],
      disclaimer:
        "以上内容仅供参考，不构成投资建议。过往表现不代表未来结果。费率与管理规模可能变化，投资前请向发行方核实。",
      sources: GOLD_SOURCES,
      rows: GOLD_ETF_ROWS,
      stages: SEARCH_STAGES,
    };
  }

  if (intent === "portfolio") {
    const attribution = [...HOLDINGS]
      .sort((a, b) => Math.abs(b.changePct * b.weight) - Math.abs(a.changePct * a.weight))
      .slice(0, 4)
      .map((h) => ({
        ticker: h.ticker,
        contribution: Number(((h.changePct * h.weight) / 100).toFixed(2)),
      }));
    return {
      kind: "portfolio",
      summary:
        "今天你的组合略跑赢市场。涨幅集中在少数大贡献持仓；集中度与 Beta 仍是主要风险语境。",
      period: "今日",
      portfolioReturn: PORTFOLIO_DAY_PCT,
      benchmarkReturn: SPY_PCT,
      benchmark: "沪深300",
      attribution,
      beta: 1.18,
      sharpe: 0.92,
      riskNote: `相对市场表现：+${PORTFOLIO_VS_MARKET}%（跟踪中）。根据持仓结构推断风险偏好偏成长。`,
      boundary:
        "数据边界：本视图不含交易历史、费用与税费。数值为原型演示用的示意数据。",
    };
  }

  if (intent === "guide") {
    return {
      kind: "guide",
      clarification:
        "你的研究目标还不够具体。你更关注行业筛选、单公司指标、公告披露，还是组合回放？",
      followUps: [
        "通信设备里市盈率低于40的股票",
        "新易盛过去两年市盈率走势",
        "我的组合当前权重历史回放",
        "中际旭创最近公告",
      ],
    };
  }

  return {
    kind: "generic",
    text: `我可以帮你做 A 股筛选、指标趋势、公告披露或组合回放。试试「通信设备里市盈率低于40的股票」，或在搜索页点「引导我」。`,
  };
}

export function titleFromQuery(text: string): string {
  const t = text.trim();
  return t.length > 64 ? `${t.slice(0, 61)}…` : t;
}
