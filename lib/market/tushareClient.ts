export type TushareResponse = {
  code: number;
  msg: string;
  data?: {
    fields: string[];
    items: Array<Array<string | number | null>>;
  };
};

export class TushareError extends Error {
  constructor(
    message: string,
    public code?: number,
  ) {
    super(message);
    this.name = "TushareError";
  }
}

export class TushareClient {
  private tokens: number;
  private readonly capacity: number;
  private readonly refillPerMs: number;
  private lastRefill: number;

  constructor(
    private readonly token: string,
    private readonly endpoint = "https://api.tushare.pro",
    opts?: { rpm?: number },
  ) {
    const rpm = opts?.rpm ?? 400; // leave headroom under 500
    this.capacity = rpm;
    this.tokens = rpm;
    this.refillPerMs = rpm / 60000;
    this.lastRefill = Date.now();
  }

  private async takeToken() {
    while (true) {
      const now = Date.now();
      const elapsed = now - this.lastRefill;
      this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerMs);
      this.lastRefill = now;
      if (this.tokens >= 1) {
        this.tokens -= 1;
        return;
      }
      await new Promise((r) => setTimeout(r, 50));
    }
  }

  async query(
    apiName: string,
    params: Record<string, string | number | undefined> = {},
    fields = "",
  ): Promise<Array<Record<string, string | number | null>>> {
    await this.takeToken();

    let attempt = 0;
    while (attempt < 4) {
      attempt += 1;
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_name: apiName,
          token: this.token,
          params,
          fields,
        }),
      });
      const json = (await res.json()) as TushareResponse;
      if (json.code === 0 && json.data) {
        const { fields: cols, items } = json.data;
        return items.map((row) => {
          const obj: Record<string, string | number | null> = {};
          cols.forEach((c, i) => {
            obj[c] = row[i] ?? null;
          });
          return obj;
        });
      }
      if (json.code === 2002) {
        throw new TushareError(`权限不足: ${apiName} — ${json.msg}`, 2002);
      }
      if (attempt >= 4) {
        throw new TushareError(`Tushare 调用失败: ${apiName} code=${json.code} ${json.msg}`, json.code);
      }
      await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
    }
    return [];
  }
}
