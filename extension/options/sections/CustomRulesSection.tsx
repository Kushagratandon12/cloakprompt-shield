import { useState } from "react";
import { Code2, FlaskConical, Plus, Trash2 } from "lucide-react";
import type { CustomRuleAction, CustomUserRule } from "@cloakprompt/shared";
import { validateUserRegex } from "@cloakprompt/detection-engine";
import {
  SectionHeader,
  ShieldButton,
  ShieldCard,
  ShieldInput,
  ShieldSelect,
  Switch,
} from "../../ui/shield-ui";
import type { SectionProps } from "../OptionsApp";
import { REGEX_EXAMPLES } from "../regex-examples";

export function CustomRulesSection({ settings, onChange }: SectionProps) {
  const [label, setLabel] = useState("");
  const [pattern, setPattern] = useState("");
  const [action, setAction] = useState<CustomRuleAction>("redact");
  const [error, setError] = useState<string | null>(null);
  const [testOpen, setTestOpen] = useState(false);
  const [testSample, setTestSample] = useState("");
  const [testResult, setTestResult] = useState<string | null>(null);

  const addRule = () => {
    if (!pattern.trim()) {
      setError("Enter a regex pattern first.");
      return;
    }
    const validated = validateUserRegex(pattern);
    if (!validated.ok) {
      setError(validated.error);
      return;
    }
    setError(null);
    const rule: CustomUserRule = {
      id: crypto.randomUUID(),
      name: label.trim() || `custom_${settings.customRules.length + 1}`,
      regex: pattern,
      placeholderPrefix: "CUSTOM",
      enabled: true,
      action,
    };
    onChange({ ...settings, customRules: [...settings.customRules, rule] });
    setLabel("");
    setPattern("");
  };

  const runTest = () => {
    try {
      const re = new RegExp(pattern);
      setTestResult(re.test(testSample) ? "Match" : "No match");
    } catch {
      setTestResult("Invalid pattern");
    }
  };

  return (
    <>
    <SectionHeader
      title="Custom Rules"
      subtitle="Add your own regex patterns for internal identifiers. Rules run locally only."
    />
    <ShieldCard
      title="Custom regex rules"
      subtitle={
        settings.customRules.length > 0
          ? `${settings.customRules.filter((r) => r.enabled).length} of ${settings.customRules.length} active`
          : "Match internal IDs, tokens, or hostnames unique to your team."
      }
    >
      <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-12">
        <ShieldInput
          className="md:col-span-3"
          placeholder="Rule label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <ShieldInput
          mono
          className="md:col-span-5"
          placeholder="Regex pattern"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
        />
        <ShieldSelect
          className="md:col-span-2"
          value={action}
          onChange={(e) => setAction(e.target.value as CustomRuleAction)}
        >
          <option value="redact">Redact</option>
          <option value="warn">Warn only</option>
        </ShieldSelect>
        <ShieldButton className="md:col-span-2 !h-10" onClick={addRule}>
          <Plus size={16} strokeWidth={2.25} aria-hidden />
          Add rule
        </ShieldButton>
      </div>
      {error ? <p className="shield-alert-error mb-3">{error}</p> : null}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-fg-subtle">Examples</span>
        {REGEX_EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            className="shield-chip"
            onClick={() => {
              setLabel(ex.name);
              setPattern(ex.regex);
              setError(null);
            }}
          >
            {ex.label}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-line" aria-hidden />
        <button type="button" className="shield-text-btn !text-xs" onClick={() => setTestOpen(!testOpen)}>
          <FlaskConical size={13} strokeWidth={2} aria-hidden />
          {testOpen ? "Hide tester" : "Test pattern"}
        </button>
      </div>

      {testOpen ? (
        <div className="mb-5 flex flex-col gap-2 rounded-xl border border-line bg-raised p-3 sm:flex-row sm:items-center">
          <ShieldInput
            className="flex-1"
            placeholder="Paste sample text to test against the pattern"
            value={testSample}
            onChange={(e) => setTestSample(e.target.value)}
          />
          <ShieldButton variant="secondary" onClick={runTest}>
            Run test
          </ShieldButton>
          {testResult ? (
            <span
              className={`shield-pill ${
                testResult === "Match"
                  ? "border-success/25 bg-success/10 text-success-text"
                  : testResult === "No match"
                    ? "shield-pill-local"
                    : "border-danger/25 bg-danger/10 text-danger-text"
              }`}
            >
              {testResult}
            </span>
          ) : null}
        </div>
      ) : null}

      {settings.customRules.length > 0 ? (
        <table className="shield-rules-table">
          <thead>
            <tr>
              <th className="w-[22%]">Label</th>
              <th>Pattern</th>
              <th className="w-24">Action</th>
              <th className="w-16">Active</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {settings.customRules.map((rule) => (
              <tr key={rule.id} className={rule.enabled ? "" : "opacity-60"}>
                <td className="font-medium text-fg">{rule.name}</td>
                <td>
                  {rule.regex ? (
                    <code className="inline-block max-w-full truncate rounded-md bg-fg/[0.05] px-1.5 py-0.5 font-mono text-xs text-fg-2">
                      {rule.regex}
                    </code>
                  ) : (
                    <span className="text-xs italic text-fg-subtle">Empty pattern</span>
                  )}
                </td>
                <td>
                  <span
                    className={
                      (rule.action ?? "redact") === "warn" ? "shield-badge-amber" : "shield-badge-indigo"
                    }
                  >
                    {(rule.action ?? "redact") === "warn" ? "Warn" : "Redact"}
                  </span>
                </td>
                <td>
                  <Switch
                    label={`Toggle ${rule.name}`}
                    on={rule.enabled}
                    onChange={(enabled) =>
                      onChange({
                        ...settings,
                        customRules: settings.customRules.map((r) =>
                          r.id === rule.id ? { ...r, enabled } : r,
                        ),
                      })
                    }
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="shield-icon-btn"
                    aria-label={`Delete ${rule.name}`}
                    title="Delete rule"
                    onClick={() =>
                      onChange({
                        ...settings,
                        customRules: settings.customRules.filter((r) => r.id !== rule.id),
                      })
                    }
                  >
                    <Trash2 size={14} strokeWidth={2} aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="shield-empty">
          <span className="shield-icon-badge mb-3 h-10 w-10">
            <Code2 size={18} strokeWidth={1.75} aria-hidden />
          </span>
          <p className="text-sm font-medium text-fg">No custom rules yet</p>
          <p className="mt-1 max-w-sm text-xs text-fg-muted">
            Pick an example above or write your own pattern. Rules never leave this browser.
          </p>
        </div>
      )}
    </ShieldCard>
    </>
  );
}