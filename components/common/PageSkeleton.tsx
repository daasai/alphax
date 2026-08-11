/**
 * 路由级骨架屏。转录实测 Magnifi 首屏需 5–9 秒才稳定，期间是骨架而非空白；
 * 本原型的 mock 数据是即时的，但真实数据源接入后同一位置需要有等待态。
 */

function Bar({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-full bg-surface-container-low ${className}`}
      aria-hidden
    />
  );
}

export function PageSkeleton({
  title = "正在加载",
  cards = 3,
  rows = 6,
}: {
  title?: string;
  cards?: number;
  rows?: number;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="custom-scrollbar h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-10"
    >
      <span className="sr-only">{title}</span>

      <div className="mx-auto max-w-5xl">
        <Bar className="h-3 w-32" />
        <Bar className="mt-3 h-7 w-64" />

        {cards > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {Array.from({ length: cards }, (_, i) => (
              <Bar key={i} className="h-24" />
            ))}
          </div>
        )}

        <div className="mt-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
          <Bar className="h-4 w-40" />
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: rows }, (_, i) => (
              <Bar key={i} className="h-8" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
