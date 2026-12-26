import type { RedactionResult } from "@cloakprompt/shared";
import { countUniquePlaceholders, replacePlaceholder } from "@cloakprompt/shared";
import type { PromptSurface } from "./platforms/types";

export const COMPOSER_APPLY_GUARD = "data-cps-applying-redaction";

export interface PlaceholderRegistryEntry {
  value: string;
  category: string;
  ruleName: string;
}

export interface ComposeSession {
  redactionCount: number;
  lastMapping: RedactionResult | null;
  /** Plaintext values visible in the draft; live scan will not re-redact these. */
  allowedPlaintextValues: Set<string>;
  placeholderRegistry: Map<string, PlaceholderRegistryEntry>;
  cancelPendingScan?: () => void;
}

export function createComposeSession(): ComposeSession {
  return {
    redactionCount: 0,
    lastMapping: null,
    allowedPlaintextValues: new Set(),
    placeholderRegistry: new Map(),
  };
}

export function resetComposeSession(session: ComposeSession): void {
  session.redactionCount = 0;
  session.lastMapping = null;
  session.allowedPlaintextValues.clear();
  session.placeholderRegistry.clear();
}

export function syncPlaceholderRegistry(
  session: ComposeSession,
  text: string,
  mapping: RedactionResult,
): void {
  for (const ent of mapping.entities) {
    if (ent.excluded) continue;
    if (text.includes(ent.placeholder)) {
      session.placeholderRegistry.set(ent.placeholder, {
        value: ent.value,
        category: ent.category,
        ruleName: ent.ruleName,
      });
    }
  }
  for (const [ph, meta] of [...session.placeholderRegistry.entries()]) {
    if (!text.includes(ph) && !text.includes(meta.value)) {
      session.placeholderRegistry.delete(ph);
    }
  }
}

export function syncRedactionCount(surface: PromptSurface, session: ComposeSession): void {
  session.redactionCount = countUniquePlaceholders(surface.getText());
}

export function isPlaintextVisible(
  text: string,
  placeholder: string,
  value: string,
): boolean {
  return text.includes(value) && !text.includes(placeholder);
}

export function isPlaceholderHidden(text: string, placeholder: string): boolean {
  return text.includes(placeholder);
}

function withComposerGuard(surface: PromptSurface, session: ComposeSession, edit: () => void): void {
  session.cancelPendingScan?.();
  surface.element.setAttribute(COMPOSER_APPLY_GUARD, "1");
  try {
    edit();
  } finally {
    window.setTimeout(() => surface.element.removeAttribute(COMPOSER_APPLY_GUARD), 400);
  }
}

/** Show the real secret in the chat input (unhide). */
export function showPlaintext(
  surface: PromptSurface,
  session: ComposeSession,
  placeholder: string,
  value: string,
): boolean {
  const text = surface.getText();
  if (!text.includes(placeholder)) return false;

  session.allowedPlaintextValues.add(value);
  withComposerGuard(surface, session, () => {
    surface.setText(replacePlaceholder(text, placeholder, value));
  });
  syncRedactionCount(surface, session);
  return true;
}

/** Replace a visible secret with its placeholder (hide). */
export function hidePlaintext(
  surface: PromptSurface,
  session: ComposeSession,
  placeholder: string,
  value: string,
): boolean {
  const text = surface.getText();
  if (!text.includes(value)) return false;

  session.allowedPlaintextValues.delete(value);
  withComposerGuard(surface, session, () => {
    surface.setText(text.replaceAll(value, placeholder));
  });
  syncRedactionCount(surface, session);
  return true;
}

export function listManagedSecrets(
  session: ComposeSession,
  text: string,
): { placeholder: string; entry: PlaceholderRegistryEntry; visible: boolean }[] {
  const items: { placeholder: string; entry: PlaceholderRegistryEntry; visible: boolean }[] = [];
  for (const [placeholder, entry] of session.placeholderRegistry.entries()) {
    if (!text.includes(placeholder) && !text.includes(entry.value)) continue;
    items.push({
      placeholder,
      entry,
      visible: isPlaintextVisible(text, placeholder, entry.value),
    });
  }
  return items;
}