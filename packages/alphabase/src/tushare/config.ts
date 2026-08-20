import type { TushareGatewayConfig } from "./types";

function envFlag(name: string, defaultValue: boolean): boolean {
  const raw = process.env[name]?.trim().toLowerCase();
  if (raw === undefined || raw === "") return defaultValue;
  return raw === "1" || raw === "true" || raw === "yes";
}

export function loadTushareGatewayConfigFromEnv(): TushareGatewayConfig {
  const pointsToken = process.env.TUSHARE_TOKEN?.trim();
  if (!pointsToken) {
    throw new Error("TUSHARE_TOKEN is required when MARKET_DATA_PROVIDER=tushare");
  }

  const independentToken = process.env.TUSHARE_INDEPENDENT_TOKEN?.trim();
  const independentUrl = process.env.TUSHARE_INDEPENDENT_HTTP_URL?.trim();
  const promaxKey = process.env.TUSHARE_PROMAX_API_KEY?.trim();
  const promaxBase = process.env.TUSHARE_PROMAX_BASE_URL?.trim();

  const config: TushareGatewayConfig = {
    official: {
      token: pointsToken,
      endpoint: process.env.TUSHARE_OFFICIAL_ENDPOINT?.trim() || "https://api.tushare.pro",
      rpm: Number(process.env.TUSHARE_OFFICIAL_RPM) || 400,
    },
    promaxFallback: envFlag("TUSHARE_PROMAX_FALLBACK", true),
    forcePromax: envFlag("TUSHARE_PROBE_FORCE_PROMAX", false),
  };

  if (independentToken && independentUrl) {
    config.independent = {
      token: independentToken,
      httpUrl: independentUrl,
      rpm: Number(process.env.TUSHARE_INDEPENDENT_RPM) || 400,
      tlsInsecure: envFlag("TUSHARE_INDEPENDENT_TLS_INSECURE", false),
    };
  }

  if (promaxKey && promaxBase) {
    config.promax = {
      apiKey: promaxKey,
      baseUrl: promaxBase.replace(/\/$/, ""),
      tlsInsecure: envFlag("TUSHARE_PROMAX_TLS_INSECURE", false),
      timeoutMs: Number(process.env.TUSHARE_PROMAX_TIMEOUT_MS) || 30_000,
    };
  }

  return config;
}

/** Build config for tests without reading process.env. */
export function createTushareGatewayConfig(
  partial: TushareGatewayConfig,
): TushareGatewayConfig {
  return partial;
}
