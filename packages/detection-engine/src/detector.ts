import {
  MAX_PROMPT_BYTES,
  type CustomUserRule,
  type DetectedEntity,
  type DetectionCategory,
  type DetectionRule,
  type UserSettings,
} from "@cloakprompt/shared";
import { BUILTIN_RULES } from "./patterns";
import { compileRule, findMatches, type CompiledRule } from "./safe-regex";

export interface DetectionOptions {
  settings: UserSettings;
  extraRules?: DetectionRule[];
}

let entityCounter = 0;

function nextEntityId(): string {
  entityCounter += 1;
  return `ent_${entityCounter}`;
}

function rulesFromSettings(settings: UserSettings, extra?: DetectionRule[]): CompiledRule[] {
  const enabled = new Set(settings.enabledCategories);
  const builtins = BUILTIN_RULES.filter((r) => enabled.has(r.category));
  const custom: DetectionRule[] = settings.customRules
    .filter((r) => r.enabled)
    .map((r) => ({
      name: r.name,
      category: "CUSTOM" as DetectionCategory,
      regex: r.regex,
      placeholderPrefix: r.placeholderPrefix || "CUSTOM",
    }));
  const all = [...builtins, ...custom, ...(extra ?? [])];

  const compiled: CompiledRule[] = [];
  for (const rule of all) {
    if (rule.enabled === false) continue;
    const c = compileRule(rule.name, rule.category, rule.placeholderPrefix, rule.regex);
    if (c) compiled.push(c);
  }
  return compiled;
}

function keywordEntities(text: string, keywords: string[]): DetectedEntity[] {
  const lower = text.toLowerCase();
  const found: DetectedEntity[] = [];
  for (const kw of keywords) {
    const needle = kw.trim().toLowerCase();
    if (!needle) continue;
    let idx = 0;
    while (idx < text.length) {
      const at = lower.indexOf(needle, idx);
      if (at === -1) break;
      const value = text.slice(at, at + needle.length);
      found.push({
        id: nextEntityId(),
        ruleName: "sensitive_keyword",
        category: "CUSTOM",
        placeholderPrefix: "KEYWORD",
        start: at,
        end: at + needle.length,
        value,
        placeholder: "",
        excluded: false,
      });
      idx = at + needle.length;
    }
  }
  return found;
}

function overlaps(a: DetectedEntity, b: DetectedEntity): boolean {
  return a.start < b.end && b.start < a.end;
}

function resolveOverlaps(entities: DetectedEntity[]): DetectedEntity[] {
  const sorted = [...entities].sort((x, y) => {
    const lenX = x.end - x.start;
    const lenY = y.end - y.start;
    if (lenX !== lenY) return lenY - lenX;
    return x.start - y.start;
  });
  const kept: DetectedEntity[] = [];
  for (const ent of sorted) {
    if (kept.some((k) => overlaps(k, ent))) continue;
    kept.push(ent);
  }
  return kept.sort((a, b) => a.start - b.start);
}

export function detectSensitiveEntities(
  text: string,
  options: DetectionOptions,
): { entities: DetectedEntity[]; truncated: boolean } {
  if (!text) return { entities: [], truncated: false };

  const bytes = new TextEncoder().encode(text).length;
  if (bytes > MAX_PROMPT_BYTES) {
    text = text.slice(0, MAX_PROMPT_BYTES);
  }

  const rules = rulesFromSettings(options.settings, options.extraRules);
  const raw: DetectedEntity[] = [];

  for (const rule of rules) {
    let matches: RegExpMatchArray[] = [];
    try {
      matches = findMatches(text, rule.pattern);
    } catch {
      continue;
    }
    for (const m of matches) {
      if (m.index === undefined) continue;
      const value = m[0];
      raw.push({
        id: nextEntityId(),
        ruleName: rule.name,
        category: rule.category as DetectionCategory,
        placeholderPrefix: rule.placeholderPrefix,
        start: m.index,
        end: m.index + value.length,
        value,
        placeholder: "",
        excluded: false,
      });
    }
  }

  raw.push(...keywordEntities(text, options.settings.sensitiveKeywords));

  const entities = resolveOverlaps(raw);
  return { entities, truncated: bytes > MAX_PROMPT_BYTES };
}

export function listBuiltinRules(): DetectionRule[] {
  return [...BUILTIN_RULES];
}

export function compileCustomRule(rule: CustomUserRule): DetectionRule | null {
  const validated = compileRule(
    rule.name,
    "CUSTOM",
    rule.placeholderPrefix,
    rule.regex,
  );
  if (!validated) return null;
  return {
    name: rule.name,
    category: "CUSTOM",
    placeholderPrefix: rule.placeholderPrefix,
    regex: rule.regex,
    enabled: rule.enabled,
  };
}