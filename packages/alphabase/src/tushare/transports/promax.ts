import type { PromaxConfig, TushareQueryParams, TushareRow } from "../types";
import { TushareError, TushareTransportError } from "../errors";
import { fetchWithTlsOption } from "./fetchTls";
import { normalizeTusharePayload } from "./normalize";
import { hostFromUrl } from "./rateLimit";

export type PromaxQueryResult = {
  rows: TushareRow[];
  host: string;
  httpStatus: number;
  latencyMs: number;
};

function buildPromaxUrl(baseUrl: string, apiName: string, params: TushareQueryParams): string {
  const url = new URL(`${baseUrl.replace(/\/$/, "")}/${apiName}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

export async function queryPromax(
  config: PromaxConfig,
  apiName: string,
  params: TushareQueryParams = {},
  _fields = "",
): Promise<PromaxQueryResult> {
  const url = buildPromaxUrl(config.baseUrl, apiName, params);
  const timeoutMs = config.timeoutMs ?? 30_000;
  const started = Date.now();

  let res: Response;
  try {
    res = await fetchWithTlsOption(
      url,
      {
        method: "GET",
        headers: { "X-API-Key": config.apiKey },
        signal: AbortSignal.timeout(timeoutMs),
      },
      config.tlsInsecure ?? false,
    );
  } catch (e) {
    throw new TushareTransportError(
      `promax 网络错误: ${apiName} — ${e instanceof Error ? e.message : String(e)}`,
      true,
    );
  }

  const latencyMs = Date.now() - started;
  const json = await res.json();
  const { rows, code, msg } = normalizeTusharePayload(json);

  if (!res.ok) {
    throw new TushareTransportError(
      `promax HTTP ${res.status}: ${apiName}`,
      res.status >= 500,
      res.status,
    );
  }

  if (code != null && code !== 0 && rows.length === 0) {
    if (code === 2002 || code === 40203) {
      throw new TushareError(`权限不足: ${apiName} — ${msg ?? ""}`, code);
    }
    throw new TushareError(`promax 调用失败: ${apiName} code=${code} ${msg ?? ""}`, code);
  }

  return {
    rows,
    host: hostFromUrl(url),
    httpStatus: res.status,
    latencyMs,
  };
}
