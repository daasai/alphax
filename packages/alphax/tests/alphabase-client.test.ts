import { afterEach, describe, expect, it } from "vitest";
import { getMarketData } from "@/lib/alphabase/client";

const configuredFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = configuredFetch; });

describe("AlphaBaseClient failure boundary", () => {
  it("fails closed when the independent service is unavailable", async () => {
    globalThis.fetch = async () => { throw new TypeError("connection refused"); };
    await expect(getMarketData().getLatestTradeDate()).rejects.toMatchObject({
      code: "UNAVAILABLE",
      retryable: true,
    });
  });

  it("maps transport timeout without falling back in-process", async () => {
    globalThis.fetch = async () => { throw new DOMException("timed out", "TimeoutError"); };
    await expect(getMarketData().getLatestTradeDate()).rejects.toMatchObject({
      code: "TIMEOUT",
      retryable: true,
    });
  });
});
