import { DEFAULT_SETTINGS, type DetectionCategory, type UserSettings } from "@cloakprompt/shared";
import { CATEGORY_GROUPS, formatCategoryLabel } from "../../ui/category-styles";
import {
  SectionHeader,
  ShieldButton,
  ShieldCard,
  ShieldCategoryToggle,
  ShieldSelect,
  ShieldToggle,
} from "../../ui/shield-ui";
import type { SectionProps } from "../OptionsApp";

export function ProtectionSection({ settings, onChange }: SectionProps) {
  const toggleCategory = (category: DetectionCategory, on: boolean) => {
    const enabled = new Set(settings.enabledCategories);
    if (on) enabled.add(category);
    else enabled.delete(category);
    onChange({ ...settings, enabledCategories: [...enabled] });
  };

  return (
    <>
      <SectionHeader
        title="Protection"
        subtitle="Choose how prompts are reviewed and which kinds of data get detected."
      />

      <ShieldCard title="Protection & approval">
        <div className="divide-y divide-line">
          <div className="pb-5">
            <ShieldToggle
              label="Enable protection"
              helper="Scan and redact sensitive data before prompts leave your browser."
              on={settings.protectionEnabled}
              onChange={(protectionEnabled) => onChange({ ...settings, protectionEnabled })}
            />
          </div>
          <div className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="shield-field-label">Approval mode</p>
              <p className="shield-helper mt-0.5">
                Review each redaction before sending, or redact automatically.
              </p>
            </div>
            <ShieldSelect
              className="w-full sm:w-52"
              value={settings.approvalMode}
              aria-label="Approval mode"
              onChange={(e) =>
                onChange({ ...settings, approvalMode: e.target.value as UserSettings["approvalMode"] })
              }
            >
              <option value="manual">Manual review</option>
              <option value="automatic">Auto-redact</option>
            </ShieldSelect>
          </div>
        </div>
      </ShieldCard>

      <ShieldCard
        title="Detection categories"
        subtitle={`${settings.enabledCategories.filter((c) => c !== "CUSTOM").length} of ${CATEGORY_GROUPS.reduce((n, g) => n + g.categories.length, 0)} enabled`}
        headerRight={
          <ShieldButton
            variant="ghost"
            className="shield-btn-sm"
            onClick={() =>
              onChange({ ...settings, enabledCategories: [...DEFAULT_SETTINGS.enabledCategories] })
            }
          >
            Reset defaults
          </ShieldButton>
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORY_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="shield-category-group-title">
                {group.title}
                <span className="ml-1.5 tabular-nums opacity-70">{group.categories.length}</span>
              </p>
              <div className="space-y-2">
                {group.categories.map((category) => (
                  <ShieldCategoryToggle
                    key={category}
                    category={category}
                    label={formatCategoryLabel(category)}
                    on={settings.enabledCategories.includes(category)}
                    onChange={(on) => toggleCategory(category, on)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </ShieldCard>
    </>
  );
}
