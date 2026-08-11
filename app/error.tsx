"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="font-display text-xl font-bold text-on-surface">页面加载出错</h1>
      <p className="mt-2 max-w-md text-sm text-on-surface-variant">
        我们遇到了意外错误。你可以重试，或返回仪表盘继续研究。
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
        >
          重试
        </button>
        <a
          href="/dashboard"
          className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-semibold hover:bg-surface-container-low"
        >
          返回仪表盘
        </a>
      </div>
    </div>
  );
}
