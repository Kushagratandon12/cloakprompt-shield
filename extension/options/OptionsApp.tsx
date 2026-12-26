import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Database,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";
import { DEFAULT_SETTINGS, EXTENSION_NAME, type UserSettings } from "@cloakprompt/shared";
import { ext } from "../lib/extension-api";
import { sessionGet, sessionRemove } from "../lib/session-storage";
import { fetchSettings, updateSettings } from "../ui/api";
import { BrandMark } from "../ui/icons";
import { ThemeSync } from "../ui/ThemeSync";
import { ShieldButton } from "../ui/shield-ui";
import { CustomRulesSection } from "./sections/CustomRulesSection";
import { OverviewSection } from "./sections/OverviewSection";
import { ProfileSection } from "./sections/ProfileSection";
import { ProtectionSection } from "./sections/ProtectionSection";
import { RetentionSection } from "./sections/RetentionSection";

type TabId = "overview" | "protection" | "rules" | "retention" | "profile";

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "protection", label: "Protection", icon: ShieldCheck },
  { id: "rules", label: "Custom Rules", icon: Code2 },
  { id: "retention", label: "Retention & Storage", icon: Database },
  { id: "profile", label: "Profile", icon: User },
];

const EXTENSION_VERSION = ext.runtime.getManifest().version;
const PENDING_OPTIONS_TAB = "cps_pending_options_tab";

export interface SectionProps {
  settings: UserSettings;
  onChange: (next: UserSettings) => void;
}

function tabFromHash(): TabId {
  const id = window.location.hash.slice(1);
  return TABS.some((t) => t.id === id) ? (id as TabId) : "overview";
}

export function OptionsApp() {
  const [tab, setTabState] = useState<TabId>(tabFromHash);
  const setTab = (id: TabId) => {
    window.history.replaceState(null, "", `#${id}`);
    setTabState(id);
  };
  useEffect(() => {
    if (window.location.hash.length > 1) return;
    void sessionGet(PENDING_OPTIONS_TAB).then((data) => {
      const pending = data[PENDING_OPTIONS_TAB] as TabId | undefined;
      if (pending && TABS.some((t) => t.id === pending)) {
        setTab(pending);
      }
      void sessionRemove(PENDING_OPTIONS_TAB);
    });
  }, []);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saved, setSaved] = useState<UserSettings | null>(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    void fetchSettings().then((s) => {
      setSettings(s);
      setSaved(s);
    });
  }, []);

  if (!settings) {
    return <p className="p-8 text-sm text-semantic-muted">Loading settings…</p>;
  }

  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);

  const save = async () => {
    const next = await updateSettings(settings);
    setSettings(next);
    setSaved(next);
    setToast(true);
    window.setTimeout(() => setToast(false), 2200);
  };

  const props: SectionProps = { settings, onChange: setSettings };

  return (
    <div className="shield-settings-shell">
      <ThemeSync appearance={settings.appearance ?? "system"} />
      <aside className="shield-sidebar">
        <div className="mb-7 flex items-center gap-3 px-2">
          <BrandMark size={34} glow />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-fg">{EXTENSION_NAME}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-fg-muted">
              <span className="shield-pulse-dot" aria-hidden />
              Local-only protection
            </p>
          </div>
        </div>

        <p className="shield-eyebrow mb-2 px-3">Settings</p>
        <nav className="flex flex-col gap-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="shield-nav-item"
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
            >
              <t.icon size={16} strokeWidth={1.75} aria-hidden />
              {t.label}
            </button>
          ))}
        </nav>

        <div className="shield-sidebar-footer mt-auto flex items-center gap-2 px-2 pt-4 text-xs">
          <Lock size={13} strokeWidth={2} aria-hidden />
          <span className="truncate">Stays in this browser</span>
          <span className="ml-auto rounded-md bg-fg/[0.05] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-fg-subtle">
            v{EXTENSION_VERSION}
          </span>
        </div>
      </aside>

      <main className={`shield-main ${dirty || toast ? "pb-28" : ""}`}>
        <div className="shield-main-inner">
          {tab === "overview" ? <OverviewSection settings={settings} /> : null}
          {tab === "protection" ? <ProtectionSection {...props} /> : null}
          {tab === "rules" ? <CustomRulesSection {...props} /> : null}
          {tab === "retention" ? <RetentionSection {...props} /> : null}
          {tab === "profile" ? (
            <ProfileSection
              {...props}
              saved={JSON.stringify(settings.profile) === JSON.stringify(saved?.profile)}
              onPersisted={(next) => {
                setSettings(next);
                setSaved(next);
              }}
            />
          ) : null}
        </div>
      </main>

      {dirty || toast ? (
        <div className="shield-save-bar">
          {toast ? (
            <span className="mr-auto inline-flex items-center gap-2 text-sm font-medium text-success-text">
              <CheckCircle2 size={16} strokeWidth={2} aria-hidden />
              Changes saved locally
            </span>
          ) : (
            <span className="mr-auto inline-flex items-center gap-2 text-sm font-medium text-fg-2">
              <span className="h-2 w-2 rounded-full bg-warn" aria-hidden />
              You have unsaved changes
            </span>
          )}
          <ShieldButton
            variant="ghost"
            className="shield-btn-sm"
            onClick={() => setSettings({ ...DEFAULT_SETTINGS, appearance: settings.appearance })}
          >
            Reset to defaults
          </ShieldButton>
          <ShieldButton className="shield-btn-sm" onClick={() => void save()} disabled={!dirty}>
            Save changes
          </ShieldButton>
        </div>
      ) : null}
    </div>
  );
}
