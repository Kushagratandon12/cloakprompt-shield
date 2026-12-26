import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Globe, Shield, ShieldCheck, Tag, type LucideIcon } from "lucide-react";
import type { ActivityEvent, ProtectionStats, UserSettings } from "@cloakprompt/shared";
import { clearActivityHistory, fetchActivity, fetchStats } from "../../ui/api";
import { formatCategoryLabel } from "../../ui/category-styles";
import { CategoryBadge, SectionHeader, ShieldButton } from "../../ui/shield-ui";
import {
  activePlatformSummary,
  entitiesLast7Days,
  formatActionLabel,
  formatActivityTime,
  PLATFORM_LABELS,
  topCategory,
  trendPill7d,
} from "../dashboard-stats";

export function OverviewSection({ settings }: { settings: UserSettings }) {
  const [stats, setStats] = useState<ProtectionStats | null>(null);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);

  const load = useCallback(() => {
    void Promise.all([fetchStats(), fetchActivity(50)]).then(([st, ev]) => {
      setStats(st);
      setActivity(ev);
    });
  }, []);

  useEffect(load, [load]);

  const top = topCategory(activity);
  const platforms = activePlatformSummary(settings);

  return (
    <>
      <SectionHeader
        title="Overview"
        subtitle="Protection and monitoring for this browser. Raw secret values are never shown."
      />

      <div className="shield-stat-strip">
        <StatTile label="Total redactions" caption="All time" icon={Shield}>
          <p className="shield-stat-value">{stats?.redactionsPerformed ?? 0}</p>
        </StatTile>
        <StatTile label="Entities caught (7 days)" caption={trendPill7d(activity)} icon={AlertTriangle}>
          <p className="shield-stat-value">{entitiesLast7Days(activity)}</p>
        </StatTile>
        <StatTile
          label="Most redacted category"
          caption={top ? `${top.count} times` : "No data yet"}
          icon={Tag}
        >
          {top ? (
            <div className="mt-1">
              <CategoryBadge category={top.category}>{formatCategoryLabel(top.category)}</CategoryBadge>
            </div>
          ) : (
            <p className="shield-stat-value text-semantic-muted">—</p>
          )}
        </StatTile>
        <StatTile
          label="Active platforms"
          caption={platforms.labels.join(", ") || "None enabled"}
          icon={Globe}
        >
          <p className="shield-stat-value flex items-center gap-2">
            {platforms.active > 0 ? <span className="shield-pulse-dot" /> : null}
            {platforms.active} / {platforms.total}
          </p>
        </StatTile>
      </div>

      <section className="shield-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="shield-card-title">Recent activity</h2>
          {activity.length > 0 ? (
            <ShieldButton
              variant="ghost"
              className="shield-btn-sm"
              onClick={() => void clearActivityHistory().then(load)}
            >
              Clear history
            </ShieldButton>
          ) : null}
        </div>
        {activity.length === 0 ? (
          <div className="shield-empty">
            <span className="shield-icon-badge mb-3 h-10 w-10">
              <ShieldCheck size={18} strokeWidth={1.75} aria-hidden />
            </span>
            <p className="text-sm font-medium text-fg">No redactions recorded yet</p>
            <p className="mt-1 max-w-sm text-xs text-fg-muted">
              Sensitive data caught in ChatGPT, Gemini, or Claude will appear here without exposing raw
              values.
            </p>
          </div>
        ) : (
          <div>
            {activity.slice(0, 5).map((e) => (
              <div key={e.id} className="shield-activity-row">
                <span className="text-semantic-muted">{formatActivityTime(e.timestamp)}</span>
                <span className="font-medium text-fg-2">{PLATFORM_LABELS[e.platform]}</span>
                <span className="flex min-w-0 items-center gap-3">
                  <CategoryBadge category={e.category}>{formatCategoryLabel(e.category)}</CategoryBadge>
                  <code className="truncate font-mono text-fg-2">{e.placeholder}</code>
                </span>
                <span className="text-right text-semantic-muted">{formatActionLabel(e.action)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function StatTile({
  label,
  caption,
  icon: Icon,
  children,
}: {
  label: string;
  caption: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="shield-stat-tile">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-fg-muted">{label}</p>
        <span className="shield-icon-badge -mr-1 -mt-1">
          <Icon size={16} strokeWidth={1.75} aria-hidden />
        </span>
      </div>
      {children}
      <p className="shield-stat-caption truncate">{caption}</p>
    </div>
  );
}
