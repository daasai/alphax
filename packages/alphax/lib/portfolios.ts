import type { PortfolioHolding, ResearchPortfolio } from "./types";

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const DEFAULT_RESEARCH_PORTFOLIOS: ResearchPortfolio[] = [
  {
    id: "rp-ai-optics",
    name: "AI 光模块研究组合",
    createdAt: "2026-08-01T00:00:00Z",
    updatedAt: "2026-08-01T00:00:00Z",
    holdings: [
      {
        tsCode: "300502.SZ",
        name: "新易盛",
        weight: 40,
        referenceCost: 168.5,
        mode: "weight",
      },
      {
        tsCode: "300308.SZ",
        name: "中际旭创",
        weight: 35,
        referenceCost: 142.2,
        mode: "weight",
      },
      {
        tsCode: "688256.SH",
        name: "寒武纪",
        weight: 25,
        referenceCost: 620,
        mode: "weight",
      },
    ],
  },
  {
    id: "rp-defensive",
    name: "防御型研究组合",
    createdAt: "2026-08-01T00:00:00Z",
    updatedAt: "2026-08-01T00:00:00Z",
    holdings: [
      {
        tsCode: "600519.SH",
        name: "贵州茅台",
        weight: 50,
        referenceCost: 1680,
        mode: "weight",
      },
      {
        tsCode: "000001.SZ",
        name: "平安银行",
        weight: 30,
        referenceCost: 12.4,
        mode: "weight",
      },
      {
        tsCode: "601318.SH",
        name: "中国平安",
        weight: 20,
        referenceCost: 48.6,
        mode: "weight",
      },
    ],
  },
];

export type WeightValidation = {
  sum: number;
  isNormalized: boolean;
  hasInvalid: boolean;
  message: string;
};

export function validateWeights(holdings: PortfolioHolding[]): WeightValidation {
  const weightHoldings = holdings.filter((h) => h.mode === "weight" && h.weight != null);
  if (weightHoldings.length === 0) {
    return {
      sum: 0,
      isNormalized: true,
      hasInvalid: false,
      message: "未使用研究权重；可按数量或权重建模。",
    };
  }
  const sum = weightHoldings.reduce((acc, h) => acc + (h.weight ?? 0), 0);
  const hasInvalid = weightHoldings.some(
    (h) => (h.weight ?? 0) <= 0 || (h.weight ?? 0) > 100,
  );
  const isNormalized = Math.abs(sum - 100) < 0.01;
  let message = "";
  if (hasInvalid) {
    message = "部分权重无效（需大于 0 且不超过 100%）。";
  } else if (!isNormalized) {
    message = `研究权重合计 ${sum.toFixed(1)}%，未归一化至 100%——分析前请调整。`;
  } else {
    message = "研究权重已归一化。";
  }
  return { sum, isNormalized, hasInvalid, message };
}

export function normalizeWeights(holdings: PortfolioHolding[]): PortfolioHolding[] {
  const weightHoldings = holdings.filter((h) => h.mode === "weight");
  const sum = weightHoldings.reduce((acc, h) => acc + (h.weight ?? 0), 0);
  if (!sum) return holdings;
  return holdings.map((h) =>
    h.mode === "weight" && h.weight != null
      ? { ...h, weight: Number(((h.weight / sum) * 100).toFixed(2)) }
      : h,
  );
}

export function getPortfolioById(
  portfolios: ResearchPortfolio[],
  id: string,
): ResearchPortfolio | undefined {
  return portfolios.find((p) => p.id === id);
}

export function holdingsForReplay(portfolio: ResearchPortfolio) {
  const normalized = normalizeWeights(
    portfolio.holdings.filter((h) => h.mode === "weight" && h.weight != null),
  );
  return normalized.map((h) => ({
    tsCode: h.tsCode,
    name: h.name,
    weight: h.weight ?? 0,
  }));
}
