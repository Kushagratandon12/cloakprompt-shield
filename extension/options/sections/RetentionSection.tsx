import { useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { downloadSettingsJson, estimateLocalStorageBytes } from "../../ui/api";
import { SectionHeader, ShieldButton, ShieldCard, ShieldInput, ShieldToggle } from "../../ui/shield-ui";
import type { SectionProps } from "../OptionsApp";

const PRESETS: { label: string; hours: number }[] = [
  { label: "1h", hours: 1 },
  { label: "12h", hours: 12 },
  { label: "24h", hours: 24 },
  { label: "7d", hours: 168 },
  { label: "Clear on close", hours: 0 },
];

const STORAGE_QUOTA_BYTES = 10 * 1024 * 1024;

export function RetentionSection({ settings, onChange }: SectionProps) {
  const [bytes, setBytes] = useState(0);

  useEffect(() => {
    void estimateLocalStorageBytes().then(setBytes);
  }, [settings]);

  const pct = Math.min(100, (bytes / STORAGE_QUOTA_BYTES) * 100);
  const pctLabel = pct < 1 ? "< 1% used" : `${Math.round(pct)}% used`;

  return (
    <>
      <SectionHeader
        title="Retention & Storage"
        subtitle="Control how long placeholder mappings live in this browser."
      />

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
        <ShieldCard title="Mapping lifetime" subtitle="How long placeholders can be restored in replies.">
          <div className="space-y-5">
            <div className="shield-segmented" role="radiogroup" aria-label="Mapping lifetime">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  role="radio"
                  aria-checked={settings.retentionHours === p.hours}
                  className="shield-segment"
                  data-active={settings.retentionHours === p.hours ? "true" : "false"}
                  onClick={() => onChange({ ...settings, retentionHours: p.hours })}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <label className="flex items-center justify-between gap-3">
              <span className="shield-field-label">Custom duration</span>
              <span className="flex items-center gap-2">
                <ShieldInput
                  type="number"
                  min={0}
                  max={168}
                  className="!w-20 text-right tabular-nums"
                  value={settings.retentionHours}
                  onChange={(e) => onChange({ ...settings, retentionHours: Number(e.target.value) || 0 })}
                />
                <span className="text-sm text-fg-muted">hours</span>
              </span>
            </label>
            <div className="shield-divider pt-5">
              <ShieldToggle
                label="Auto-clear activity on expiry"
                helper="Remove activity history together with expired mappings."
                on={settings.clearActivityOnTtl}
                onChange={(clearActivityOnTtl) => onChange({ ...settings, clearActivityOnTtl })}
              />
            </div>
          </div>
        </ShieldCard>

        <ShieldCard title="Local storage" subtitle="Extension data kept in this browser only.">
          <div className="space-y-5">
            <div>
              <div className="mb-2.5 flex items-baseline justify-between tabular-nums">
                <span className="font-mono text-2xl font-semibold tracking-tight text-fg">
                  {(bytes / 1024).toFixed(1)}
                  <span className="ml-1 text-sm font-medium text-fg-muted">KB</span>
                </span>
                <span className="text-xs text-fg-muted">{pctLabel}</span>
              </div>
              <div
                className="shield-progress-track"
                role="progressbar"
                aria-valuenow={Math.round(pct)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="shield-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="shield-divider flex flex-wrap gap-2 pt-5">
              <ShieldButton variant="secondary" onClick={() => downloadSettingsJson(settings)}>
                <Download size={15} strokeWidth={2} aria-hidden />
                Export settings
              </ShieldButton>
              <ShieldButton variant="danger" onClick={() => onChange({ ...settings, retentionHours: 0 })}>
                <Trash2 size={15} strokeWidth={2} aria-hidden />
                Clear cached mappings
              </ShieldButton>
            </div>
          </div>
        </ShieldCard>
      </div>
    </>
  );
}
