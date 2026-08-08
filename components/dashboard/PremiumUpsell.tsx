import { PORTFOLIO_SCORE } from "@/lib/mockData";

export function PremiumUpsell() {
  return (
    <div className="rounded-xl border border-outline-variant bg-gradient-to-br from-primary-container to-tertiary-container p-4 text-on-primary">
      <div className="text-[11px] font-bold uppercase tracking-wide text-on-primary-container">
        为你的组合升级 Premium
      </div>
      <p className="mt-2 text-sm font-medium leading-snug">
        怎样把组合研究覆盖度从 {PORTFOLIO_SCORE} 提升到 75？
      </p>
      <button
        type="button"
        className="mt-3 rounded-lg bg-on-tertiary-container px-3 py-2 text-xs font-semibold text-tertiary"
      >
        升级到 Premium
      </button>
    </div>
  );
}
