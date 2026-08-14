"use client";

import { useEffect, useState } from "react";

function ProgressInner({ stages }: { stages: string[] }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (stages.length <= 1) return;
    const t = setInterval(() => {
      setIdx((i) => Math.min(i + 1, stages.length - 1));
    }, 450);
    return () => clearInterval(t);
  }, [stages.length]);

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="mb-3 flex gap-1.5">
        {stages.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i <= idx ? "bg-primary" : "bg-surface-container-high"
            }`}
          />
        ))}
      </div>
      <p className="text-sm font-medium text-on-surface">{stages[idx]}</p>
      <p className="mt-1 text-xs text-on-surface-variant">
        正在整理可继续操作的结构化回答…
      </p>
    </div>
  );
}

export function SearchProgress({ stages }: { stages: string[] }) {
  // Remount when stage list identity changes so index resets without setState-in-effect.
  const key = stages.join("|");
  return <ProgressInner key={key} stages={stages} />;
}
