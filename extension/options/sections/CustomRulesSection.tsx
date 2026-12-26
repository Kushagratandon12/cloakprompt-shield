import { useState } from "react";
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
    <ShieldCard title="Custom regex rules">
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
        <ShieldButton className="md:col-span-2" onClick={addRule}>
          + Add Rule
        </ShieldButton>
      </div>
      {error ? <p className="mb-2 text-sm text-red-400">{error}</p> : null}

      <p className="shield-helper mb-2">Try an example:</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {REGEX_EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            className="shield-chip cursor-pointer hover:border-semantic-blue"
            onClick={() => {
              setLabel(ex.name);
              setPattern(ex.regex);
            }}
          >
            {ex.label}
          </button>
        ))}
      </div>

      <button type="button" className="shield-text-btn mb-2" onClick={() => setTestOpen(!testOpen)}>
        {testOpen ? "Hide pattern tester" : "Test pattern"}
      </button>
      {testOpen ? (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <ShieldInput
            className="flex-1"
            placeholder="Paste sample text"
            value={testSample}
            onChange={(e) => setTestSample(e.target.value)}
          />
          <ShieldButton variant="secondary" onClick={runTest}>
            Run test
          </ShieldButton>
          {testResult ? <span className="self-center text-sm text-semantic-muted">{testResult}</span> : null}
        </div>
      ) : null}

      {settings.customRules.length > 0 ? (
        <table className="shield-rules-table mt-2">
          <thead>
            <tr>
              <th>Label</th>
              <th>Pattern</th>
              <th>Action</th>
              <th>On</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {settings.customRules.map((rule) => (
              <tr key={rule.id}>
                <td>{rule.name}</td>
                <td className="font-mono text-xs">{rule.regex}</td>
                <td>
                  <span className="shield-chip capitalize !text-[10px]">{rule.action ?? "redact"}</span>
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
                    className="text-semantic-muted hover:text-red-400"
                    onClick={() =>
                      onChange({
                        ...settings,
                        customRules: settings.customRules.filter((r) => r.id !== rule.id),
                      })
                    }
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="py-6 text-center text-sm text-semantic-muted">No custom rules yet</p>
      )}
    </ShieldCard>
    </>
  );
}