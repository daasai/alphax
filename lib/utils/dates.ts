export function yyyymmdd(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export function addDaysYmd(ymd: string, days: number): string {
  const y = Number(ymd.slice(0, 4));
  const m = Number(ymd.slice(4, 6)) - 1;
  const d = Number(ymd.slice(6, 8));
  const dt = new Date(Date.UTC(y, m, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return yyyymmdd(new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
}

export function yearsAgoYmd(years: number, from = new Date()): string {
  const d = new Date(from);
  d.setFullYear(d.getFullYear() - years);
  return yyyymmdd(d);
}

export function formatYmdDisplay(ymd: string): string {
  if (!/^\d{8}$/.test(ymd)) return ymd;
  return `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`;
}
