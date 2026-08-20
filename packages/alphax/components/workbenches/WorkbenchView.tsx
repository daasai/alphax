import { GenerativeRenderer } from "@/components/genui/GenerativeRenderer";
import type { Workbench } from "@/lib/v3Types";

export function WorkbenchView({ workbench }: { workbench: Workbench }) {
  const objects = workbench.renderedComponents
    .find((component) => component.type === "series_comparison")?.props as { entities?: string[] } | undefined;
  const names = objects?.entities?.join(" 与 ") ?? workbench.context.entities.join(" 与 ");
  const source = workbench.dataState.source === "latest_successful_run" ? "最新成功运行" : "已批准快照";

  return <>
    <section aria-labelledby="workbench-results-title" className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 id="workbench-results-title" className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">已保存的研究结果</h2><p className="mt-2 font-display text-2xl text-on-surface">{names}</p></div><span className="rounded-full bg-primary-fixed px-3 py-1 text-xs text-on-primary-fixed">{source}</span></div>
      <p className="mb-1 text-sm text-on-surface-variant">数据截止：{workbench.dataState.asOf}{workbench.dataState.eventAsOf ? ` · 最近处理事件：${workbench.dataState.eventAsOf}` : ""}</p>
      <p className="mb-4 text-xs text-on-surface-variant">受控数据源：ETF 比较数据集（本地模式，非实时；不构成投资建议）</p>
      <div className="grid gap-3 md:grid-cols-2">{workbench.renderedComponents.map((component) => <GenerativeRenderer key={component.id} node={component} />)}</div>
    </section>
    <div className="mt-6 rounded-xl bg-primary-fixed/40 p-4 text-sm text-on-surface-variant">更新策略：{workbench.updatePolicy.frequency === "weekly" ? "每周" : "事件触发"}；通知阈值：{workbench.notificationPolicy.threshold}。结构版本保持稳定，数据刷新不会改写历史。</div>
  </>;
}
