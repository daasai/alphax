import { REAL_PROVIDERS } from "@/lib/research/providers";

/**
 * 研究提供方 pill —— 展示真实接入的数据源声明。
 */
export function ResearchProviderList() {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {REAL_PROVIDERS.map((p) => (
        <div
          key={p.id}
          className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">{p.name}</span>
          </div>
          <p className="mt-1 text-[11px] text-on-surface-variant">{p.desc}</p>
          <span className="mt-1.5 inline-flex rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
            种子用户已含
          </span>
        </div>
      ))}
    </div>
  );
}
