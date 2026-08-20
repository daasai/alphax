import type { OfficialProConfig, TushareQueryParams, TushareRow } from "../types";
import { TushareError, TushareTransportError } from "../errors";
import { normalizeTusharePayload } from "./normalize";
import { createTokenBucket, hostFromUrl } from "./rateLimit";

export type OfficialQueryResult = {
  rows: TushareRow[];
  host: string;
  httpStatus: number;
  latencyMs: number;
  code?: number;
  msg?: string;
};

export async function queryOfficialPro(
  config: OfficialProConfig,
  apiName: string,
  params: TushareQueryParams = {},
  fields = "",
): Promise<OfficialQueryResult> {
  const endpoint = config.endpoint ?? "https://api.tushare.pro";
  const bucket = createTokenBucket(config.rpm ?? 400);
  await bucket.take();

  const started = Date.now();
  let attempt = 0;
  while (attempt < 4) {
    attempt += 1;
    let res: Response;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_name: apiName,
          token: config.token,
          params,
          fields,
        }),
      });
    } catch (e) {
      if (attempt >= 4) {
        throw new TushareTransportError(
          `官方 Tushare 网络错误: ${apiName} — ${e instanceof Error ? e.message : String(e)}`,
          true,
        );
      }
      await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
      continue;
    }

    const latencyMs = Date.now() - started;
    const json = await res.json();
    const { rows, code, msg } = normalizeTusharePayload(json);

    if (code === 0 && rows.length >= 0) {
      return {
        rows,
        host: hostFromUrl(endpoint),
        httpStatus: res.status,
        latencyMs,
        code,
        msg,
      };
    }

    if (code === 2002 || code === 40203) {
      throw new TushareError(`权限不足: ${apiName} — ${msg ?? ""}`, code);
    }

    if (res.status >= 500) {
      if (attempt >= 4) {
        throw new TushareTransportError(
          `官方 Tushare HTTP ${res.status}: ${apiName}`,
          true,
          res.status,
        );
      }
      await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
      continue;
    }

    if (attempt >= 4) {
      throw new TushareError(
        `Tushare 调用失败: ${apiName} code=${code} ${msg ?? ""}`,
        code,
      );
    }
    await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
  }

  return {
    rows: [],
    host: hostFromUrl(endpoint),
    httpStatus: 0,
    latencyMs: Date.now() - started,
  };
}
