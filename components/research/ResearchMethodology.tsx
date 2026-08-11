import { RESEARCH_SIMULATION_LABEL } from "@/lib/uiConstants";
import { DisclaimerNote } from "@/components/common/Disclaimer";

const METHODOLOGY = [
  {
    title: "先取官方披露，再取第三方",
    body: "公告、定期报告与业绩预告以交易所与巨潮资讯的原文为准；第三方数据仅在官方口径缺失时作为补充，并标注来源与获取时间。",
  },
  {
    title: "指标口径固定且可核查",
    body: "市盈率为 TTM 口径，市净率取最近一期归母净资产，行业分类采用申万一级。同一问题在不同页面使用同一套口径，避免自相矛盾的结论。",
  },
  {
    title: "研究组合是手工口径",
    body: `${RESEARCH_SIMULATION_LABEL}。权重需归一化到 100% 后才参与暴露与情景测算，未归一化时页面会拦截并提示。`,
  },
  {
    title: "只输出研究材料，不输出交易指令",
    body: "涉及交易意图的提问会被改写为估值对比、流动性、公告核对或回撤情景等中性研究任务；第三方机构的结论只做转载与差异对照，不作为本产品的结论。",
  },
];

const SOURCES = [
  { name: "巨潮资讯 / 交易所公告", scope: "公告、定期报告、业绩预告原文", cadence: "披露即更新" },
  { name: "Wind 资讯", scope: "行情快照、估值指标、行业分类", cadence: "收盘后日更" },
  { name: "中信证券研究", scope: "授权研究正文（免费档已含）", cadence: "机构发布节奏" },
  { name: "国泰君安研究 / 招商证券研究", scope: "授权研究正文（Premium 解锁）", cadence: "机构发布节奏" },
];

/** `/research#methodology` 与 `/research#sources` —— DISCLOSURE_LINKS 指向的实际内容区块 */
export function ResearchMethodology() {
  return (
    <>
      <section id="methodology" className="scroll-mt-6">
        <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
          研究方法论
        </h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {METHODOLOGY.map((m) => (
            <div
              key={m.title}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
            >
              <div className="text-sm font-semibold">{m.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{m.body}</p>
            </div>
          ))}
        </div>
        <DisclaimerNote kind="aiNarrative" />
      </section>

      <section id="sources" className="mt-8 scroll-mt-6">
        <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
          数据来源与口径
        </h2>
        <div className="mt-2 overflow-hidden rounded-xl border border-outline-variant">
          <div className="grid grid-cols-[1.2fr_1.6fr_0.8fr] gap-2 border-b border-outline-variant/60 bg-surface-container-low px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
            <span>来源</span>
            <span>覆盖范围</span>
            <span>更新频率</span>
          </div>
          {SOURCES.map((s) => (
            <div
              key={s.name}
              className="grid grid-cols-[1.2fr_1.6fr_0.8fr] gap-2 border-b border-outline-variant/60 bg-surface-container-lowest px-4 py-2.5 text-xs last:border-b-0"
            >
              <span className="font-medium">{s.name}</span>
              <span className="text-on-surface-variant">{s.scope}</span>
              <span className="text-on-surface-variant">{s.cadence}</span>
            </div>
          ))}
        </div>
        <DisclaimerNote kind="companyProfile" />
      </section>
    </>
  );
}
