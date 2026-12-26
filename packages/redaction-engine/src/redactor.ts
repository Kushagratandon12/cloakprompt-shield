import { detectSensitiveEntities } from "@cloakprompt/detection-engine";
import type {
  DetectedEntity,
  RedactionResult,
  UserSettings,
} from "@cloakprompt/shared";

export interface RedactionOptions {
  settings: UserSettings;
  mappingId?: string;
  excludedIds?: Set<string>;
  /** Matched secret values to leave as plaintext (e.g. user restored in composer). */
  excludedValues?: Set<string>;
  /** Override placeholder assignment per entity id */
  placeholderOverrides?: Map<string, string>;
}

function createMappingId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `map_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

function assignPlaceholders(
  entities: DetectedEntity[],
  excludedIds: Set<string>,
  excludedValues: Set<string>,
  overrides: Map<string, string>,
): DetectedEntity[] {
  const valueToPlaceholder = new Map<string, string>();
  const prefixCounts = new Map<string, number>();

  return entities.map((ent) => {
    if (excludedIds.has(ent.id) || excludedValues.has(ent.value)) {
      return { ...ent, excluded: true, placeholder: ent.value };
    }
    const override = overrides.get(ent.id);
    if (override) {
      return { ...ent, excluded: false, placeholder: override };
    }
    const existing = valueToPlaceholder.get(ent.value);
    if (existing) {
      return { ...ent, excluded: false, placeholder: existing };
    }
    const count = (prefixCounts.get(ent.placeholderPrefix) ?? 0) + 1;
    prefixCounts.set(ent.placeholderPrefix, count);
    const placeholder = `[${ent.placeholderPrefix}_${count}]`;
    valueToPlaceholder.set(ent.value, placeholder);
    return { ...ent, excluded: false, placeholder };
  });
}

function applyRedactions(text: string, entities: DetectedEntity[]): string {
  const active = entities.filter((e) => !e.excluded);
  if (active.length === 0) return text;

  let result = "";
  let cursor = 0;
  for (const ent of active) {
    result += text.slice(cursor, ent.start);
    result += ent.placeholder;
    cursor = ent.end;
  }
  result += text.slice(cursor);
  return result;
}

export function analyzeAndRedact(text: string, options: RedactionOptions): RedactionResult {
  const { entities: detected } = detectSensitiveEntities(text, {
    settings: options.settings,
  });
  const excludedIds = options.excludedIds ?? new Set();
  const excludedValues = options.excludedValues ?? new Set();
  const overrides = options.placeholderOverrides ?? new Map();
  const entities = assignPlaceholders(detected, excludedIds, excludedValues, overrides);
  const redactedText = applyRedactions(text, entities);

  return {
    originalText: text,
    redactedText,
    entities,
    mappingId: options.mappingId ?? createMappingId(),
  };
}

export function maskValue(value: string, visibleTail = 0): string {
  if (value.length <= 4) return "••••";
  const tail = visibleTail > 0 ? value.slice(-visibleTail) : "";
  return `${"•".repeat(Math.min(value.length - tail.length, 12))}${tail}`;
}