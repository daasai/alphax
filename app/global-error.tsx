"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="zh-CN">
      <body className="flex min-h-screen items-center justify-center bg-[#f5f5f0] px-6 font-sans text-[#1a1a1a]">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold">AlphaX 暂时不可用</h1>
          <p className="mt-2 text-sm text-[#555]">
            应用遇到严重错误。请刷新页面或稍后再试。
          </p>
          {error.digest ? (
            <p className="mt-2 font-mono text-xs text-[#888]">错误 ID：{error.digest}</p>
          ) : null}
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-lg bg-[#1a5c3a] px-4 py-2 text-sm font-semibold text-white"
          >
            重试
          </button>
        </div>
      </body>
    </html>
  );
}
