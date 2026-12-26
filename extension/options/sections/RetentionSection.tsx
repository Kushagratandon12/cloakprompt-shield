import { useEffect, useState } from "react";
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
        <ShieldCard title="Mapping lifetime">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <ShieldButton
                  key={p.label}
                  variant={settings.retentionHours === p.hours ? "primary" : "secondary"}
                  className="shield-btn-sm"
                  onClick={() => onChange({ ...settings, retentionHours: p.hours })}
                >
                  {p.label}
                </ShieldButton>
              ))}
            </div>
            <label className="flex items-center gap-3">
              <span className="shield-helper">Custom hours</span>
              <ShieldInput
                type="number"
                min={0}
                max={168}
                className="!w-24"
                value={settings.retentionHours}
                onChange={(e) => onChange({ ...settings, retentionHours: Number(e.target.value) || 0 })}
              />
            </label>
            <ShieldToggle
              label="Auto-clear activity on expiry"
              helper="Remove activity history together with expired mappings."
              on={settings.clearActivityOnTtl}
              onChange={(clearActivityOnTtl) => onChange({ ...settings, clearActivityOnTtl })}
            />
          </div>
        </ShieldCard>

        <ShieldCard title="Local storage">
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-baseline justify-between text-xs tabular-nums">
                <span className="text-slate-200">{(bytes / 1024).toFixed(1)} KB</span>
                <span className="text-slate-400">{pctLabel}</span>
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
              <p className="shield-helper mt-2">Extension storage in this browser only</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ShieldButton variant="secondary" onClick={() => downloadSettingsJson(settings)}>
                Export settings (.json)
              </ShieldButton>
              <ShieldButton variant="danger" onClick={() => onChange({ ...settings, retentionHours: 0 })}>
                Clear cached mappings
              </ShieldButton>
            </div>
          </div>
        </ShieldCard>
      </div>
    </>
  );
}
