import { useEffect, useState } from "react";
import {
  Code2,
  Database,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";
import { DEFAULT_SETTINGS, EXTENSION_NAME, type UserSettings } from "@cloakprompt/shared";
import { fetchSettings, updateSettings } from "../ui/api";
import { BrandMark } from "../ui/icons";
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

const EXTENSION_VERSION = chrome.runtime.getManifest().version;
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
    void chrome.storage.session.get(PENDING_OPTIONS_TAB).then((data) => {
      const pending = data[PENDING_OPTIONS_TAB] as TabId | undefined;
      if (pending && TABS.some((t) => t.id === pending)) {
        setTab(pending);
      }
      void chrome.storage.session.remove(PENDING_OPTIONS_TAB);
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
      <aside className="shield-sidebar">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <BrandMark size={28} glow />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-50">{EXTENSION_NAME}</p>
            <span className="shield-pill shield-pill-protected mt-1 !px-2 !py-0 text-[10px]">
              Local-only
            </span>
          </div>
        </div>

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

        <div className="mt-auto flex items-center gap-2 border-t border-white/[0.06] px-2 pt-4 text-xs text-slate-400">
          <Lock size={14} strokeWidth={1.75} aria-hidden />
          <span>Local-First Encryption</span>
          <span className="ml-auto font-mono tabular-nums text-slate-600">v{EXTENSION_VERSION}</span>
        </div>
      </aside>

      <main className={`shield-main ${dirty || toast ? "pb-24" : ""}`}>
        <div className="shield-main-inner">
          {tab === "overview" ? <OverviewSection settings={settings} /> : null}
          {tab === "protection" ? <ProtectionSection {...props} /> : null}
          {tab === "rules" ? <CustomRulesSection {...props} /> : null}
          {tab === "retention" ? <RetentionSection {...props} /> : null}
          {tab === "profile" ? (
            <ProfileSection
              {...props}
              saved={JSON.stringify(settings.profile) === JSON.stringify(saved?.profile)}
            />
          ) : null}
        </div>
      </main>

      {dirty || toast ? (
        <div className="shield-save-bar">
          {toast ? (
            <span className="mr-auto text-sm text-semantic-muted">Changes saved locally.</span>
          ) : (
            <span className="mr-auto text-sm text-semantic-muted">You have unsaved changes.</span>
          )}
          <ShieldButton variant="ghost" onClick={() => setSettings({ ...DEFAULT_SETTINGS })}>
            Reset to Defaults
          </ShieldButton>
          <ShieldButton onClick={() => void save()} disabled={!dirty}>
            Save changes
          </ShieldButton>
        </div>
      ) : null}
    </div>
  );
}
