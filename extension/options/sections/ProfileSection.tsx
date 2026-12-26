import type { UserProfile } from "@cloakprompt/shared";
import { Check } from "lucide-react";
import { SectionHeader, ShieldCard, ShieldInput } from "../../ui/shield-ui";
import type { SectionProps } from "../OptionsApp";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function ProfileSection({ settings, onChange, saved }: SectionProps & { saved: boolean }) {
  const profile = settings.profile;
  const set = (key: keyof UserProfile, value: string) =>
    onChange({ ...settings, profile: { ...profile, [key]: value } });

  return (
    <>
    <SectionHeader
      title="Profile"
      subtitle="Optional details saved only in this browser. Never sent to servers or AI platforms."
    />
    <ShieldCard
      title="Your details"
      headerRight={
        saved ? (
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Check size={12} strokeWidth={2} className="text-semantic-blue" aria-hidden />
            Saved locally
          </span>
        ) : (
          <span className="text-xs text-slate-500">Unsaved changes</span>
        )
      }
    >
      <div className="mb-5 flex items-center gap-3 border-b border-white/[0.06] pb-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-sm font-semibold tracking-wide text-slate-100">
          {initials(profile.displayName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-100">
            {profile.displayName.trim() || "Your name"}
          </p>
          <p className="truncate text-xs text-slate-400">
            {[profile.role, profile.organization].filter((v) => v.trim()).join(" · ") ||
              "Add a role and organization below"}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="shield-field-label mb-1 block">Display name</span>
          <ShieldInput
            value={profile.displayName}
            onChange={(e) => set("displayName", e.target.value)}
            placeholder="Your name"
          />
        </label>
        <label className="block">
          <span className="shield-field-label mb-1 block">Email</span>
          <ShieldInput
            type="email"
            value={profile.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className="block">
          <span className="shield-field-label mb-1 block">Organization</span>
          <ShieldInput
            value={profile.organization}
            onChange={(e) => set("organization", e.target.value)}
            placeholder="Team or company"
          />
        </label>
        <label className="block">
          <span className="shield-field-label mb-1 block">Role</span>
          <ShieldInput
            value={profile.role}
            onChange={(e) => set("role", e.target.value)}
            placeholder="e.g. Security engineer"
          />
        </label>
      </div>
    </ShieldCard>
    </>
  );
}