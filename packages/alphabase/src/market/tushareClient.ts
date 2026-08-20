/**
 * @deprecated Internal legacy wrapper. Prefer TushareGateway via createTushareGateway.
 */
import { createTushareGateway } from "../tushare/gateway";
import type { TushareQueryParams, TushareRow } from "../tushare/types";

export { TushareError } from "../tushare/errors";

export class TushareClient {
  private readonly gateway;

  constructor(
    token: string,
    endpoint = "https://api.tushare.pro",
    opts?: { rpm?: number },
  ) {
    this.gateway = createTushareGateway({
      official: { token, endpoint, rpm: opts?.rpm ?? 400 },
    });
  }

  async query(
    apiName: string,
    params: TushareQueryParams = {},
    fields = "",
  ): Promise<TushareRow[]> {
    return this.gateway.query(apiName, params, fields);
  }
}
