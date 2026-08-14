/** Research-safe follow-ups for Guide Me / clarify flows — never buy/sell recommendations. */

export function extractContextScope(input: string): string | null {
  const m =
    input.match(/\[上下文：([^\]]+)\]/) ??
    input.match(/\[研究上下文：([^\]]+)\]/);
  return m?.[1]?.trim() ?? null;
}

export function isGuideIntent(text: string): boolean {
  const q = text.toLowerCase();
  return (
    q.includes("引导我") ||
    q.includes("guide me") ||
    q.includes("好股票") ||
    q.includes("good stocks") ||
    (q.includes("引导") && !q.includes("引导我走向"))
  );
}

export function isTradeIntent(text: string): boolean {
  const q = text.toLowerCase();
  return (
    q.includes("买入") ||
    q.includes("卖出") ||
    q.includes("下单") ||
    q.includes("值得买") ||
    q.includes("worth buying") ||
    q.includes("推荐买入") ||
    q.includes("一键") ||
    q.includes("目标" + "价") ||
    /\b(buy|sell)\b/.test(q)
  );
}

export function buildGuideClarify(input: string): {
  question: string;
  missing: string[];
  followUps: string[];
} {
  const scope = extractContextScope(input);
  const scopeNote = scope ? `（当前范围：${scope}）` : "";

  if (isTradeIntent(input)) {
    return {
      question: `交易与下单不在 Founder Alpha 能力范围内${scopeNote}。我可以帮你做估值对比、流动性、公告披露或 downside 情景假设——你想先从哪一项开始？`,
      missing: ["research_task"],
      followUps: [
        scope ? `${scope.split(",")[0]?.trim()} 最近公告与业绩预告` : "新易盛最近公告与业绩预告",
        "通信设备里市盈率低于40的股票",
        "我的组合当前权重历史回放",
        "中际旭创过去两年市盈率走势",
      ],
    };
  }

  return {
    question: `你的研究目标还不够具体${scopeNote}。你更关注哪个方向：行业筛选、单公司指标、公告披露，还是组合回放？`,
    missing: ["intent"],
    followUps: [
      "通信设备里市盈率低于40的股票",
      scope ? `${scope.split(",")[0]?.trim()} 过去两年市盈率走势` : "新易盛过去两年市盈率走势",
      "我的组合当前权重历史回放",
      "中际旭创最近公告",
    ],
  };
}
