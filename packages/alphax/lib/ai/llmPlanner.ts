import OpenAI from "openai";
import { z } from "zod";
import type { QueryPlanner } from "@alpha/alphabase/domain/contracts";
import { queryPlanSchema, type QueryPlan } from "@alpha/alphabase/domain/types";
import { createDeterministicPlanner } from "@/lib/ai/deterministicPlanner";
import { resolveSecurityMention } from "@/lib/ai/entityResolver";
import { getMarketData } from "@alpha/alphabase/market";
import { yearsAgoYmd, yyyymmdd } from "@alpha/alphabase/utils/dates";

const SYSTEM_PROMPT = `你是 A 股研究查询结构化规划器，只能通过工具输出结构化计划。

## 规则
- 禁止推荐买卖
- 禁止输出目标价、仓位比例、综合评分
- 只能返回 screen / metric / disclosure / portfolioReplay / clarify 五类意图

## 筛选字段（field）参考 - 仅限可截面过滤的字段
行情类（可筛选）: pe_ttm, pb, ps_ttm, dv_ttm, total_mv, turnover_rate, pct_chg
行业分类(industry op=eq): 通信设备, 半导体, 白酒, 银行, 医药, 电气设备, 化学制药, 电子元件, 汽车整车, 钢铁, 房地产, 互联网, 保险, 证券, 新能源, 光伏设备, 软件服务, IT设备, 元器件

⚠️ 禁止把 roe/grossprofit_margin/netprofit_yoy 等财务指标当做 screen 的 filters 字段
若用户要查财务趋势，输出 metric 类型，不是 screen

## 操作符（op）
eq=等于 gte=大于等于 lte=小于等于 between=区间 in=包含在列表 contains=文本包含

## 示例
- "通信设备里市盈率低于40的股票" → screen filters:[{field:industry,op:eq,value:通信设备},{field:pe_ttm,op:lte,value:40}]
- "贵州茅台ROE趋势" → metric, securityQuery:贵州茅台, metric:roe
- "新易盛最近公告" → disclosure, securityQuery:新易盛
- "我的组合对比市场" → portfolioReplay
- "好公司" → clarify, 问用户想筛什么维度`;

const toolParams = z.object({
  kind: z.enum(["screen", "metric", "disclosure", "portfolioReplay", "clarify"]),
  filters: z
    .array(
      z.object({
        field: z.string(),
        op: z.enum(["eq", "gte", "lte", "between", "in", "contains"]),
        value: z.union([z.string(), z.number(), z.array(z.union([z.string(), z.number()]))]),
      }),
    )
    .optional(),
  securityQuery: z.string().optional(),
  metric: z.string().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  question: z.string().optional(),
  missing: z.array(z.string()).optional(),
});

export function createLlmPlanner(): QueryPlanner {
  const fallback = createDeterministicPlanner();
  const market = getMarketData();
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    console.log("[llmPlanner] no DEEPSEEK_API_KEY, using deterministic planner");
    return fallback;
  }

  const baseURL = process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com/v1";
  const model = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";

  const client = new OpenAI({ apiKey, baseURL });

  return {
    async plan(input: string, context?: import("@alpha/alphabase/domain/types").ResearchContext): Promise<QueryPlan> {
      try {
        const completion = await client.chat.completions.create({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: input },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "emit_query_plan",
                description: "Emit a structured A-share research QueryPlan",
                parameters: {
                  type: "object",
                  required: ["kind"],
                  properties: {
                    kind: {
                      type: "string",
                      enum: ["screen", "metric", "disclosure", "portfolioReplay", "clarify"],
                    },
                    filters: {
                      type: "array",
                      items: {
                        type: "object",
                        required: ["field", "op", "value"],
                        properties: {
                          field: { type: "string" },
                          op: { type: "string", enum: ["eq", "gte", "lte", "between", "in", "contains"] },
                          value: {
                            oneOf: [
                              { type: "string" },
                              { type: "number" },
                              { type: "array", items: { oneOf: [{ type: "string" }, { type: "number" }] } },
                            ],
                          },
                        },
                      },
                    },
                    securityQuery: { type: "string" },
                    metric: {
                      type: "string",
                      enum: ["pe_ttm", "pb", "ps_ttm", "dv_ttm", "total_mv", "turnover_rate", "close", "pct_chg", "roe", "grossprofit_margin", "netprofit_yoy", "or_yoy"],
                    },
                    limit: { type: "integer", minimum: 1, maximum: 100 },
                    question: { type: "string" },
                    missing: { type: "array", items: { type: "string" } },
                  },
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "emit_query_plan" } },
        });

        const call = completion.choices[0]?.message?.tool_calls?.[0];
        if (!call || call.type !== "function") return fallback.plan(input, context);

        const raw = toolParams.parse(JSON.parse(call.function.arguments));

        if (raw.kind === "clarify") {
          return queryPlanSchema.parse({
            kind: "clarify",
            question: raw.question || "请补充你的研究条件，例如：行业、估值范围或具体公司。",
            missing: raw.missing?.length ? raw.missing : ["intent"],
          });
        }

        if (raw.kind === "portfolioReplay") {
          return queryPlanSchema.parse({
            kind: "portfolioReplay",
            portfolioId: context?.portfolioId ?? "default",
            benchmark: "000300.SH",
            period: periodLastNYears(1),
          });
        }

        if (raw.kind === "screen") {
          const filters = (raw.filters ?? []).map((f) => ({
            field: f.field,
            op: f.op,
            value: f.value,
          }));
          return queryPlanSchema.parse({
            kind: "screen",
            universe: "A_SHARE",
            filters,
            sort: { field: "total_mv", direction: "desc" },
            limit: raw.limit ?? 20,
          });
        }

        // metric or disclosure — resolve security
        const q = raw.securityQuery || input;
        const resolved = await resolveSecurityMention(q, market);
        if (!resolved.matches[0] || resolved.ambiguous) {
          return {
            kind: "clarify",
            question: resolved.ambiguous
              ? `匹配到多家公司：${resolved.matches.map((m) => `${m.name}(${m.tsCode})`).join("、")}，请选一个。`
              : "请指定公司代码或名称。",
            missing: ["security"],
          };
        }

        if (raw.kind === "disclosure") {
          return queryPlanSchema.parse({
            kind: "disclosure",
            security: resolved.matches[0],
            categories: ["announcement", "forecast"],
            period: periodLastNYears(2),
          });
        }

        return queryPlanSchema.parse({
          kind: "metric",
          security: resolved.matches[0],
          metric: (raw.metric as never) || "pe_ttm",
          period: periodLastNYears(2),
        });
      } catch (e) {
        console.warn("[llmPlanner] falling back to deterministic:", e instanceof Error ? e.message : e);
        return fallback.plan(input, context);
      }
    },
  };
}

function periodLastNYears(n: number) {
  return { start: yearsAgoYmd(n), end: yyyymmdd() };
}
