import { isIndependentApi } from "./catalog";
import { TushareIndependentConfigError, TushareTransportError } from "./errors";
import { queryOfficialPro } from "./transports/officialPro";
import { queryPromax } from "./transports/promax";
import { querySdkCompat } from "./transports/sdkCompat";
import type {
  QueryMeta,
  TushareGatewayConfig,
  TushareQueryClient,
  TushareQueryParams,
  TushareRow,
} from "./types";

function isRetryableTransportError(e: unknown): boolean {
  return e instanceof TushareTransportError && e.retryable;
}

export class TushareGateway implements TushareQueryClient {
  private lastMeta: QueryMeta | null = null;

  constructor(private readonly config: TushareGatewayConfig) {}

  getLastQueryMeta(): QueryMeta | null {
    return this.lastMeta;
  }

  async query(
    apiName: string,
    params: TushareQueryParams = {},
    fields = "",
  ): Promise<TushareRow[]> {
    if (isIndependentApi(apiName)) {
      return this.queryIndependent(apiName, params, fields);
    }
    return this.queryPoints(apiName, params, fields);
  }

  private async queryPoints(
    apiName: string,
    params: TushareQueryParams,
    fields: string,
  ): Promise<TushareRow[]> {
    const result = await queryOfficialPro(this.config.official, apiName, params, fields);
    this.lastMeta = {
      apiName,
      host: result.host,
      transport: "official",
      usedFallback: false,
      latencyMs: result.latencyMs,
      httpStatus: result.httpStatus,
    };
    return result.rows;
  }

  private async queryIndependent(
    apiName: string,
    params: TushareQueryParams,
    fields: string,
  ): Promise<TushareRow[]> {
    const forcePromax = this.config.forcePromax === true;

    if (forcePromax) {
      if (!this.config.promax) {
        throw new TushareIndependentConfigError(apiName);
      }
      const result = await queryPromax(this.config.promax, apiName, params, fields);
      this.lastMeta = {
        apiName,
        host: result.host,
        transport: "promax",
        usedFallback: true,
        latencyMs: result.latencyMs,
        httpStatus: result.httpStatus,
      };
      return result.rows;
    }

    if (!this.config.independent?.token || !this.config.independent.httpUrl) {
      throw new TushareIndependentConfigError(apiName);
    }

    try {
      const result = await querySdkCompat(this.config.independent, apiName, params, fields);
      this.lastMeta = {
        apiName,
        host: result.host,
        transport: "sdk",
        usedFallback: false,
        latencyMs: result.latencyMs,
        httpStatus: result.httpStatus,
      };
      return result.rows;
    } catch (e) {
      const mayFallback =
        this.config.promaxFallback !== false &&
        this.config.promax != null &&
        isRetryableTransportError(e);

      if (!mayFallback) {
        throw e;
      }

      const result = await queryPromax(this.config.promax!, apiName, params, fields);
      this.lastMeta = {
        apiName,
        host: result.host,
        transport: "promax",
        usedFallback: true,
        latencyMs: result.latencyMs,
        httpStatus: result.httpStatus,
      };
      return result.rows;
    }
  }

  /** Probe-only: call official with points token for an independent API (expect permission failure). */
  async probeOfficialPermissionDenied(
    apiName: string,
    params: TushareQueryParams = {},
    fields = "",
  ): Promise<{ ok: false; code?: number; error: string } | { ok: true; rowCount: number }> {
    try {
      const result = await queryOfficialPro(this.config.official, apiName, params, fields);
      return { ok: true, rowCount: result.rows.length };
    } catch (e) {
      return {
        ok: false,
        code: e instanceof Error && "code" in e ? (e as { code?: number }).code : undefined,
        error: e instanceof Error ? e.message : String(e),
      };
    }
  }
}

export function createTushareGateway(config: TushareGatewayConfig): TushareGateway {
  return new TushareGateway(config);
}
