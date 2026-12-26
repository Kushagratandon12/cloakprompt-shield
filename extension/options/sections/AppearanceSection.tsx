import type { AppearanceMode, UserSettings } from "@cloakprompt/shared";
import { Check, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { updateSettings } from "../../ui/api";
import { ShieldCard } from "../../ui/shield-ui";
import { applyAppearanceMode } from "../../ui/theme";
import type { SectionProps } from "../OptionsApp";

const MODES: { id: AppearanceMode; label: string; icon: LucideIcon }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

const PREVIEW = {
  light: { bg: "#F6F7FA", sidebar: "#FFFFFF", card: "#FFFFFF", line: "#E7EAF0", bar: "#D4D9E2" },
  dark: { bg: "#090C12", sidebar: "#0C0F16", card: "#11151E", line: "#232937", bar: "#373F52" },
} as const;

function MiniWindow({ tone }: { tone: keyof typeof PREVIEW }) {
  const c = PREVIEW[tone];
  return (
    <div className="flex h-full w-full" style={{ background: c.bg }}>
      <div className="w-1/4 border-r p-1.5" style={{ background: c.sidebar, borderColor: c.line }}>
        <div className="mb-1 h-1.5 w-3/4 rounded-full bg-[#3B82F6]" />
        <div className="mb-1 h-1 w-full rounded-full" style={{ background: c.bar }} />
        <div className="h-1 w-2/3 rounded-full" style={{ background: c.bar }} />
      </div>
      <div className="flex-1 p-1.5">
        <div className="h-full rounded border p-1.5" style={{ background: c.card, borderColor: c.line }}>
          <div className="mb-1 h-1.5 w-1/2 rounded-full" style={{ background: c.bar }} />
          <div className="flex items-center justify-between">
            <div className="h-1 w-2/3 rounded-full" style={{ background: c.bar }} />
            <div className="h-2 w-3.5 rounded-full bg-[#3B82F6]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Preview({ mode }: { mode: AppearanceMode }) {
  if (mode === "system") {
    return (
      <div className="shield-theme-preview border-line">
        <div className="absolute inset-0" style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}>
          <MiniWindow tone="light" />
        </div>
        <div className="absolute inset-0" style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}>
          <MiniWindow tone="dark" />
        </div>
      </div>
    );
  }
  return (
    <div className="shield-theme-preview border-line">
      <MiniWindow tone={mode} />
    </div>
  );
}

export function AppearanceSection({
  settings,
  onChange,
  onPersisted,
}: SectionProps & { onPersisted?: (next: UserSettings) => void }) {
  const mode = settings.appearance ?? "system";

  const pick = (next: AppearanceMode) => {
    applyAppearanceMode(next, true);
    void updateSettings({ appearance: next }).then((updated) => {
      onChange(updated);
      onPersisted?.(updated);
    });
  };

  return (
    <ShieldCard
      title="Appearance"
      subtitle="Applies to the popup, settings, and side panel. Saved instantly."
    >
      <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Color theme">
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              className="shield-theme-option"
              data-active={active ? "true" : "false"}
              onClick={() => pick(id)}
            >
              <Preview mode={id} />
              <span className="flex items-center justify-between px-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <Icon size={14} strokeWidth={2} aria-hidden />
                  {label}
                </span>
                {active ? (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white">
                    <Check size={10} strokeWidth={3} aria-hidden />
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </ShieldCard>
  );
}
