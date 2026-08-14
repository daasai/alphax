"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { InvestmentsNav } from "@/components/investments/InvestmentsNav";
import { Badge } from "@/components/ui/Badges";
import { METHODS, RULES } from "@/lib/mockData";

export default function MethodsPage() {
  return (
    <AppShell>
      <InvestmentsNav />
      <h1 className="text-xl font-semibold tracking-normal">我的方法</h1>
      <p className="mt-1 text-sm text-on-surface-variant">
        研究方法与关注条件。条件只触发研究复核，不生成交易指令。
      </p>

      <section className="mt-5 space-y-3">
        <h2 className="text-xs font-bold uppercase text-on-surface-variant">研究方法</h2>
        {METHODS.map((m) => (
          <div key={m.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{m.name}</span>
              <Badge tone="primary">{m.version}</Badge>
            </div>
            <p className="mt-2 rounded-lg bg-surface-container-low px-3 py-2 text-sm italic">「{m.rawText}」</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
              <div>
                <div className="font-bold text-on-surface-variant">原则</div>
                <ul className="mt-1 list-disc pl-4">
                  {m.principles.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-bold text-on-surface-variant">关注因素</div>
                <ul className="mt-1 list-disc pl-4">
                  {m.factors.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-bold text-on-surface-variant">否决/复核条件</div>
                <ul className="mt-1 list-disc pl-4">
                  {m.vetoConditions.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-2 text-[11px] text-outline">
              关联工作区：{" "}
              {m.linkedWorkspaceIds.map((id) => (
                <Link key={id} href={`/workspace/${id}`} className="mr-2 text-primary">
                  {id}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-xs font-bold uppercase text-on-surface-variant">关注条件（规则）</h2>
        <p className="mt-1 text-xs text-on-surface-variant">有效动作：创建复核 / 更新因果链 / 加入待核验 · 禁止交易动作</p>
        <div className="mt-3 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-variant bg-surface-container-low/60 text-[11px] uppercase text-on-surface-variant">
              <tr>
                <th className="px-3 py-2">条件</th>
                <th className="px-3 py-2">方法</th>
                <th className="px-3 py-2">状态</th>
                <th className="px-3 py-2">最近活动</th>
              </tr>
            </thead>
            <tbody>
              {RULES.map((r) => (
                <tr key={r.id} className="border-b border-outline-variant/50 last:border-0">
                  <td className="px-3 py-2.5">{r.text}</td>
                  <td className="px-3 py-2.5 text-xs text-on-surface-variant">{r.methodName}</td>
                  <td className="px-3 py-2.5">
                    <Badge tone={r.status === "运行中" ? "ok" : r.status === "草案" ? "warn" : "neutral"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {r.lastHit}
                    {r.workspaceId && (
                      <Link href={`/workspace/${r.workspaceId}`} className="ml-2 text-primary">
                        工作区
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
