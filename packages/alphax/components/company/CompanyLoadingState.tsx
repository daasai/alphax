"use client";

export function CompanyLoadingState({ tsCode, name }: { tsCode: string; name?: string }) {
  const label = name ? `${name}（${tsCode}）` : tsCode;

  return (
    <div className="space-y-4" aria-busy="true" aria-label={`正在加载 ${label} 研究档案`}>
      <div className="animate-pulse rounded-xl border border-outline-variant bg-surface-container-lowest p-6">
        <div className="h-4 w-1/3 rounded bg-surface-container-low" />
        <div className="mt-4 h-6 w-2/3 rounded bg-surface-container-low" />
        <div className="mt-3 h-3 w-full rounded bg-surface-container-low" />
        <div className="mt-2 h-3 w-5/6 rounded bg-surface-container-low" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
          >
            <div className="h-3 w-1/2 rounded bg-surface-container-low" />
            <div className="mt-3 h-4 w-3/4 rounded bg-surface-container-low" />
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-on-surface-variant">正在从 Tushare 拉取行情与披露…</p>
    </div>
  );
}
