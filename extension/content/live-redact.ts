import { analyzeAndRedact, maskValue } from "@cloakprompt/redaction-engine";
import type { UserSettings } from "@cloakprompt/shared";
import { countUniquePlaceholders } from "@cloakprompt/shared";
import {
  COMPOSER_APPLY_GUARD,
  createComposeSession,
  resetComposeSession as resetSession,
  syncPlaceholderRegistry,
  type ComposeSession,
} from "./compose-session";
import { sendToBackground } from "./messaging";
import { closeVisibilityPanel, showVisibilityPanel } from "./visibility-panel";
import type { PromptSurface } from "./platforms/types";

export type { ComposeSession } from "./compose-session";
export { createComposeSession };

const INDICATOR_ID = "cloakprompt-shield-live-indicator";

function debounce<T extends (...args: never[]) => void>(
  fn: T,
  ms: number,
): { run: T; cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
  return {
    run,
    cancel: () => {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}

function refreshIndicator(session: ComposeSession, surface?: PromptSurface): void {
  const hiddenCount = session.redactionCount;
  const managed = session.placeholderRegistry.size;
  let el = document.getElementById(INDICATOR_ID);
  if (hiddenCount <= 0 && managed <= 0) {
    el?.remove();
    closeVisibilityPanel();
    return;
  }
  if (!el) {
    el = document.createElement("div");
    el.id = INDICATOR_ID;
    el.style.cssText =
      "position:fixed;bottom:72px;right:20px;z-index:2147483645;background:#111827;color:#e2e8f0;padding:10px 12px;border-radius:10px;border:1px solid #1f2937;font:12px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4);display:flex;flex-direction:column;gap:8px;max-width:min(320px,calc(100vw - 40px));";
    document.documentElement.appendChild(el);
  }

  const visibleCount = Math.max(managed - hiddenCount, 0);
  const parts: string[] = [];
  if (hiddenCount > 0) {
    parts.push(
      hiddenCount === 1 ? "1 item hidden in this message" : `${hiddenCount} items hidden in this message`,
    );
  }
  if (visibleCount > 0) {
    parts.push(visibleCount === 1 ? "1 shown in plain text" : `${visibleCount} shown in plain text`);
  }

  el.innerHTML = "";
  const text = document.createElement("span");
  text.textContent = `CloakPrompt Shield: ${parts.join(" · ")}`;
  el.appendChild(text);

  const manageBtn = document.createElement("button");
  manageBtn.type = "button";
  manageBtn.textContent = "Show / hide secrets";
  manageBtn.style.cssText =
    "padding:6px 10px;border-radius:8px;border:0;background:#3b82f6;color:#fff;cursor:pointer;font-size:11px;font-weight:600;width:fit-content;";
  manageBtn.onclick = () => {
    if (surface) {
      showVisibilityPanel(surface, session, () => refreshIndicator(session, surface));
    }
  };
  el.appendChild(manageBtn);
}

export function resetComposeSession(session: ComposeSession): void {
  resetSession(session);
  refreshIndicator(session);
  closeVisibilityPanel();
}

export function showSendProtectedToast(count: number): void {
  if (count <= 0) return;
  let el = document.getElementById(INDICATOR_ID);
  if (!el) {
    el = document.createElement("div");
    el.id = INDICATOR_ID;
    el.style.cssText =
      "position:fixed;bottom:72px;right:20px;z-index:2147483646;background:#111827;color:#e2e8f0;padding:8px 12px;border-radius:8px;border:1px solid #1f2937;font:12px/1.4 Inter,system-ui,sans-serif;";
    document.documentElement.appendChild(el);
  }
  el.textContent =
    count === 1
      ? "Sent with 1 sensitive item redacted"
      : `Sent with ${count} sensitive items redacted`;
  window.setTimeout(() => el?.remove(), 3500);
}

export function attachLiveRedaction(
  surface: PromptSurface,
  getSettings: () => UserSettings,
  session: ComposeSession,
): void {
  const { run, cancel } = debounce(() => {
    if (surface.element.getAttribute(COMPOSER_APPLY_GUARD) === "1") return;

    const settings = getSettings();
    if (!settings.protectionEnabled) {
      resetComposeSession(session);
      return;
    }

    const text = surface.getText();
    if (!text.trim()) {
      resetComposeSession(session);
      return;
    }

    let analysis;
    try {
      analysis = analyzeAndRedact(text, {
        settings,
        excludedValues: session.allowedPlaintextValues,
      });
    } catch {
      return;
    }

    const displayText =
      analysis.redactedText !== text ? analysis.redactedText : surface.getText();
    const placeholderCount = countUniquePlaceholders(displayText);

    if (analysis.redactedText !== text) {
      surface.element.setAttribute(COMPOSER_APPLY_GUARD, "1");
      try {
        surface.setText(analysis.redactedText);
      } catch {
        /* composer may reject programmatic edits while React reconciles */
      } finally {
        window.setTimeout(() => surface.element.removeAttribute(COMPOSER_APPLY_GUARD), 400);
      }
    }

    session.redactionCount = placeholderCount;
    session.lastMapping = analysis;
    syncPlaceholderRegistry(session, surface.getText(), analysis);

    void sendToBackground({
      type: "STORE_MAPPING",
      tabId: 0,
      mappingId: analysis.mappingId,
      payload: analysis,
    });
    refreshIndicator(session, surface);
  }, 350);

  session.cancelPendingScan = cancel;
  surface.element.addEventListener("input", run, true);
  surface.element.addEventListener("keyup", run, true);
}

export function formatRegistryPreview(session: ComposeSession): string {
  return [...session.placeholderRegistry.entries()]
    .map(([ph, e]) => `${ph} → ${maskValue(e.value, 2)}`)
    .join("\n");
}