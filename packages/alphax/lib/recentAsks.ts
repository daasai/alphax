import { ASK_TEMPLATES } from "@/lib/uiConstants";
import type { AskTemplate, HistoryItem } from "./types";

/**
 * Popular 分类是「最近使用」动态列表，不是静态模板 —— 账户有历史后由历史填充。
 * 转录依据：docs/research/magnifi-transcript/02-composer-and-my-asks.md §6.9
 */
export const RECENT_ASKS_LIMIT = 10;

const STATIC_POPULAR = ASK_TEMPLATES.filter((a) => a.category === "Popular");

export function buildPopularAsks(history: HistoryItem[]): {
  items: AskTemplate[];
  dynamic: boolean;
} {
  const seen = new Set<string>();
  const recent: AskTemplate[] = [];

  for (const h of history) {
    const text = h.title.trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    recent.push({ id: `recent-${h.id}`, category: "Popular", icon: "History", text });
    if (recent.length >= RECENT_ASKS_LIMIT) break;
  }

  if (recent.length === 0) return { items: STATIC_POPULAR, dynamic: false };

  // 历史不足时用静态模板补齐，保持网格不塌陷
  const filler = STATIC_POPULAR.filter((t) => !seen.has(t.text)).slice(
    0,
    Math.max(0, RECENT_ASKS_LIMIT - recent.length),
  );
  return { items: [...recent, ...filler], dynamic: true };
}
