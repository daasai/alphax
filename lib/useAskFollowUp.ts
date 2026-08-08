"use client";

import { useCallback } from "react";
import { useAskSubmit } from "@/lib/useAskSubmit";

export function useAskFollowUp() {
  const { submit: askSubmit, rerun, isAsking } = useAskSubmit();

  const submit = useCallback(
    async (text: string, activeConvId?: string, context?: string) => {
      if (!text.trim() || isAsking) return;
      await askSubmit(text, {
        conversationId: activeConvId,
        navigate: !activeConvId,
        appendUser: true,
        context,
      });
    },
    [askSubmit, isAsking],
  );

  return { submit, rerun, isAsking };
}
