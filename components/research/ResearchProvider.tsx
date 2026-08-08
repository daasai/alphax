import { RESEARCH_PROVIDERS } from "@/lib/mockData";

export function ResearchProviderList() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {RESEARCH_PROVIDERS.map((p) => (
        <div
          key={p.id}
          className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
        >
          <div className="text-sm font-semibold">{p.name}</div>
          <div
            className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              p.tier === "Premium"
                ? "bg-tertiary-container text-on-tertiary-container"
                : "bg-secondary-container text-on-secondary-container"
            }`}
          >
            {p.tier === "Premium" ? "Premium" : p.tier}
          </div>
        </div>
      ))}
    </div>
  );
}
