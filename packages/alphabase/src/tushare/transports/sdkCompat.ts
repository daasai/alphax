import type { SdkCompatConfig, TushareQueryParams, TushareRow } from "../types";
import { TushareError, TushareTransportError } from "../errors";
import { fetchWithTlsOption } from "./fetchTls";
import { normalizeTusharePayload } from "./normalize";
import { createTokenBucket, hostFromUrl } from "./rateLimit";

export type SdkQueryResult = {
  rows: TushareRow[];
  host: string;
  httpStatus: number;
  latencyMs: number;
};

export async function querySdkCompat(
  config: SdkCompatConfig,
  apiName: string,
  params: TushareQueryParams = {},
  fields = "",
): Promise<SdkQueryResult> {
  const bucket = createTokenBucket(config.rpm ?? 400);
  await bucket.take();

  const started = Date.now();
  let attempt = 0;

  while (attempt < 4) {
    attempt += 1;
    let res: Response;
    try {
      res = await fetchWithTlsOption(
        config.httpUrl,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_name: apiName,
            token: config.token,
            params,
            fields,
          }),
        },
        config.tlsInsecure ?? false,
      );
    } catch (e) {
      if (attempt >= 4) {
        throw new TushareTransportError(
          `独立 SDK 网络错误: ${apiName} — ${e instanceof Error ? e.message : String(e)}`,
          true,
        );
      }
      await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
      continue;
    }

    const latencyMs = Date.now() - started;
    const json = await res.json();
    const { rows, code, msg } = normalizeTusharePayload(json);

    if (code === 0 || (code === undefined && res.ok)) {
      return {
        rows,
        host: hostFromUrl(config.httpUrl),
        httpStatus: res.status,
        latencyMs,
      };
    }

    if (code === 2002 || code === 40203) {
      throw new TushareError(`权限不足: ${apiName} — ${msg ?? ""}`, code);
    }

    if (res.status >= 500) {
      if (attempt >= 4) {
        throw new TushareTransportError(
          `独立 SDK HTTP ${res.status}: ${apiName}`,
          true,
          res.status,
        );
      }
      await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
      continue;
    }

    if (attempt >= 4) {
      throw new TushareError(
        `独立 SDK 调用失败: ${apiName} code=${code} ${msg ?? ""}`,
        code,
      );
    }
    await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
  }

  return {
    rows: [],
    host: hostFromUrl(config.httpUrl),
    httpStatus: 0,
    latencyMs: Date.now() - started,
  };
}
