import type { UserProfile, UserSettings } from "@cloakprompt/shared";
import { Check, Lock, User } from "lucide-react";
import { SectionHeader, ShieldCard, ShieldInput } from "../../ui/shield-ui";
import type { SectionProps } from "../OptionsApp";
import { AboutCreatorCard } from "./AboutCreatorCard";
import { AppearanceSection } from "./AppearanceSection";

function displayInitials(name: string): string | null {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return null;
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function ProfileSection({
  settings,
  onChange,
  saved,
  onPersisted,
}: SectionProps & { saved: boolean; onPersisted?: (next: UserSettings) => void }) {
  const profile = settings.profile;
  const avatarInitials = displayInitials(profile.displayName);
  const set = (key: keyof UserProfile, value: string) =>
    onChange({ ...settings, profile: { ...profile, [key]: value } });

  return (
    <>
    <SectionHeader
      title="Profile"
      subtitle="Your local details plus attribution for CloakPrompt Shield and the original CLI project."
    />
    <ShieldCard
      title="Your details"
      headerRight={
        saved ? (
          <span className="shield-pill border-success/25 bg-success/10 text-success-text">
            <Check size={12} strokeWidth={2.5} aria-hidden />
            Saved locally
          </span>
        ) : (
          <span className="shield-pill shield-pill-paused">Unsaved changes</span>
        )
      }
    >
      <div className="mb-6 flex items-center gap-3.5 rounded-xl border border-line bg-raised p-3.5">
        <span className="shield-avatar h-12 w-12 text-sm tracking-wide">
          {avatarInitials ? (
            avatarInitials
          ) : (
            <User size={20} strokeWidth={1.75} className="text-fg-subtle" aria-hidden />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg">
            {profile.displayName.trim() || "Your name"}
          </p>
          <p className="truncate text-xs text-fg-muted">
            {[profile.role, profile.organization].filter((v) => v.trim()).join(" · ") ||
              "Add a role and organization below"}
          </p>
        </div>
        <span className="hidden items-center gap-1.5 text-[11px] text-fg-subtle sm:inline-flex">
          <Lock size={12} strokeWidth={2} aria-hidden />
          Stored in this browser only
        </span>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        <label className="block">
          <span className="shield-field-label mb-1.5 block">Display name</span>
          <ShieldInput
            value={profile.displayName}
            onChange={(e) => set("displayName", e.target.value)}
            placeholder="Your name"
          />
        </label>
        <label className="block">
          <span className="shield-field-label mb-1.5 block">Email</span>
          <ShieldInput
            type="email"
            value={profile.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className="block">
          <span className="shield-field-label mb-1.5 block">Organization</span>
          <ShieldInput
            value={profile.organization}
            onChange={(e) => set("organization", e.target.value)}
            placeholder="Team or company"
          />
        </label>
        <label className="block">
          <span className="shield-field-label mb-1.5 block">Role</span>
          <ShieldInput
            value={profile.role}
            onChange={(e) => set("role", e.target.value)}
            placeholder="e.g. Security engineer"
          />
        </label>
      </div>
    </ShieldCard>

    <AppearanceSection settings={settings} onChange={onChange} onPersisted={onPersisted} />

    <AboutCreatorCard />
    </>
  );
}