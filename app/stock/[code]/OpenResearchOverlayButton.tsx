"use client";

import { LayoutPanelLeft } from "lucide-react";
import { hasCompanyProfile } from "@/lib/company";
import { useAppStore } from "@/lib/store";

/**
 * 本路由展示的是可核查的确定性数据；结构化研究视图是 overlay 形态（不改 URL）。
 * 这里提供两者之间的互通入口。
 */
export function OpenResearchOverlayButton({ tsCode }: { tsCode: string }) {
  const openCompany = useAppStore((s) => s.openCompany);
  if (!hasCompanyProfile(tsCode)) return null;

  return (
    <button
      type="button"
      onClick={() => openCompany(tsCode)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs font-medium text-on-surface transition-colors hover:border-primary/40 hover:bg-surface-container"
    >
      <LayoutPanelLeft className="h-3.5 w-3.5" aria-hidden />
      打开结构化研究视图
    </button>
  );
}
