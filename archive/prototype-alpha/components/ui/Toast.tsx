"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

export function ToastHost() {
  const toast = useAppStore((s) => s.lastToast);
  const setToast = useAppStore((s) => s.setLastToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-50 w-[min(32rem,calc(100%-2rem))] -translate-x-1/2">
      <div className="pointer-events-auto flex items-start gap-3 rounded-xl border border-primary/30 bg-primary-fixed px-4 py-3 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.15)]">
        <p className="flex-1 text-sm font-medium text-primary">{toast}</p>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="shrink-0 text-xs font-bold text-primary/80 hover:text-primary"
        >
          关闭
        </button>
      </div>
    </div>
  );
}
