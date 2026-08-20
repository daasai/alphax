import { isIndependentApi, routeKind } from "./catalog";
import type { TushareGateway } from "./gateway";
import { TushareError } from "./errors";
import type { LiveProbeReport, ProbeApiResult, TushareGatewayConfig } from "./types";
import { hostFromUrl } from "./transports/rateLimit";

const POINTS_PROBE_APIS: Array<{ api: string; params: Record<string, string>; requireRows?: boolean }> = [
  { api: "stock_basic", params: { list_status: "L" }, requireRows: true },
  { api: "trade_cal", params: { exchange: "SSE", start_date: "20260101", end_date: "20260131" }, requireRows: true },
  { api: "daily", params: { trade_date: "PLACEHOLDER" }, requireRows: true },
  { api: "daily_basic", params: { trade_date: "PLACEHOLDER" }, requireRows: true },
  { api: "adj_factor", params: { trade_date: "PLACEHOLDER" }, requireRows: true },
  { api: "fina_indicator", params: { ts_code: "600519.SH", start_date: "20240101", end_date: "20251231" } },
  { api: "forecast", params: { ts_code: "600519.SH", start_date: "20250101", end_date: "20251231" } },
  { api: "index_daily", params: { ts_code: "000300.SH", start_date: "20260801", end_date: "PLACEHOLDER" }, requireRows: true },
];

const INDEPENDENT_PROBE_APIS: Array<{ api: string; params: Record<string, string>; requireRows?: boolean; warningOnly?: boolean }> = [
  { api: "anns_d", params: { ts_code: "600519.SH", start_date: "20250101", end_date: "20251231" }, requireRows: true },
  { api: "stk_auction", params: { ts_code: "000001.SZ", trade_date: "PLACEHOLDER" }, requireRows: false },
  { api: "news", params: { src: "sina", start_date: "20250801", end_date: "20250819" }, warningOnly: true },
];

const OFFICIAL_HOST = "api.tushare.pro";

function expectedHost(config: TushareGatewayConfig, api: string): string | null {
  if (isIndependentApi(api)) {
    if (config.forcePromax && config.promax) {
      return hostFromUrl(config.promax.baseUrl);
    }
    if (config.independent?.httpUrl) {
      return hostFromUrl(config.independent.httpUrl);
    }
    return null;
  }
  return hostFromUrl(config.official.endpoint ?? OFFICIAL_HOST);
}

async function probeOne(gateway: TushareGateway, config: TushareGatewayConfig, item: { api: string; params: Record<string, string>; requireRows?: boolean; warningOnly?: boolean }): Promise<ProbeApiResult> {
  const kind = routeKind(item.api);
  if (kind === "independent" && !config.independent && !config.forcePromax) {
    return {
      api: item.api,
      ok: false,
      route: "skipped",
      error: "独立凭证未配置",
    };
  }

  try {
    const rows = await gateway.query(item.api, item.params);
    const meta = gateway.getLastQueryMeta();
    const host = meta?.host ?? "";
    const expected = expectedHost(config, item.api);

    let ok = true;
    let warning: string | undefined;

    if (expected && host && host !== expected) {
      ok = false;
      warning = `串台: 期望 ${expected}, 实际 ${host}`;
    }

    if (kind === "points" && (host.includes("mobcvb") || host.includes("duckdns"))) {
      ok = false;
      warning = "积分 API 不得走独立/promax 主机";
    }

    if (kind === "independent" && host === OFFICIAL_HOST) {
      ok = false;
      warning = "独立 API 不得走官方主机";
    }

    if (item.requireRows && rows.length === 0) {
      ok = false;
      warning = warning ?? "期望有数据行";
    }

    if (item.warningOnly && !ok) {
      return {
        api: item.api,
        ok: true,
        route: kind,
        host,
        transport: meta?.transport,
        usedFallback: meta?.usedFallback,
        rowCount: rows.length,
        sampleFields: rows[0] ? Object.keys(rows[0]).slice(0, 12) : [],
        latencyMs: meta?.latencyMs,
        warning,
      };
    }

    return {
      api: item.api,
      ok,
      route: kind,
      host,
      transport: meta?.transport,
      usedFallback: meta?.usedFallback,
      rowCount: rows.length,
      sampleFields: rows[0] ? Object.keys(rows[0]).slice(0, 12) : [],
      latencyMs: meta?.latencyMs,
      warning,
    };
  } catch (e) {
    const code = e instanceof TushareError ? e.code : undefined;
    if (item.warningOnly) {
      return {
        api: item.api,
        ok: true,
        route: kind,
        warning: e instanceof Error ? e.message : String(e),
        code,
      };
    }
    return {
      api: item.api,
      ok: false,
      route: kind,
      error: e instanceof Error ? e.message : String(e),
      code,
    };
  }
}

export async function probeTushareGateway(
  gateway: TushareGateway,
  config: TushareGatewayConfig,
  tradeDate: string,
): Promise<LiveProbeReport> {
  const reasons: string[] = [];
  const fillDate = (params: Record<string, string>) => {
    const out = { ...params };
    for (const [k, v] of Object.entries(out)) {
      if (v === "PLACEHOLDER") out[k] = tradeDate;
    }
    return out;
  };

  const gatewayRouting: ProbeApiResult[] = [];

  for (const item of POINTS_PROBE_APIS) {
    gatewayRouting.push(
      await probeOne(gateway, config, { ...item, params: fillDate(item.params) }),
    );
  }

  for (const item of INDEPENDENT_PROBE_APIS) {
    gatewayRouting.push(
      await probeOne(gateway, config, { ...item, params: fillDate(item.params) }),
    );
  }

  const negativeOfficialAnns = await gateway.probeOfficialPermissionDenied("anns_d", {
    ts_code: "600519.SH",
    start_date: "20250101",
    end_date: "20251231",
  });

  let promaxFallback: ProbeApiResult[] | undefined;
  if (config.promax && config.independent) {
    const { createTushareGateway } = await import("./gateway");
    const forceConfig: TushareGatewayConfig = { ...config, forcePromax: true };
    const forceGw = createTushareGateway(forceConfig);
    promaxFallback = [];
    for (const api of ["anns_d", "daily"] as const) {
      const params =
        api === "anns_d"
          ? { ts_code: "600519.SH", start_date: "20250101", end_date: "20251231" }
          : { ts_code: "000001.SZ", start_date: "20260701", end_date: tradeDate };
      promaxFallback.push(await probeOne(forceGw, forceConfig, { api, params }));
    }
  }

  const coreApis = ["stock_basic", "daily", "daily_basic", "adj_factor", "index_daily"];
  const coreOk = coreApis.every((api) => {
    const r = gatewayRouting.find((x) => x.api === api);
    return r?.ok === true && (r.rowCount ?? 0) > 0;
  });

  const annsResult = gatewayRouting.find((x) => x.api === "anns_d");
  const independentOk =
    !config.independent && !config.forcePromax
      ? false
      : annsResult?.ok === true && (annsResult.rowCount ?? 0) > 0;

  if (!config.independent && !config.forcePromax) {
    reasons.push("TUSHARE_INDEPENDENT_* 未配置，独立接口探测 skipped");
  }
  if (!config.promax) {
    reasons.push("TUSHARE_PROMAX_* 未配置，promax 备选探测 skipped");
  }
  if (!coreOk) reasons.push("核心积分 API 探测未全部通过");
  if (config.independent && !independentOk) reasons.push("anns_d 独立路径未通过");

  const status: LiveProbeReport["status"] =
    coreOk && (independentOk || !config.independent) ? "completed" : config.independent ? "partial" : "partial";

  return {
    status,
    probedAt: new Date().toISOString(),
    steps: {
      gatewayRouting,
      promaxFallback,
      negativeOfficialAnns: {
        api: "anns_d",
        ok:
          negativeOfficialAnns.ok === false &&
          (negativeOfficialAnns.code === 2002 || negativeOfficialAnns.code === 40203),
        route: "points",
        error: negativeOfficialAnns.ok ? "unexpected success on official anns_d" : negativeOfficialAnns.error,
        code: negativeOfficialAnns.ok ? undefined : negativeOfficialAnns.code,
      },
    },
    coreOk,
    independentOk,
    reasons,
  };
}

/** Legacy probe shape for backward-compatible scripts. */
export async function probeTushareApisLegacy(gateway: TushareGateway, tradeDate: string) {
  const apis = [...POINTS_PROBE_APIS, ...INDEPENDENT_PROBE_APIS.filter((a) => a.api === "anns_d")].map(
    (item) => ({
      api: item.api,
      params: Object.fromEntries(
        Object.entries(item.params).map(([k, v]) => [k, v === "PLACEHOLDER" ? tradeDate : v]),
      ),
    }),
  );

  const report = [];
  for (const item of apis) {
    try {
      const rows = await gateway.query(item.api, item.params);
      const meta = gateway.getLastQueryMeta();
      report.push({
        api: item.api,
        ok: true,
        rowCount: rows.length,
        sampleFields: rows[0] ? Object.keys(rows[0]).slice(0, 12) : [],
        host: meta?.host,
        transport: meta?.transport,
        usedFallback: meta?.usedFallback,
      });
    } catch (e) {
      report.push({
        api: item.api,
        ok: false,
        error: e instanceof Error ? e.message : String(e),
        code: e instanceof TushareError ? e.code : undefined,
      });
    }
  }
  return report;
}
