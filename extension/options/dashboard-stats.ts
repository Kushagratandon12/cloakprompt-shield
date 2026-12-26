import type { ActivityEvent, DetectionCategory, PlatformId, UserSettings } from "@cloakprompt/shared";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  claude: "Claude",
};

function entityTotal(events: ActivityEvent[]): number {
  return events.reduce((sum, e) => sum + e.entityCount, 0);
}

export function entitiesLast7Days(activity: ActivityEvent[]): number {
  const cutoff = Date.now() - WEEK_MS;
  return entityTotal(activity.filter((e) => e.timestamp >= cutoff));
}

export function trendPill7d(activity: ActivityEvent[]): string {
  const now = Date.now();
  const recent = entitiesLast7Days(activity);
  const prior = entityTotal(
    activity.filter((e) => e.timestamp < now - WEEK_MS && e.timestamp >= now - 2 * WEEK_MS),
  );
  if (recent === 0 && prior === 0) return "No events this week";
  const delta = recent - prior;
  if (delta === 0) return "Same as prior week";
  return `${delta > 0 ? "+" : ""}${delta} vs prior week`;
}

export function topCategory(
  activity: ActivityEvent[],
): { category: DetectionCategory; count: number } | null {
  const counts = new Map<DetectionCategory, number>();
  for (const e of activity) {
    counts.set(e.category, (counts.get(e.category) ?? 0) + e.entityCount);
  }
  let best: { category: DetectionCategory; count: number } | null = null;
  for (const [category, count] of counts) {
    if (!best || count > best.count) best = { category, count };
  }
  return best;
}

export function activePlatformSummary(settings: UserSettings): {
  active: number;
  total: number;
  labels: string[];
} {
  const ids = Object.keys(PLATFORM_LABELS) as PlatformId[];
  const labels = ids.filter((p) => settings.platforms[p]).map((p) => PLATFORM_LABELS[p]);
  return { active: labels.length, total: ids.length, labels };
}

export function formatActivityTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatActionLabel(action: ActivityEvent["action"]): string {
  if (action === "restored") return "Restored";
  if (action === "manual-review") return "Reviewed";
  return "Auto-redacted";
}
