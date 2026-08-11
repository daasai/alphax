/**
 * 分类免责体系 — 对齐 Magnifi 按内容类型分派免责的做法。
 * 转录依据：docs/research/magnifi-transcript/10-company-page.md §14
 *
 * 规则：任何第三方模型评分、分析师聚合、前瞻预期都必须挂对应类别的免责，
 * 不得裸展示。`ATTRIBUTION_MARK` 是 scripts/check-copy.ts 的反向校验锚点。
 */

/** check-copy 反向校验锚点：出现敏感字段的文件必须含此标记 */
export const ATTRIBUTION_MARK = "来源标注";

export type DisclaimerKind =
  | "aiNarrative"
  | "modelScore"
  | "positionEstimate"
  | "companyProfile"
  | "analystAggregate"
  | "forwardLooking"
  | "regulatory";

export interface DisclaimerCopy {
  kind: DisclaimerKind;
  /** 区块内短提示 */
  short: string;
  /** 完整免责正文 */
  full: string;
}

export const DISCLAIMERS: Record<DisclaimerKind, DisclaimerCopy> = {
  aiNarrative: {
    kind: "aiNarrative",
    short: "AI 生成摘要，可能不完整或过时",
    full: "本区块的叙述性摘要可能由人工智能基于结构化数据与第三方来源生成。AI 输出可能不完整、过时或不准确，未经人工逐条核实。它不构成投资建议，也不是本产品的研究结论，做决策前应与一手来源核对。",
  },
  modelScore: {
    kind: "modelScore",
    short: "第三方模型分，非评级",
    full: "评分、信号与主题标签是基于规则或模型对第三方数据的归纳，仅用于教育与提供语境。它们未被验证为研究结论，不是信用评级或任何形式的保证，也不构成买入、卖出或持有任何证券的建议。",
  },
  positionEstimate: {
    kind: "positionEstimate",
    short: "基于手工录入权重的测算",
    full: "持仓规模、组合权重与基金穿透暴露基于手工维护的研究组合与估算的基金持仓。数值可能延迟、不完整、经过四舍五入或未经通知变更。穿透测算仅为示意，可能与基金实际当期持仓不一致。此为信息展示，非要约或个性化建议。",
  },
  companyProfile: {
    kind: "companyProfile",
    short: "第三方公司资料，未独立核实",
    full: "公司描述、管理层与事实性字段由第三方提供，可能不完整或过时，未经独立核实。公司行为、披露文件与业务构成可能未经通知变更。",
  },
  analystAggregate: {
    kind: "analystAggregate",
    short: "第三方聚合，非本产品研究",
    full: "分析师评级、目标价与一致预期为第三方聚合结果，不是本产品的研究结论。目标价与评级可能未经通知变更，可能未覆盖全部跟踪分析师，且不构成买入、卖出或持有任何证券的建议。本产品仅呈现预期的区间与分歧度，不输出自有目标价。",
  },
  forwardLooking: {
    kind: "forwardLooking",
    short: "前瞻预期，存在不确定性",
    full: "前瞻性预期（含每股收益、营业收入、EBITDA 与目标价）基于第三方一致预期或模型，本身存在不确定性，实际结果可能出现重大差异。这些陈述涉及风险与不确定性，本产品不对其准确性或完整性作出保证。",
  },
  regulatory: {
    kind: "regulatory",
    short: "信息与教育用途，非投资建议",
    full: "本页信息仅用于一般信息与投资者教育，不构成税务或法律意见，不应作为投资决策的唯一依据。数据来自被认为可靠的第三方来源，但不保证其准确性或完整性，也不构成对任何证券的完整分析。除明确说明外，本页内容均非个性化建议，也非买入、卖出或持有任何证券或顾问服务的要约。投资涉及风险，可能损失本金。请在投资前考虑自身目标、风险承受能力与投资期限。",
  },
};

export interface DisclosureLink {
  label: string;
  href: string;
}

/** 对应 Magnifi 的 Form CRS / ADV Part 2A / SEC IAPD，本地化为境内披露 */
export const DISCLOSURE_LINKS: DisclosureLink[] = [
  { label: "研究方法论", href: "/research#methodology" },
  { label: "数据来源与口径", href: "/research#sources" },
  { label: "中国证监会信息公开", href: "http://www.csrc.gov.cn" },
  { label: "证券业协会从业公示", href: "https://www.sac.net.cn" },
];

/** 数据来源脚注：`As of <date> · Sources: <provider>` 的本地化形态 */
export function sourceFootnote(asOf: string, providers: string[]): string {
  return `数据截至 ${asOf} · 来源标注：${providers.join(" / ")}`;
}
