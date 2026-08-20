export class TushareError extends Error {
  constructor(
    message: string,
    public code?: number,
  ) {
    super(message);
    this.name = "TushareError";
  }
}

/** Missing independent credentials for a catalog independent API. */
export class TushareIndependentConfigError extends TushareError {
  constructor(apiName: string) {
    super(
      `独立权限接口 ${apiName} 需要 TUSHARE_INDEPENDENT_TOKEN 与 TUSHARE_INDEPENDENT_HTTP_URL`,
      40901,
    );
    this.name = "TushareIndependentConfigError";
  }
}

/** Network / HTTP failures that may trigger promax fallback. */
export class TushareTransportError extends TushareError {
  constructor(
    message: string,
    public retryable: boolean,
    public httpStatus?: number,
  ) {
    super(message);
    this.name = "TushareTransportError";
  }
}
