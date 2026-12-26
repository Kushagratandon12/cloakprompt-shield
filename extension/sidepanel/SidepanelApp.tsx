import { useEffect, useState } from "react";
import type { ActivityEvent, ProtectionStats } from "@cloakprompt/shared";
import type { AppearanceMode } from "@cloakprompt/shared";
import { fetchActivity, fetchSettings, fetchStats } from "../ui/api";
import { ThemeSync } from "../ui/ThemeSync";
import { Lock, ScanSearch } from "lucide-react";
import { BrandMark } from "../ui/icons";

export function SidepanelApp() {
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [stats, setStats] = useState<ProtectionStats | null>(null);
  const [appearance, setAppearance] = useState<AppearanceMode>("system");

  useEffect(() => {
    Promise.all([fetchActivity(30), fetchStats(), fetchSettings()]).then(([events, st, settings]) => {
      setActivity(events);
      setStats(st);
      setAppearance(settings.appearance ?? "system");
    });
  }, []);

  return (
    <div className="p-4">
      <ThemeSync appearance={appearance} />
      <header className="mb-6 flex items-center gap-3">
        <BrandMark size={28} glow />
        <div>
          <p className="shield-eyebrow">CloakPrompt Shield</p>
          <h1 className="text-lg font-semibold tracking-tight text-fg">Security activity</h1>
          <p className="text-sm text-semantic-muted">No raw prompt content is stored.</p>
        </div>
      </header>

      {stats ? <StatsGrid stats={stats} /> : null}

      <ul className="space-y-2">
        {activity.map((event) => (
          <li key={event.id} className="shield-card !p-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-mono text-xs text-semantic-blue">{event.placeholder}</span>
              <span className="shrink-0 text-xs text-semantic-muted">
                {new Date(event.timestamp).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-semantic-muted">
              {event.platform} · {event.category}
            </p>
          </li>
        ))}
        {activity.length === 0 ? (
          <li className="text-sm text-semantic-muted">No redaction events yet.</li>
        ) : null}
      </ul>
    </div>
  );
}

function StatsGrid({ stats }: { stats: ProtectionStats }) {
  return (
    <div className="mb-4 grid grid-cols-3 gap-2">
      <div className="shield-stat-card text-center">
        <ScanSearch size={16} strokeWidth={1.75} className="mx-auto mb-1 text-fg-subtle" />
        <p className="text-xs text-semantic-muted">Detected</p>
        <p className="shield-stat-value text-xl">{stats.entitiesDetected}</p>
      </div>
      <div className="shield-stat-card text-center">
        <Lock size={16} strokeWidth={1.75} className="mx-auto mb-1 text-fg-subtle" />
        <p className="text-xs text-semantic-muted">Redactions</p>
        <p className="shield-stat-value text-xl">{stats.redactionsPerformed}</p>
      </div>
      <div className="shield-stat-card text-center">
        <BrandMark size={16} className="mx-auto mb-1" />
        <p className="text-xs text-semantic-muted">Protected sends</p>
        <p className="shield-stat-value text-xl">{stats.submissionsProtected}</p>
      </div>
    </div>
  );
}