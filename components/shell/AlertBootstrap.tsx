"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

/** Runs alert condition check once on application startup. */
export function AlertBootstrap() {
  const checked = useAppStore((s) => s.alertsCheckedOnStartup);
  const checkAlerts = useAppStore((s) => s.checkAlerts);

  useEffect(() => {
    if (checked) return;
    void checkAlerts().catch(() => {
      /* non-fatal for prototype */
    });
  }, [checked, checkAlerts]);

  return null;
}
