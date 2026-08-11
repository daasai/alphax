"use client";

import { useSession } from "next-auth/react";

export function DashboardGreeting() {
  const { data: session } = useSession();
  const userName = session?.user?.name ?? "研究者";

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2">
      <h1 className="font-display text-2xl font-bold tracking-tight text-on-surface">
        欢迎回来，{userName}！
      </h1>
      <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-on-secondary-container">
        免费版
      </span>
    </div>
  );
}
