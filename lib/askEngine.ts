import { SEARCH_STAGES } from "@/lib/uiConstants";
import type { AskIntent } from "./types";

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


export function titleFromQuery(text: string): string {
  const t = text.trim();
  return t.length > 64 ? `${t.slice(0, 61)}…` : t;
}
