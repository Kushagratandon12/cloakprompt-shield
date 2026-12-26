import { useEffect, useState, type ReactNode } from "react";
import { Lock, Pause, Play, ScanSearch, Settings } from "lucide-react";
import {
  EXTENSION_NAME,
  PROTECTED_PLATFORM_HOSTS,
  type PlatformId,
  type ProtectionStats,
  type UserSettings,
} from "@cloakprompt/shared";
import { ext } from "../lib/extension-api";
import { sessionSet } from "../lib/session-storage";
import { ThemeSync } from "../ui/ThemeSync";
import { fetchSettings, fetchStats, updateSettings } from "../ui/api";
import { BrandMark, PLATFORM_MARKS } from "../ui/icons";
import { ShieldButton, Switch } from "../ui/shield-ui";

const PLATFORM_LABELS: Record<PlatformId, string> = {
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  claude: "Claude",
};

const PLATFORMS = Object.keys(PLATFORM_LABELS) as PlatformId[];

function platformForUrl(url: string | undefined): PlatformId | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname;
    return PLATFORMS.find((p) => PROTECTED_PLATFORM_HOSTS[p].includes(host)) ?? null;
  } catch {
    return null;
  }
}

const PENDING_OPTIONS_TAB = "cps_pending_options_tab";

function openDashboard(tab: "overview") {
  const open = () => {
    ext.runtime.openOptionsPage();
    window.close();
  };
  void sessionSet({ [PENDING_OPTIONS_TAB]: tab }).then(open).catch(open);
}

export function PopupApp() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [stats, setStats] = useState<ProtectionStats | null>(null);
  const [activePlatform, setActivePlatform] = useState<PlatformId | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchSettings(), fetchStats()])
      .then(([s, st]) => {
        setSettings(s);
        setStats(st);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Failed to load."));
    void ext.tabs
      .query({ active: true, currentWindow: true })
      .then(([tab]) => setActivePlatform(platformForUrl(tab?.url)));
  }, []);

  const toggleProtection = async () => {
    if (!settings) return;
    setSettings(await updateSettings({ protectionEnabled: !settings.protectionEnabled }));
  };

  const togglePlatform = async (platform: PlatformId, on: boolean) => {
    if (!settings) return;
    setSettings(await updateSettings({ platforms: { ...settings.platforms, [platform]: on } }));
  };

  if (!settings && !error) {
    return (
      <main className="shield-popup">
        <p className="text-sm text-fg-muted">Loading…</p>
      </main>
    );
  }

  const protectedOn = settings?.protectionEnabled ?? false;
  const detected = stats?.entitiesDetected ?? 0;
  const redacted = stats?.redactionsPerformed ?? 0;

  return (
    <main className="shield-popup">
      {settings ? <ThemeSync appearance={settings.appearance ?? "system"} /> : null}
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <BrandMark
            size={32}
            glow={protectedOn}
            className={protectedOn ? "" : "opacity-70 saturate-[0.85]"}
          />
          <div>
            <p className="shield-eyebrow">Security</p>
            <h1 className="text-sm font-semibold tracking-tight text-fg">{EXTENSION_NAME}</h1>
          </div>
        </div>
        <span className={`shield-pill ${protectedOn ? "shield-pill-protected" : "shield-pill-paused"}`}>
          <span className="shield-pulse-dot" />
          {protectedOn ? "Protected" : "Paused"}
        </span>
      </header>

      {error ? (
        <p className="shield-alert-error mb-4">{error}</p>
      ) : (
        <section className="mb-4 grid grid-cols-2 gap-3">
          <StatCard
            label="Entities Detected"
            value={detected}
            icon={<ScanSearch size={16} strokeWidth={1.75} />}
          />
          <StatCard
            label="Redactions"
            value={redacted}
            icon={<Lock size={16} strokeWidth={1.75} />}
            caption={detected > redacted ? `${detected - redacted} restored / allowed` : undefined}
          />
        </section>
      )}

      <section className="mb-4">
        <h2 className="shield-eyebrow mb-2">Protected platforms</h2>
        <ul className="space-y-2">
          {PLATFORMS.map((platform) => {
            const Mark = PLATFORM_MARKS[platform];
            const on = settings?.platforms[platform] ?? false;
            const isActiveTab = platform === activePlatform;
            return (
              <li key={platform} className="shield-platform-row" data-active-tab={isActiveTab}>
                <div className={`flex min-w-0 flex-1 items-center gap-3 transition-opacity ${on ? "" : "opacity-60"}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-2">
                    <Mark className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium text-fg">
                      {PLATFORM_LABELS[platform]}
                      {isActiveTab ? (
                        <span className="rounded bg-accent/10 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-accent-text">
                          Active tab
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-fg-muted">{PROTECTED_PLATFORM_HOSTS[platform][0]}</p>
                  </div>
                </div>
                <Switch
                  label={`Protect ${PLATFORM_LABELS[platform]}`}
                  on={on}
                  onChange={(next) => void togglePlatform(platform, next)}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="grid grid-cols-2 gap-2">
        <ShieldButton variant="secondary" className="w-full" onClick={() => ext.runtime.openOptionsPage()}>
          <Settings size={16} strokeWidth={1.75} />
          Settings
        </ShieldButton>
        {protectedOn ? (
          <ShieldButton variant="amber" className="w-full" onClick={() => void toggleProtection()}>
            <Pause size={16} strokeWidth={1.75} />
            Pause
          </ShieldButton>
        ) : (
          <ShieldButton variant="primary" className="w-full" onClick={() => void toggleProtection()}>
            <Play size={16} strokeWidth={1.75} />
            Resume
          </ShieldButton>
        )}
      </footer>

      <p className="mt-3 text-center text-[11px] text-fg-subtle">Local-first · No data leaves your browser</p>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
  caption,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  caption?: string;
}) {
  return (
    <button
      type="button"
      className="shield-stat-card flex cursor-pointer flex-col justify-start text-left outline-none transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent/40"
      onClick={() => openDashboard("overview")}
      title="Open Overview"
    >
      <div className="mb-2 flex w-full items-center justify-between text-fg-subtle">
        <p className="text-xs font-medium text-fg-muted">{label}</p>
        {icon}
      </div>
      <p className="shield-stat-value !text-2xl">{value}</p>
      {caption ? <p className="mt-1 text-[11px] tabular-nums text-fg-subtle">{caption}</p> : null}
    </button>
  );
}
