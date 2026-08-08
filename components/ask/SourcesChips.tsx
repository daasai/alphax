import { ExternalLink } from "lucide-react";
import type { SourceRef } from "@/lib/types";

export function SourcesChips({ sources }: { sources: SourceRef[] }) {
  return (
    <div className="mt-3">
      <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
        来源
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1 text-xs text-on-surface-variant hover:bg-surface-container hover:text-primary"
          >
            <span className="font-semibold text-primary">[{s.id}]</span>
            {s.domain}
            <ExternalLink className="h-3 w-3" />
          </a>
        ))}
      </div>
    </div>
  );
}
