"use client";

import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { SUGGESTION_CHIPS } from "@/lib/mockData";

export function SuggestionChips() {
  return <GlobalAskBar suggestions={SUGGESTION_CHIPS} inheritContext={false} />;
}
