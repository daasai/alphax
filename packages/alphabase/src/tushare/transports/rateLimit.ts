export type TokenBucket = {
  take: () => Promise<void>;
};

export function createTokenBucket(rpm: number): TokenBucket {
  let tokens = rpm;
  let lastRefill = Date.now();
  const capacity = rpm;
  const refillPerMs = rpm / 60_000;

  return {
    async take() {
      while (true) {
        const now = Date.now();
        const elapsed = now - lastRefill;
        tokens = Math.min(capacity, tokens + elapsed * refillPerMs);
        lastRefill = now;
        if (tokens >= 1) {
          tokens -= 1;
          return;
        }
        await new Promise((r) => setTimeout(r, 50));
      }
    },
  };
}

export function hostFromUrl(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
