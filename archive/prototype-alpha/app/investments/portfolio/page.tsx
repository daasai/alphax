"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { InvestmentsNav } from "@/components/investments/InvestmentsNav";
import { PORTFOLIO } from "@/lib/mockData";

export default function PortfolioPage() {
  return (
    <AppShell>
      <InvestmentsNav />
      <h1 className="text-xl font-semibold tracking-normal">我的组合</h1>
      <p className="mt-1 text-sm text-on-surface-variant">
        手工建立；无可靠成本/收益时不展示。仅服务研究上下文与复核优先级。
      </p>
      <div className="mt-4 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-outline-variant bg-surface-container-low/60 text-[11px] uppercase text-on-surface-variant">
            <tr>
              <th className="px-3 py-2 font-semibold">公司</th>
              <th className="px-3 py-2 font-semibold">主题暴露</th>
              <th className="px-3 py-2 font-semibold">权重</th>
              <th className="px-3 py-2 font-semibold">待复核</th>
              <th className="px-3 py-2 font-semibold">研究</th>
            </tr>
          </thead>
          <tbody>
            {PORTFOLIO.map((p) => (
              <tr key={p.code} className="border-b border-outline-variant/50 last:border-0">
                <td className="px-3 py-2.5">
                  <Link href={`/company/${p.code}`} className="font-semibold text-primary">
                    {p.name}
                  </Link>
                  <div className="text-[11px] text-outline">{p.code}</div>
                </td>
                <td className="px-3 py-2.5 text-xs text-on-surface-variant">
                  <div>{p.theme}</div>
                  <div className="mt-0.5 text-outline">{p.exposureNote}</div>
                </td>
                <td className="px-3 py-2.5">{p.weight}%</td>
                <td className="px-3 py-2.5">{p.pendingReviews || "—"}</td>
                <td className="px-3 py-2.5">
                  {p.linkedWorkspaceIds.map((id) => (
                    <Link key={id} href={`/workspace/${id}`} className="mr-2 text-xs font-semibold text-primary">
                      打开
                    </Link>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-outline">数据截点：2026-08-02 · 创建方式：手工 · 可撤销</p>
    </AppShell>
  );
}
