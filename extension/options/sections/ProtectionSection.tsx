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

      <ShieldCard title="Protection & Approval">
        <div className="space-y-5">
          <ShieldToggle
            label="Enable protection"
            helper="Scan and redact sensitive data before prompts leave your browser."
            on={settings.protectionEnabled}
            onChange={(protectionEnabled) => onChange({ ...settings, protectionEnabled })}
          />
          <label className="block">
            <span className="shield-field-label mb-2 block">Approval mode</span>
            <ShieldSelect
              className="w-60"
              value={settings.approvalMode}
              onChange={(e) =>
                onChange({ ...settings, approvalMode: e.target.value as UserSettings["approvalMode"] })
              }
            >
              <option value="manual">Manual review</option>
              <option value="automatic">Auto-redact</option>
            </ShieldSelect>
          </label>
        </div>
      </ShieldCard>

      <ShieldCard
        title="Detection categories"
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
                <span className="ml-1.5 font-normal tabular-nums text-slate-500">
                  · {group.categories.length}
                </span>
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
