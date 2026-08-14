"use client";

import { GlobalAskBar } from "./GlobalAskBar";
import { SearchProgress } from "@/components/ask/SearchProgress";
import { useAppStore } from "@/lib/store";

export function AppShell({
  children,
  suggestions,
  workspaceId,
  askContext,
  hideAsk = false,
}: {
  children: React.ReactNode;
  suggestions?: string[];
  workspaceId?: string;
  askContext?: string;
  hideAsk?: boolean;
}) {
  const stages = useAppStore((s) => s.pendingStages);
  const isAsking = useAppStore((s) => s.isAsking);

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-5 pb-44 lg:px-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </div>
      {!hideAsk && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-cd-page via-cd-page/95 to-transparent px-4 pb-4 pt-12">
          <div className="pointer-events-auto mx-auto max-w-3xl space-y-2">
            {isAsking && stages && <SearchProgress stages={stages} />}
            <GlobalAskBar suggestions={suggestions} workspaceId={workspaceId} askContext={askContext} />
          </div>
        </div>
      )}
    </div>
  );
}
