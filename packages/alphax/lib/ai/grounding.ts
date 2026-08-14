import type { Fact, ResearchResult } from "@alpha/alphabase/domain/types";

const NUMBER_RE = /(?:(?<![A-Za-z])[-+]?\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+\.\d+|\d+)(?:%|x|倍|元|万|亿)?/g;

function normalizeNumberToken(token: string): string {
  return token.replace(/,/g, "").replace(/%|x|倍|元|万|亿/g, "");
}

export function extractNumbers(text: string): string[] {
  return [...text.matchAll(NUMBER_RE)].map((m) => normalizeNumberToken(m[0]));
}

export function factNumberSet(facts: Fact[]): Set<string> {
  const set = new Set<string>();
  for (const f of facts) {
    if (typeof f.value === "number" && Number.isFinite(f.value)) {
      set.add(String(f.value));
      set.add(f.value.toFixed(2));
      set.add(String(Math.round(f.value)));
    }
    if (typeof f.value === "string") {
      for (const n of extractNumbers(f.value)) set.add(n);
    }
    if (f.asOf) for (const n of extractNumbers(f.asOf)) set.add(n);
  }
  return set;
}

export function verifyClaims(
  claims: Array<{ text: string; factIds: string[] }>,
  facts: Fact[],
): { ok: true; claims: Array<{ text: string; factIds: string[] }> } | { ok: false; reason: string } {
  const factIds = new Set(facts.map((f) => f.id));
  const allowed = factNumberSet(facts);

  for (const claim of claims) {
    if (!claim.factIds.length) {
      return { ok: false, reason: "claim missing factIds" };
    }
    for (const id of claim.factIds) {
      if (!factIds.has(id)) return { ok: false, reason: `unknown factId ${id}` };
    }
    const nums = extractNumbers(claim.text);
    for (const n of nums) {
      // Allow pure years like 2024/2025/2026 in prose if present in facts/asOf; otherwise reject unknowns.
      if (!allowed.has(n)) {
        return { ok: false, reason: `ungrounded number ${n}` };
      }
    }
  }
  return { ok: true, claims };
}

export function composeTemplateClaims(result: Omit<ResearchResult, "claims">): Array<{
  text: string;
  factIds: string[];
}> {
  const claims: Array<{ text: string; factIds: string[] }> = [];
  for (const block of result.blocks) {
    if (block.type === "result_table" && block.factIds.length) {
      const countFact = result.facts.find((f) => f.id === block.factIds[0]);
      claims.push({
        text: `筛选返回 ${countFact?.value ?? block.rows.length} 条结果；数值均来自确定性查询。`,
        factIds: block.factIds.slice(0, 3),
      });
    }
    if (block.type === "trend_chart" && block.points.length && block.factIds.length) {
      const last = block.points[block.points.length - 1];
      claims.push({
        text: `最新点位日期 ${last.date}，值为 ${last.value}。`,
        factIds: block.factIds,
      });
    }
    if (block.type === "portfolio_replay" && block.factIds.length) {
      claims.push({
        text: `当前权重历史回放组合收益 ${block.portfolioReturn}%，基准近似 ${block.benchmarkReturn}%。`,
        factIds: block.factIds,
      });
    }
    if (block.type === "announcement_list") {
      claims.push({
        text: `共找到 ${block.items.length} 条披露相关条目。`,
        factIds: block.factIds.length ? block.factIds : result.facts.slice(0, 1).map((f) => f.id),
      });
    }
  }
  if (!claims.length && result.facts[0]) {
    claims.push({
      text: "已完成确定性查询；请查看结果块与来源。",
      factIds: [result.facts[0].id],
    });
  }
  return claims;
}
