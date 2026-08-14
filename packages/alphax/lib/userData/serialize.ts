import type { MonitorCondition } from "@alpha/alphabase/alerts/types";
import { DEFAULT_NOTIFY_SETTINGS, type NotifySettings } from "@/lib/notifications/settings";
import type { SavedSearch } from "@/lib/types";
import type { ResearchResult } from "@alpha/alphabase/domain/types";

export function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapSavedSearch(row: {
  id: string;
  title: string;
  utterance: string;
  compiledCriteria: string;
  scope: string;
  sortRule: string | null;
  visibleColumns: string;
  snapshotAt: string;
  providerMode: string;
  runId: string;
  result: string;
  pinned: boolean;
  savedAt: Date | string;
}): SavedSearch {
  return {
    id: row.id,
    title: row.title,
    utterance: row.utterance,
    compiledCriteria: parseJson<string[]>(row.compiledCriteria, []),
    scope: row.scope,
    sortRule: row.sortRule ?? undefined,
    visibleColumns: parseJson<string[]>(row.visibleColumns, []),
    snapshotAt: row.snapshotAt,
    providerMode: row.providerMode,
    runId: row.runId,
    result: parseJson<ResearchResult>(row.result, {
      runId: row.runId,
      asOf: row.snapshotAt,
      blocks: [],
      facts: [],
      sources: [],
      warnings: [],
      claims: [],
    }),
    savedAt: typeof row.savedAt === "string" ? row.savedAt : row.savedAt.toISOString(),
    pinned: row.pinned,
  };
}

export function savedSearchToRow(input: Omit<SavedSearch, "id" | "savedAt"> & { pinned?: boolean }) {
  return {
    title: input.title,
    utterance: input.utterance,
    compiledCriteria: JSON.stringify(input.compiledCriteria ?? []),
    scope: input.scope,
    sortRule: input.sortRule ?? null,
    visibleColumns: JSON.stringify(input.visibleColumns ?? []),
    snapshotAt: input.snapshotAt,
    providerMode: input.providerMode,
    runId: input.runId,
    result: JSON.stringify(input.result),
    pinned: input.pinned ?? false,
  };
}

export function mapMonitorCondition(row: {
  id: string;
  object: string;
  metricOrSource: string;
  operator: string;
  threshold: string;
  frequency: string;
  limitations: string;
  active: boolean;
  createdAt: Date | string;
}): MonitorCondition {
  return {
    id: row.id,
    object: row.object,
    metricOrSource: row.metricOrSource,
    operator: row.operator,
    threshold: row.threshold,
    frequency: row.frequency,
    limitations: row.limitations,
    active: row.active,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString(),
  };
}

export function mapNotifySettings(raw: string | null | undefined): NotifySettings {
  if (!raw) return { ...DEFAULT_NOTIFY_SETTINGS };
  const parsed = parseJson<NotifySettings>(raw, DEFAULT_NOTIFY_SETTINGS);
  return { ...DEFAULT_NOTIFY_SETTINGS, ...parsed };
}
