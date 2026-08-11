import Papa from "papaparse";
import type { PortfolioHolding } from "@/lib/types";

/** 向导内的草稿行：允许 name/weight 为空字符串，便于手工录入时逐格填写 */
export interface DraftRow {
  id: string;
  tsCode: string;
  name: string;
  weight: string;
}

export type ImportMethod = "manual" | "csv" | "sample";

export const IMPORT_METHODS: {
  id: ImportMethod;
  label: string;
  desc: string;
}[] = [
  {
    id: "manual",
    label: "手工录入",
    desc: "逐行填写代码、名称与研究权重，适合 3–10 只标的",
  },
  {
    id: "csv",
    label: "CSV 粘贴",
    desc: "从表格复制「代码,名称,权重」三列粘贴进来，一次导入整个组合",
  },
  {
    id: "sample",
    label: "示例组合",
    desc: "先用一个预置研究组合体验分析流程，之后再改成自己的",
  },
];

export interface SamplePortfolio {
  id: string;
  name: string;
  desc: string;
  rows: { tsCode: string; name: string; weight: number }[];
}

export const SAMPLE_PORTFOLIOS: SamplePortfolio[] = [
  {
    id: "sample-ai",
    name: "AI 算力链研究组合",
    desc: "光模块与国产算力，用于跟踪 800G 升级周期",
    rows: [
      { tsCode: "300502.SZ", name: "新易盛", weight: 40 },
      { tsCode: "300308.SZ", name: "中际旭创", weight: 35 },
      { tsCode: "688256.SH", name: "寒武纪", weight: 25 },
    ],
  },
  {
    id: "sample-defensive",
    name: "低波动研究组合",
    desc: "消费与金融龙头，用于对照高波动组合的回撤特征",
    rows: [
      { tsCode: "600519.SH", name: "贵州茅台", weight: 50 },
      { tsCode: "601318.SH", name: "中国平安", weight: 30 },
      { tsCode: "000001.SZ", name: "平安银行", weight: 20 },
    ],
  },
  {
    id: "sample-broad",
    name: "宽基对照组合",
    desc: "覆盖多行业的均衡权重组合，用作研究基准",
    rows: [
      { tsCode: "300502.SZ", name: "新易盛", weight: 20 },
      { tsCode: "002415.SZ", name: "海康威视", weight: 20 },
      { tsCode: "600030.SH", name: "中信证券", weight: 20 },
      { tsCode: "600519.SH", name: "贵州茅台", weight: 20 },
      { tsCode: "601318.SH", name: "中国平安", weight: 20 },
    ],
  },
];

export const CSV_PLACEHOLDER = `300502.SZ,新易盛,40
300308.SZ,中际旭创,35
688256.SH,寒武纪,25`;

let rowSeq = 0;

export function newRow(init?: Partial<DraftRow>): DraftRow {
  rowSeq += 1;
  return {
    id: `row-${rowSeq}-${Math.random().toString(36).slice(2, 6)}`,
    tsCode: "",
    name: "",
    weight: "",
    ...init,
  };
}

export const TS_CODE_RE = /^\d{6}\.(SH|SZ|BJ)$/i;

// ── 多券商 CSV 列名映射 ──────────────────────────────────────────────────────

interface BrokerFormat {
  name: string;
  codeCol: string[];
  nameCol: string[];
  quantityCol: string[];
  costCol: string[];
}

const BROKER_FORMATS: BrokerFormat[] = [
  {
    name: "东方财富",
    codeCol: ["证券代码"],
    nameCol: ["证券名称"],
    quantityCol: ["持股数量", "股票数量"],
    costCol: ["成本价", "参考成本价"],
  },
  {
    name: "华泰证券",
    codeCol: ["股票代码", "证券代码"],
    nameCol: ["股票名称", "证券名称"],
    quantityCol: ["当前数量", "持股数量"],
    costCol: ["参考成本", "成本价"],
  },
  {
    name: "招商证券",
    codeCol: ["证券代码"],
    nameCol: ["证券名称"],
    quantityCol: ["数量", "持仓数量"],
    costCol: ["成本价格", "成本价"],
  },
  {
    name: "通用",
    codeCol: ["code", "tsCode", "代码", "股票代码", "证券代码"],
    nameCol: ["name", "名称", "股票名称", "证券名称"],
    quantityCol: ["quantity", "数量", "持股数量"],
    costCol: ["cost", "price", "成本", "成本价", "参考成本"],
  },
];

function findCol(headers: string[], candidates: string[]): string | undefined {
  return headers.find((h) => candidates.some((c) => h.trim() === c));
}

function normalizeTsCode(raw: string): string {
  const code = raw.trim().replace(/^['"]/, "").replace(/['"]$/, "");
  // Already in tsCode format
  if (TS_CODE_RE.test(code)) return code.toUpperCase();
  // 6-digit code only — infer exchange suffix
  if (/^\d{6}$/.test(code)) {
    const n = parseInt(code, 10);
    if (n >= 600000) return `${code}.SH`;
    if (n >= 300000 && n < 400000) return `${code}.SZ`;
    if (n >= 688000 && n < 690000) return `${code}.SH`; // STAR Market
    if (n >= 830000) return `${code}.BJ`;
    return `${code}.SZ`;
  }
  return code.toUpperCase();
}

export interface ParsedCsv {
  rows: DraftRow[];
  errors: string[];
  broker?: string;
}

/** Detects broker CSV format from headers, returns mapped DraftRows */
function parseBrokerCsv(text: string): ParsedCsv | null {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (!result.data.length) return null;

  const headers = Object.keys(result.data[0]);

  for (const fmt of BROKER_FORMATS) {
    const codeCol = findCol(headers, fmt.codeCol);
    const nameCol = findCol(headers, fmt.nameCol);
    if (!codeCol || !nameCol) continue;

    const quantityCol = findCol(headers, fmt.quantityCol);
    const costCol = findCol(headers, fmt.costCol);

    const rows: DraftRow[] = [];
    const errors: string[] = [];

    result.data.forEach((row, i) => {
      const rawCode = row[codeCol]?.trim();
      if (!rawCode) return;

      const tsCode = normalizeTsCode(rawCode);
      const name = row[nameCol]?.trim() ?? "";
      const quantity = quantityCol ? Number(row[quantityCol]?.replace(/,/g, "").trim()) : undefined;
      const cost = costCol ? Number(row[costCol]?.replace(/,/g, "").trim()) : undefined;

      if (!TS_CODE_RE.test(tsCode)) {
        errors.push(`第 ${i + 2} 行：代码「${rawCode}」无法识别`);
        return;
      }

      rows.push(
        newRow({
          tsCode,
          name,
          // Broker CSV uses quantity; convert to weight placeholder (user adjusts later)
          weight: quantity ? "" : "",
          ...(quantity !== undefined && !Number.isNaN(quantity) ? { _quantity: String(quantity) } : {}),
          ...(cost !== undefined && !Number.isNaN(cost) ? { _cost: String(cost) } : {}),
        } as Partial<DraftRow>),
      );
    });

    if (rows.length > 0) {
      return { rows, errors, broker: fmt.name };
    }
  }

  return null;
}

/** 解析「代码,名称,权重」三列，支持多券商格式自动识别 */
export function parseCsv(text: string): ParsedCsv {
  // Try broker format detection first
  const brokerResult = parseBrokerCsv(text);
  if (brokerResult) return brokerResult;

  // Fallback: simple three-column format
  const errors: string[] = [];
  const rows: DraftRow[] = [];

  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line, i) => {
      const cells = line
        .split(/[,\t，]/)
        .map((c) => c.trim())
        .filter((c) => c.length > 0);
      if (cells.length < 2) {
        errors.push(`第 ${i + 1} 行：至少需要「代码,名称」两列`);
        return;
      }
      const [rawCode, name, weight] = cells;
      const tsCode = normalizeTsCode(rawCode);
      if (i === 0 && !TS_CODE_RE.test(tsCode)) {
        return; // skip header row
      }
      rows.push(newRow({ tsCode, name, weight: weight ?? "" }));
    });

  if (rows.length === 0 && errors.length === 0) {
    errors.push("没有解析到任何行，请检查粘贴内容。");
  }
  return { rows, errors };
}

/** Parse CSV from File object (券商导出文件直传) */
export async function parseCsvFile(file: File): Promise<ParsedCsv> {
  const text = await file.text();
  return parseCsv(text);
}

export interface RowIssue {
  rowId: string;
  message: string;
}

/** 逐行结构校验（代码格式、名称、权重区间、重复代码），权重合计校验由 validateWeights 承担 */
export function validateRows(rows: DraftRow[]): RowIssue[] {
  const issues: RowIssue[] = [];
  const seen = new Set<string>();

  rows.forEach((r) => {
    const code = r.tsCode.trim().toUpperCase();
    if (!code) {
      issues.push({ rowId: r.id, message: "缺少代码" });
    } else if (!TS_CODE_RE.test(code)) {
      issues.push({ rowId: r.id, message: "代码需为 600519.SH / 300502.SZ 形式" });
    } else if (seen.has(code)) {
      issues.push({ rowId: r.id, message: "代码重复" });
    } else {
      seen.add(code);
    }

    if (!r.name.trim()) issues.push({ rowId: r.id, message: "缺少名称" });

    const w = Number(r.weight);
    if (r.weight.trim() === "" || Number.isNaN(w)) {
      issues.push({ rowId: r.id, message: "权重需为数字" });
    } else if (w <= 0 || w > 100) {
      issues.push({ rowId: r.id, message: "权重需大于 0 且不超过 100" });
    }
  });

  return issues;
}

export function toHoldings(rows: DraftRow[]): PortfolioHolding[] {
  return rows.map((r) => ({
    tsCode: r.tsCode.trim().toUpperCase(),
    name: r.name.trim(),
    weight: Number(r.weight),
    mode: "weight" as const,
  }));
}

export function weightSum(rows: DraftRow[]): number {
  return rows.reduce((acc, r) => {
    const w = Number(r.weight);
    return Number.isNaN(w) ? acc : acc + w;
  }, 0);
}
