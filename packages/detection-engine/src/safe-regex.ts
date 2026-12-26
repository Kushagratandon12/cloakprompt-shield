import { REGEX_EXECUTION_BUDGET_MS } from "@cloakprompt/shared";

export interface CompiledRule {
  name: string;
  category: string;
  placeholderPrefix: string;
  pattern: RegExp;
}

const DANGEROUS_NESTED_QUANTIFIERS =
  /(\([^)]*[+*][^)]*\)[+*])|(\{[0-9,]+\}[+*])|(\.\+[+*])|(\.\*[+*])|(\+\+)/;

export function validateUserRegex(source: string): { ok: true } | { ok: false; error: string } {
  if (source.length > 500) {
    return { ok: false, error: "Custom regex exceeds maximum length (500)." };
  }
  if (DANGEROUS_NESTED_QUANTIFIERS.test(source)) {
    return { ok: false, error: "Pattern rejected: nested quantifiers (ReDoS risk)." };
  }
  try {
    // eslint-disable-next-line no-new
    new RegExp(source, "gi");
    return { ok: true };
  } catch {
    return { ok: false, error: "Invalid regular expression." };
  }
}

export function compileRule(
  name: string,
  category: string,
  placeholderPrefix: string,
  source: string,
): CompiledRule | null {
  const validated = validateUserRegex(source.replace(/\(\?i\)/gi, ""));
  if (!validated.ok) return null;
  const flags = source.includes("(?i)") ? "gim" : "gm";
  const cleaned = source.replace(/\(\?i\)/gi, "");
  try {
    return {
      name,
      category,
      placeholderPrefix,
      pattern: new RegExp(cleaned, flags),
    };
  } catch {
    return null;
  }
}

export function findMatches(
  text: string,
  pattern: RegExp,
  budgetMs = REGEX_EXECUTION_BUDGET_MS,
): RegExpMatchArray[] {
  const started = Date.now();
  const global = new RegExp(
    pattern.source,
    pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`,
  );
  const matches: RegExpMatchArray[] = [];
  let match: RegExpExecArray | null;
  let iterations = 0;
  const maxIterations = 10_000;

  while ((match = global.exec(text)) !== null) {
    matches.push(match);
    iterations += 1;
    if (iterations >= maxIterations) break;
    if (match[0].length === 0) {
      global.lastIndex += 1;
    }
    if (Date.now() - started > budgetMs) break;
  }
  return matches;
}