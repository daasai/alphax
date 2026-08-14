import type { QueryPlanner } from "@alpha/alphabase/domain/contracts";
import type { Filter, MetricId, QueryPlan } from "@alpha/alphabase/domain/types";
import { resolveSecurityMention } from "@/lib/ai/entityResolver";
import { buildGuideClarify, isGuideIntent, isTradeIntent } from "@/lib/guide";
import { getMarketData } from "@alpha/alphabase/market";
import { yearsAgoYmd, yyyymmdd } from "@alpha/alphabase/utils/dates";

const METRIC_ALIASES: Array<{ keys: string[]; metric: MetricId }> = [
  { keys: ["毛利率", "gross"], metric: "grossprofit_margin" },
  { keys: ["roe", "净资产收益率"], metric: "roe" },
  { keys: ["营收增速", "收入增长", "or_yoy"], metric: "or_yoy" },
  { keys: ["净利增速", "利润增长", "netprofit"], metric: "netprofit_yoy" },
  { keys: ["市盈率", "pe"], metric: "pe_ttm" },
  { keys: ["市净率", "pb"], metric: "pb" },
  { keys: ["股息率", "分红"], metric: "dv_ttm" },
  { keys: ["换手率"], metric: "turnover_rate" },
  { keys: ["收盘价", "股价"], metric: "close" },
];

function extractNumber(text: string): number | null {
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

export function createDeterministicPlanner(): QueryPlanner {
  const market = getMarketData();

  return {
    async plan(input: string, context?: import("@alpha/alphabase/domain/types").ResearchContext): Promise<QueryPlan> {
      const text = input.trim();
      const lower = text.toLowerCase();

      if (!text) {
        return {
          kind: "clarify",
          question: "请输入公司、指标或筛选条件，例如「通信设备里 PE_TTM 低于 40 的股票」。",
          missing: ["intent"],
          followUps: buildGuideClarify("").followUps,
        };
      }

      if (isTradeIntent(text) || isGuideIntent(text) || text.includes("好股票")) {
        const guide = buildGuideClarify(text);
        return {
          kind: "clarify",
          question: guide.question,
          missing: guide.missing,
          followUps: guide.followUps,
        };
      }

      const blockedSell = "卖出" + "推荐";
      const blockedTarget = "目标" + "价";
      if (text.includes(blockedTarget) || text.includes("推荐买入") || text.includes(blockedSell)) {
        const guide = buildGuideClarify(text);
        return {
          kind: "clarify",
          question:
            "价位预测与买卖建议不在本研究助手能力范围内（禁止提供投资建议）。我可以帮你查看估值指标趋势、公告披露或 downside 假设。",
          missing: ["research_task"],
          followUps: guide.followUps,
        };
      }

      if (
        lower.includes("组合") ||
        text.includes("我的持仓") ||
        text.includes("持仓") ||
        text.includes("贡献") ||
        text.includes("相对市场") ||
        text.includes("回放")
      ) {
        return {
          kind: "portfolioReplay",
          portfolioId: context?.portfolioId ?? "default",
          benchmark: "000300.SH",
          period: { start: yearsAgoYmd(1), end: yyyymmdd() },
        };
      }

      if (text.includes("公告") || text.includes("业绩预告") || text.includes("预告")) {
        const resolved = await resolveSecurityMention(text, market);
        if (resolved.ambiguous) {
          return {
            kind: "clarify",
            question: `你指的是哪一家：${resolved.matches.map((m) => `${m.name}(${m.tsCode})`).join("、")}？`,
            missing: ["security"],
          };
        }
        if (!resolved.matches[0]) {
          return {
            kind: "clarify",
            question: "请先指定公司代码或名称，再查询公告/业绩预告。",
            missing: ["security"],
          };
        }
        return {
          kind: "disclosure",
          security: resolved.matches[0],
          categories: text.includes("预告") ? ["forecast", "announcement"] : ["announcement", "forecast"],
          period: { start: yearsAgoYmd(2), end: yyyymmdd() },
        };
      }

      const metricHit = METRIC_ALIASES.find((m) => m.keys.some((k) => lower.includes(k) || text.includes(k)));
      const resolved = await resolveSecurityMention(text, market);

      if (metricHit && (resolved.matches[0] || text.includes("过去") || text.includes("趋势"))) {
        if (resolved.ambiguous) {
          return {
            kind: "clarify",
            question: `指标清晰，但公司不唯一。请选择：${resolved.matches
              .map((m) => `${m.name}(${m.tsCode})`)
              .join("、")}`,
            missing: ["security"],
          };
        }
        if (!resolved.matches[0]) {
          return {
            kind: "clarify",
            question: `要查看「${metricHit.metric}」的哪家公司？`,
            missing: ["security"],
          };
        }
        return {
          kind: "metric",
          security: resolved.matches[0],
          metric: metricHit.metric,
          period: { start: yearsAgoYmd(2), end: yyyymmdd() },
        };
      }

      // Screening intents
      const filters: Filter[] = [];
      if (text.includes("通信设备")) filters.push({ field: "industry", op: "eq", value: "通信设备" });
      if (text.includes("半导体")) filters.push({ field: "industry", op: "eq", value: "半导体" });
      if (text.includes("白酒")) filters.push({ field: "industry", op: "eq", value: "白酒" });
      if (text.includes("银行")) filters.push({ field: "industry", op: "eq", value: "银行" });

      const peNum = text.includes("市盈率") || lower.includes("pe") ? extractNumber(text) : null;
      if (peNum != null && (text.includes("低于") || text.includes("<") || text.includes("小于"))) {
        filters.push({ field: "pe_ttm", op: "lte", value: peNum });
      }
      if (peNum != null && (text.includes("高于") || text.includes(">") || text.includes("大于"))) {
        filters.push({ field: "pe_ttm", op: "gte", value: peNum });
      }

      const pbNum = text.includes("市净率") || lower.includes("pb") ? extractNumber(text) : null;
      if (pbNum != null && (text.includes("低于") || text.includes("<") || text.includes("小于"))) {
        filters.push({ field: "pb", op: "lte", value: pbNum });
      }

      if (
        filters.length > 0 ||
        text.includes("筛选") ||
        text.includes("哪些") ||
        text.includes("找出") ||
        text.includes("找")
      ) {
        return {
          kind: "screen",
          universe: "A_SHARE",
          filters,
          sort: { field: "total_mv", direction: "desc" },
          limit: 20,
        };
      }

      if (resolved.matches[0] && !resolved.ambiguous) {
        return {
          kind: "metric",
          security: resolved.matches[0],
          metric: metricHit?.metric ?? "pe_ttm",
          period: { start: yearsAgoYmd(2), end: yyyymmdd() },
        };
      }

      if (resolved.ambiguous) {
        return {
          kind: "clarify",
          question: `匹配到多家公司：${resolved.matches.map((m) => `${m.name}(${m.tsCode})`).join("、")}。请指定一个。`,
          missing: ["security"],
        };
      }

      const guide = buildGuideClarify(text);
      return {
        kind: "clarify",
        question: guide.question,
        missing: guide.missing,
        followUps: guide.followUps,
      };
    },
  };
}
