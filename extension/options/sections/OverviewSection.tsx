import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Globe, Shield, ShieldCheck, Tag, type LucideIcon } from "lucide-react";
import type { ActivityEvent, ProtectionStats, UserSettings } from "@cloakprompt/shared";
import { clearActivityHistory, fetchActivity, fetchStats } from "../../ui/api";
import { formatCategoryLabel } from "../../ui/category-styles";
import { CategoryBadge, SectionHeader } from "../../ui/shield-ui";
import {
  activePlatformSummary,
  entitiesLast7Days,
  formatActionLabel,
  formatActivityTime,
  PLATFORM_LABELS,
  topCategory,
  trendPill7d,
} from "../dashboard-stats";

const ACTION_TONE: Record<string, string> = {
  Restored: "border-success/25 bg-success/10 text-success-text",
  Reviewed: "border-line-strong bg-fg/[0.04] text-fg-2",
  "Auto-redacted": "border-accent/25 bg-accent/10 text-accent-text",
};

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

      <div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Total redactions" caption="All time" icon={Shield}>
            <p className="shield-kpi-value">{stats?.redactionsPerformed ?? 0}</p>
          </KpiCard>

          <KpiCard label="Entities caught (7 days)" caption={trendPill7d(activity)} icon={AlertTriangle}>
            <p className="shield-kpi-value">{entitiesLast7Days(activity)}</p>
          </KpiCard>

          <KpiCard
            label="Most redacted category"
            caption={top ? `${top.count} times` : "No data yet"}
            icon={Tag}
          >
            {top ? (
              <span className="inline-flex [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-sm [&>span]:!font-semibold">
                <CategoryBadge category={top.category}>{formatCategoryLabel(top.category)}</CategoryBadge>
              </span>
            ) : (
              <p className="shield-kpi-value text-fg-subtle">—</p>
            )}
          </KpiCard>

          <KpiCard
            label="Active platforms"
            caption={platforms.labels.join(", ") || "None enabled"}
            icon={Globe}
          >
            <p className="shield-kpi-value flex items-center gap-2.5">
              {platforms.active > 0 ? <span className="shield-live-dot" aria-hidden /> : null}
              {platforms.active} / {platforms.total}
            </p>
          </KpiCard>
        </div>

        <section className="shield-surface mt-6 rounded-xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="shield-card-title">Recent activity</h2>
            {activity.length > 0 ? (
              <button
                type="button"
                className="text-xs font-medium text-fg-muted transition-colors hover:text-fg"
                onClick={() => void clearActivityHistory().then(load)}
              >
                Clear history
              </button>
            ) : null}
          </div>

          {activity.length === 0 ? (
            <div className="shield-empty">
              <span className="shield-kpi-icon mb-3">
                <ShieldCheck size={18} strokeWidth={1.75} aria-hidden />
              </span>
              <p className="text-sm font-medium text-fg">No redactions recorded yet</p>
              <p className="mt-1 max-w-sm text-xs text-fg-muted">
                Sensitive data caught in ChatGPT, Gemini, or Claude will appear here without exposing raw
                values.
              </p>
            </div>
          ) : (
            <ul>
              {activity.slice(0, 5).map((e) => {
                const action = formatActionLabel(e.action);
                return (
                  <li key={e.id} className="shield-activity-row">
                    <span className="tabular-nums text-fg-muted">{formatActivityTime(e.timestamp)}</span>
                    <span className="font-medium text-fg-2">{PLATFORM_LABELS[e.platform]}</span>
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CategoryBadge category={e.category}>{formatCategoryLabel(e.category)}</CategoryBadge>
                      <code className="truncate rounded-md border border-line bg-fg/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-fg-2">
                        {e.placeholder}
                      </code>
                    </span>
                    <span className="flex justify-end">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${ACTION_TONE[action] ?? ACTION_TONE.Reviewed}`}
                      >
                        {action}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function KpiCard({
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
    <div className="shield-kpi-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium leading-snug text-fg-muted">{label}</p>
        <span className="shield-kpi-icon">
          <Icon size={16} strokeWidth={1.75} aria-hidden />
        </span>
      </div>
      <div className="space-y-1.5">
        {children}
        <p className="truncate text-xs tabular-nums text-fg-muted">{caption}</p>
      </div>
    </div>
  );
}
