import type { Filter } from "@/lib/domain/types";

// Fields that live in fina_indicator, not the daily snapshot.
// These cannot be filtered at snapshot level and are skipped (pass-through).
const FINANCIAL_ONLY_FIELDS = new Set([
  "roe",
  "grossprofit_margin",
  "netprofit_yoy",
  "or_yoy",
]);

export function matchFilters(
  row: Record<string, string | number | null | undefined>,
  filters: Filter[] = [],
): boolean {
  return filters.every((f) => {
    // Skip financial-only fields that aren't available in the snapshot
    if (FINANCIAL_ONLY_FIELDS.has(f.field)) return true;
    const raw = row[f.field];
    // undefined = field not in schema at all → skip (best-effort)
    if (raw === undefined) return true;
    // null = field exists but value missing for this security → exclude
    if (raw === null) return false;
    if (f.op === "eq") return raw === f.value;
    if (f.op === "contains") return String(raw).includes(String(f.value));
    if (f.op === "in") return Array.isArray(f.value) && f.value.map(String).includes(String(raw));
    if (f.op === "gte") return Number(raw) >= Number(f.value);
    if (f.op === "lte") return Number(raw) <= Number(f.value);
    if (f.op === "between" && Array.isArray(f.value) && f.value.length === 2) {
      const n = Number(raw);
      return n >= Number(f.value[0]) && n <= Number(f.value[1]);
    }
    return false;
  });
}
