"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { GenerativeAnswer, StreamEvent } from "@/lib/genui/contracts";
import { GenerativeRenderer } from "@/components/genui/GenerativeRenderer";

const DEFAULT_CONTEXT = { entities: ["510300.SH", "510880.SH"] as [string, string], period: "3Y" as const, benchmark: "000300.SH" };

const STARTER_SKILLS = [
  { id: "compare", title: "比较两个标的", description: "收益、风险、暴露与证据", prompt: "比较沪深300ETF和红利ETF过去三年的收益、风险与行业暴露", available: true },
  { id: "company", title: "研究一家公司", description: "业务、财务、估值与关键变化", prompt: "研究一家公司的业务、财务、估值与关键变化", available: false },
  { id: "portfolio", title: "检查组合风险", description: "集中度、暴露、回撤与相关性", prompt: "检查我的投资组合有哪些值得关注的风险", available: false },
  { id: "changes", title: "总结重要变化", description: "聚合公告、数据与关注事项", prompt: "总结我关注对象最近发生的重要变化", available: false },
  { id: "theme", title: "追踪投资主题", description: "公司、产业链、事件与证据", prompt: "帮我持续追踪一个投资主题及其关键证据", available: false },
  { id: "method", title: "运行我的方法", description: "复用已保存的分析步骤", prompt: "使用我保存的分析方法复核一个投资对象", available: false },
] as const;

export function AgentHome() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<GenerativeAnswer | null>(null);
  const [status, setStatus] = useState("等待你的问题");
  const [selected, setSelected] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [showSkills, setShowSkills] = useState(true);
  const [proposal, setProposal] = useState<{ id: string; name: string; purpose: string; frequency: "weekly" | "event"; threshold: "material" | "action_required" } | null>(null);
  const [workbenchName, setWorkbenchName] = useState("ETF 配置实验室");
  const [purpose, setPurpose] = useState("持续比较两只 ETF 的收益、风险与暴露");
  const proposalDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (proposal) proposalDialogRef.current?.focus();
  }, [proposal]);

  function chooseSkill(skill: (typeof STARTER_SKILLS)[number]) {
    setSelectedSkill(skill.id);
    setQuery(skill.prompt);
    setStatus(skill.available ? "已选择“比较两个标的”Skill，可继续修改问题。" : `“${skill.title}”已加入路线图，当前切片尚未接入执行能力。`);
  }

  async function ask() {
    const isEtfComparison = selectedSkill === "compare" || ((/沪深300|510300/i).test(query) && (/红利ETF|510880/i).test(query));
    if (!query.trim()) {
      setStatus("请先输入问题，或从 Skills 中选择一个常用任务。");
      return;
    }
    if (!isEtfComparison) {
      setAnswer(null);
      setStatus("通用入口已经可用；当前 P0 只接入“比较两个标的”Skill，其他问题不会被错误路由为 ETF 比较。");
      return;
    }
    setAnswer(null); setSelected([]); setProposal(null); setStatus("Alpha 正在增量生成答案…");
    const response = await fetch("/api/agent/answers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query, context: DEFAULT_CONTEXT }) });
    if (!response.ok || !response.body) { setStatus("这次请求未能安全完成，请检查参数。"); return; }
    const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = "";
    for (;;) {
      const chunk = await reader.read(); if (chunk.done) break;
      buffer += decoder.decode(chunk.value, { stream: true });
      const lines = buffer.split("\n"); buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line) as StreamEvent;
        if (event.type === "answer.text.delta") setStatus(event.delta);
        if (event.type === "answer.completed") setAnswer(event.answer);
      }
    }
    setStatus("比较完成；正式数值与证据来自 AlphaBase。");
  }

  async function createProposal() {
    if (!answer || selected.length < 3) return;
    const response = await fetch("/api/workbench-proposals", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sourceArtifactId: answer.artifactId, componentIds: selected, name: workbenchName, purpose, updatePolicy: { frequency: "weekly" }, notificationPolicy: { threshold: "material" }, idempotencyKey: `${answer.artifactId}:${workbenchName}` }) });
    const value = await response.json();
    if (!response.ok) { setStatus("工作台提案未能创建：" + (value.code ?? "未知错误")); return; }
    setProposal({ id: value.id, name: value.name, purpose: value.purpose, frequency: value.updatePolicy?.frequency ?? "weekly", threshold: value.notificationPolicy?.threshold ?? "material" });
    setStatus("提案已生成，请检查长期更新与通知契约后确认。");
  }

  async function confirmWorkbench() {
    if (!proposal) return;
    const response = await fetch("/api/workbenches", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ proposalId: proposal.id, confirmationToken: `confirm:${proposal.id}` }) });
    const value = await response.json();
    if (!response.ok) { setStatus("工作台确认失败：" + (value.code ?? "未知错误")); return; }
    router.push(`/workbenches/${value.id}`);
  }

  return <div className="flex h-full flex-col overflow-y-auto bg-surface px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto flex w-full max-w-4xl flex-1 flex-col"><div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{status}</div><header className="mb-8"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Alpha Agent</p><h1 className="mt-3 font-display text-3xl text-on-surface">我能帮你研究什么？</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-on-surface-variant">自由提问，或从常用 Skills 开始。Alpha 会组合检索、金融计算、受控界面和证据；只有你确认后，结果才会成为长期工作台。</p></header>{showSkills && !answer ? <section aria-labelledby="starter-skills-title" className="mb-5"><div className="mb-3 flex items-end justify-between"><div><h2 id="starter-skills-title" className="text-sm font-semibold text-on-surface">常用 Skills</h2><p className="mt-1 text-xs text-on-surface-variant">按任务开始，不必先理解产品菜单</p></div><span className="text-xs text-on-surface-variant">1 项已接入 · 5 项路线图</span></div><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{STARTER_SKILLS.map((skill) => <button key={skill.id} type="button" onClick={() => chooseSkill(skill)} aria-pressed={selectedSkill === skill.id} className={`rounded-xl border p-4 text-left transition ${selectedSkill === skill.id ? "border-primary bg-primary-fixed/40 ring-1 ring-primary" : "border-outline-variant/60 bg-surface-container-lowest hover:border-primary/50"}`}><span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-on-surface">{skill.title}</span><span className={`rounded-full px-2 py-0.5 text-[10px] ${skill.available ? "bg-primary-fixed text-on-primary-fixed" : "bg-surface-container text-on-surface-variant"}`}>{skill.available ? "可用" : "待接入"}</span></span><span className="mt-2 block text-xs leading-5 text-on-surface-variant">{skill.description}</span></button>)}</div></section> : null}<section aria-label="Alpha 通用输入" className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-3 shadow-sm"><textarea aria-label="向 Alpha 提问" placeholder="输入你想理解、比较、跟踪或复核的问题…" value={query} onChange={(event) => { setQuery(event.target.value); if (selectedSkill) setSelectedSkill(null); }} className="min-h-24 w-full resize-y rounded-xl bg-surface-container-low p-3 text-sm leading-6 text-on-surface outline-none ring-primary placeholder:text-on-surface-variant/70 focus:ring-2" /><div className="mt-3 flex flex-wrap items-center gap-2"><button type="button" aria-expanded={showSkills} onClick={() => setShowSkills((value) => !value)} className="rounded-xl border border-outline-variant px-3 py-2 text-sm text-on-surface-variant">Skills</button><button type="button" onClick={() => chooseSkill(STARTER_SKILLS[0])} className="rounded-xl border border-outline-variant px-3 py-2 text-sm text-on-surface-variant">{selectedSkill === "compare" ? "对象：沪深300ETF + 红利ETF" : "选择投资对象"}</button><span className="ml-auto text-xs text-on-surface-variant">无交易动作</span><button type="button" aria-label="发送问题" onClick={() => void ask()} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary">发送</button></div></section><p className="mt-3 min-h-5 text-xs text-on-surface-variant">{status}</p>{answer ? <div className="mt-2 space-y-3"><div className="rounded-2xl border border-primary/20 bg-primary-fixed/40 p-4 text-sm leading-6 text-on-surface">{answer.text.join(" ")}</div>{answer.components.map((node) => <div key={node.id} className={selected.includes(node.id) ? "rounded-2xl ring-2 ring-primary" : ""}><GenerativeRenderer node={node} isSelected={selected.includes(node.id)} onSelect={(id) => setSelected((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])} /></div>)}<div className="rounded-xl border border-dashed border-outline-variant p-3 text-xs text-on-surface-variant"><div className="grid gap-2 sm:grid-cols-2"><label>工作台名称<input aria-label="工作台名称（提案）" value={workbenchName} onChange={(event) => setWorkbenchName(event.target.value)} className="mt-1 w-full rounded-lg border border-outline-variant p-2 text-sm" /></label><label>工作台目的<input aria-label="工作台目的（提案）" value={purpose} onChange={(event) => setPurpose(event.target.value)} className="mt-1 w-full rounded-lg border border-outline-variant p-2 text-sm" /></label></div><div className="mt-3 flex items-center justify-between"><span>已选择 {selected.length} 个可持久化组件（至少选择三个）</span><button type="button" disabled={selected.length < 3} onClick={() => void createProposal()} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary disabled:cursor-not-allowed disabled:opacity-40">创建工作台提案</button></div></div></div> : null}{proposal ? <div ref={proposalDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="proposal-title" aria-describedby="proposal-description" className="mt-5 rounded-2xl border-2 border-primary/30 bg-surface-container-lowest p-5 shadow-lg outline-none focus:ring-2 focus:ring-primary"><h2 id="proposal-title" className="font-display text-xl text-on-surface">确认长期工作台契约</h2><p id="proposal-description" className="mt-2 text-sm text-on-surface-variant">这一步只展示提案，不会在确认前创建更新义务。</p><div className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><div className="rounded-lg bg-surface-container-low p-3">组件：{selected.length} 个 · 引用：live</div><div className="rounded-lg bg-surface-container-low p-3">更新：每周 · 通知：重要变化</div></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setProposal(null)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">取消</button><button type="button" onClick={() => void confirmWorkbench()} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary">明确确认并创建</button></div></div> : null}</div></div>;
}
