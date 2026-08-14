/** Fire-and-forget API sync for portfolio/watchlist mutations. Failures are logged only. */

export async function syncCreatePortfolio(name: string): Promise<{ id: string } | null> {
  try {
    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) return null;
    return (await res.json()) as { id: string };
  } catch {
    return null;
  }
}

export async function syncPatchPortfolio(
  id: string,
  patch: { name?: string; isActive?: boolean; isConfirmed?: boolean },
): Promise<boolean> {
  try {
    const res = await fetch(`/api/portfolio/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncDeletePortfolio(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncAddHoldings(
  portfolioId: string,
  holdings: Array<{
    tsCode: string;
    name: string;
    weight?: number;
    quantity?: number;
    referenceCost?: number;
  }>,
): Promise<boolean> {
  try {
    const res = await fetch(`/api/portfolio/${portfolioId}/holdings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(holdings),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncRemoveHolding(portfolioId: string, tsCode: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/portfolio/${portfolioId}/holdings`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tsCode }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncAddWatchlist(tsCode: string, name: string): Promise<boolean> {
  try {
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tsCode, name }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncRemoveWatchlist(tsCode: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/watchlist/${encodeURIComponent(tsCode)}`, {
      method: "DELETE",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncCreateSavedSearch(
  input: object,
): Promise<{ id: string } | null> {
  try {
    const res = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) return null;
    return (await res.json()) as { id: string };
  } catch {
    return null;
  }
}

export async function syncPatchSavedSearch(
  id: string,
  patch: { title?: string; pinned?: boolean },
): Promise<boolean> {
  try {
    const res = await fetch(`/api/saved-searches/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncDeleteSavedSearch(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/saved-searches/${id}`, { method: "DELETE" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncCreateMonitorCondition(
  draft: object,
): Promise<{ id: string; createdAt: string } | null> {
  try {
    const res = await fetch("/api/monitor-conditions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) return null;
    return (await res.json()) as { id: string; createdAt: string };
  } catch {
    return null;
  }
}

export async function syncPutNotifySettings(settings: object): Promise<boolean> {
  try {
    const res = await fetch("/api/notify-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    return res.ok;
  } catch {
    return false;
  }
}
