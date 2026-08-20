/** Independent-permission APIs (Tushare doc_id=290 table 2). */
const INDEPENDENT_APIS = new Set([
  "anns_d",
  "stk_auction",
  "news",
  "major_news",
  "cctv_news",
]);

export function isIndependentApi(apiName: string): boolean {
  return INDEPENDENT_APIS.has(apiName);
}

export function listIndependentApis(): string[] {
  return [...INDEPENDENT_APIS].sort();
}

export function routeKind(apiName: string): "points" | "independent" {
  return isIndependentApi(apiName) ? "independent" : "points";
}
