export type TushareRow = Record<string, string | number | null>;

export type TushareTransportKind = "official" | "sdk" | "promax";

export type QueryMeta = {
  apiName: string;
  host: string;
  transport: TushareTransportKind;
  usedFallback: boolean;
  latencyMs: number;
  httpStatus?: number;
};

export type TushareQueryParams = Record<string, string | number | undefined>;

export interface TushareQueryClient {
  query(
    apiName: string,
    params?: TushareQueryParams,
    fields?: string,
  ): Promise<TushareRow[]>;
  getLastQueryMeta(): QueryMeta | null;
}

export type OfficialProConfig = {
  token: string;
  endpoint?: string;
  rpm?: number;
};

export type SdkCompatConfig = {
  token: string;
  httpUrl: string;
  rpm?: number;
  tlsInsecure?: boolean;
};

export type PromaxConfig = {
  apiKey: string;
  baseUrl: string;
  tlsInsecure?: boolean;
  timeoutMs?: number;
};

export type TushareGatewayConfig = {
  official: OfficialProConfig;
  independent?: SdkCompatConfig;
  promax?: PromaxConfig;
  promaxFallback?: boolean;
  forcePromax?: boolean;
};

export type ProbeApiResult = {
  api: string;
  ok: boolean;
  route: "points" | "independent" | "skipped";
  host?: string;
  transport?: TushareTransportKind;
  usedFallback?: boolean;
  rowCount?: number;
  sampleFields?: string[];
  latencyMs?: number;
  error?: string;
  code?: number;
  warning?: string;
};

export type LiveProbeReport = {
  status: "completed" | "skipped" | "partial";
  probedAt: string;
  steps: {
    gatewayRouting: ProbeApiResult[];
    promaxFallback?: ProbeApiResult[];
    negativeOfficialAnns?: ProbeApiResult;
    productSmoke?: {
      disclosuresCount?: number;
      latestTradeDate?: string;
      skipped?: string;
    };
  };
  coreOk: boolean;
  independentOk: boolean;
  reasons: string[];
};
