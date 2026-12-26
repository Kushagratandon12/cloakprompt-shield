import { analyzeAndRedact } from "@cloakprompt/redaction-engine";
import { restorePlaceholders, buildPlaceholderMap } from "@cloakprompt/restoration-engine";
import { isProtectionActiveForHost } from "@cloakprompt/policy-engine";
import type { ActivityEvent, RedactionResult, UserSettings } from "@cloakprompt/shared";
import { getActiveAdapter } from "./platforms";
import { sendToBackground } from "./messaging";
import { showReviewModal } from "./review-ui";
import { getCachedSettings, initSettingsCache } from "./settings-cache";
import {
  attachLiveRedaction,
  createComposeSession,
  resetComposeSession,
  showSendProtectedToast,
  type ComposeSession,
} from "./live-redact";
import { countUniquePlaceholders } from "@cloakprompt/shared";
import type { PlatformAdapter, PromptSurface } from "./platforms/types";

const SUBMIT_GUARD = "data-cps-submitting";
const attachedControls = new WeakSet<HTMLElement>();
const liveRedactAttached = new WeakSet<HTMLElement>();
const interceptDepth = { value: 0 };
let lastMapping: RedactionResult | null = null;

async function persistMapping(result: RedactionResult): Promise<void> {
  void sendToBackground({
    type: "STORE_MAPPING",
    tabId: 0,
    mappingId: result.mappingId,
    payload: result,
  });
}

function recordSubmission(
  platform: string,
  result: RedactionResult | null,
  redactionCount: number,
  action: ActivityEvent["action"] = "auto-redacted",
): void {
  const entities = result?.entities.filter((e) => !e.excluded) ?? [];
  const count = Math.max(redactionCount, entities.length);
  if (count === 0) return;

  const events: ActivityEvent[] =
    entities.length > 0
      ? entities.map((e) => ({
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          platform: platform as ActivityEvent["platform"],
          category: e.category,
          placeholder: e.placeholder,
          entityCount: 1,
          action,
        }))
      : [
          {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            platform: platform as ActivityEvent["platform"],
            category: "GENERAL_SECRETS",
            placeholder: `[REDACTED_${count}]`,
            entityCount: count,
            action,
          },
        ];

  void sendToBackground({
    type: "RECORD_ACTIVITY",
    events,
    statsDelta: {
      entitiesDetected: count,
      redactionsPerformed: count,
      submissionsProtected: 1,
      lastEventAt: Date.now(),
    },
  });
}

function analyzeForSession(
  text: string,
  settings: UserSettings,
  session: ComposeSession,
): ReturnType<typeof analyzeAndRedact> {
  return analyzeAndRedact(text, {
    settings,
    excludedValues: session.allowedPlaintextValues,
  });
}

function activeEntityCount(text: string, settings: UserSettings, session: ComposeSession): number {
  return analyzeForSession(text, settings, session).entities.filter((e) => !e.excluded).length;
}

async function finalizeAndSend(
  adapter: PlatformAdapter,
  surface: PromptSurface,
  sendControl: HTMLElement | undefined,
  session: ComposeSession,
  result: RedactionResult | null,
): Promise<void> {
  const redactionCount = Math.max(session.redactionCount, countUniquePlaceholders(surface.getText()));
  if (result) {
    lastMapping = result;
    void persistMapping(result);
  } else if (session.lastMapping) {
    lastMapping = session.lastMapping;
    void persistMapping(session.lastMapping);
  }

  const action =
    getCachedSettings().approvalMode === "automatic" ? "auto-redacted" : "manual-review";
  recordSubmission(adapter.id, result ?? session.lastMapping, redactionCount, action);
  showSendProtectedToast(redactionCount);
  resetComposeSession(session);

  surface.element.setAttribute(SUBMIT_GUARD, "1");
  adapter.triggerSend(surface, sendControl);
  surface.element.removeAttribute(SUBMIT_GUARD);
}

async function handleSubmission(
  adapter: PlatformAdapter,
  surface: PromptSurface,
  session: ComposeSession,
  sendControl?: HTMLElement,
): Promise<void> {
  if (surface.element.getAttribute(SUBMIT_GUARD) === "1") return;

  const settings = getCachedSettings();
  const protection = isProtectionActiveForHost(window.location.hostname, settings);
  if (!protection.active) return;

  const text = surface.getText().trim();
  if (!text) return;

  const remainingSecrets = activeEntityCount(text, settings, session);
  const placeholderCount = countUniquePlaceholders(text);
  const alreadyRedacted = session.redactionCount > 0 || placeholderCount > 0;

  if (remainingSecrets === 0) {
    if (alreadyRedacted) {
      session.redactionCount = Math.max(session.redactionCount, placeholderCount);
      await finalizeAndSend(adapter, surface, sendControl, session, session.lastMapping);
    }
    return;
  }

  const analysis = analyzeForSession(text, settings, session);

  if (settings.approvalMode === "automatic") {
    surface.setText(analysis.redactedText);
    session.redactionCount = countUniquePlaceholders(analysis.redactedText);
    session.lastMapping = analysis;
    await finalizeAndSend(adapter, surface, sendControl, session, analysis);
    return;
  }

  const decision = await showReviewModal(analysis, {
    maskValues: settings.maskValuesInReview,
  });
  if (decision.action === "cancel") return;

  surface.setText(decision.result.redactedText);
  session.redactionCount = countUniquePlaceholders(decision.result.redactedText);
  session.lastMapping = decision.result;
  await finalizeAndSend(adapter, surface, sendControl, session, decision.result);
}

function shouldInterceptSend(
  surface: PromptSurface,
  session: ComposeSession,
  settings: UserSettings,
): boolean {
  const protection = isProtectionActiveForHost(window.location.hostname, settings);
  if (!protection.active || !settings.protectionEnabled) return false;
  if (!surface.getText().trim()) return false;
  if (session.redactionCount > 0) return true;
  return activeEntityCount(surface.getText(), settings, session) > 0;
}

function blockEvent(event: Event): void {
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation?.();
}

const WARNING_ID = "cloakprompt-shield-warning";

function dismissInterceptionWarning(): void {
  document.getElementById(WARNING_ID)?.remove();
}

function showInterceptionWarning(): void {
  const id = WARNING_ID;
  if (document.getElementById(id)) return;
  const el = document.createElement("div");
  el.id = id;
  el.textContent =
    "CloakPrompt Shield could not locate the chat input safely. Avoid sending sensitive data until the page is recognized.";
  el.style.cssText =
    "position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#451a1a;color:#fecaca;padding:12px 14px;border-radius:8px;border:1px solid #7f1d1d;max-width:320px;font:13px/1.4 Inter,system-ui,sans-serif;";
  document.documentElement.appendChild(el);
  setTimeout(() => el.remove(), 6000);
}

function attachHandlers(adapter: PlatformAdapter, session: ComposeSession): void {
  const surface = adapter.findPromptSurface();
  if (!surface) return;

  dismissInterceptionWarning();

  if (!liveRedactAttached.has(surface.element)) {
    liveRedactAttached.add(surface.element);
    attachLiveRedaction(surface, getCachedSettings, session);
  }

  const sendControls = adapter.findSendControls();

  const onAttempt = (control?: HTMLElement) => (event: Event) => {
    if (interceptDepth.value > 0) return;
    if (surface.element.getAttribute(SUBMIT_GUARD) === "1") return;

    const settings = getCachedSettings();
    if (!shouldInterceptSend(surface, session, settings)) return;

    blockEvent(event);

    interceptDepth.value += 1;
    void handleSubmission(adapter, surface, session, control).finally(() => {
      interceptDepth.value -= 1;
    });
  };

  for (const control of sendControls) {
    if (attachedControls.has(control)) continue;
    attachedControls.add(control);
    control.addEventListener("click", onAttempt(control), true);
  }

  if (!attachedControls.has(surface.element)) {
    attachedControls.add(surface.element);
    surface.element.addEventListener(
      "keydown",
      (event) => {
        const ke = event as KeyboardEvent;
        if (ke.key !== "Enter" || ke.shiftKey) return;
        onAttempt()(event);
      },
      true,
    );
  }
}

function restorePlaceholdersInTextNodes(
  root: Node,
  placeholders: ReturnType<typeof buildPlaceholderMap>,
): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const original = node.textContent;
    if (!original || !original.includes("[")) continue;
    const restored = restorePlaceholders(original, placeholders);
    if (restored !== original) {
      node.textContent = restored;
    }
  }
}

function observeResponses(): void {
  let restoring = false;
  const observer = new MutationObserver(() => {
    if (!lastMapping || restoring) return;
    restoring = true;
    try {
      const placeholders = buildPlaceholderMap(lastMapping);
      document
        .querySelectorAll('[data-message-author-role="assistant"]')
        .forEach((root) => restorePlaceholdersInTextNodes(root, placeholders));
    } catch {
      /* never throw from observer — would spam the page console */
    } finally {
      queueMicrotask(() => {
        restoring = false;
      });
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

function bootstrap(): void {
  void initSettingsCache().then(() => {
    const adapter = getActiveAdapter();
    if (!adapter) return;

    const session = createComposeSession();
    attachHandlers(adapter, session);
    observeResponses();

    window.setTimeout(() => {
      if (!adapter.findPromptSurface()) showInterceptionWarning();
    }, 6000);

    let attachTimer: ReturnType<typeof setTimeout> | undefined;
    const domObserver = new MutationObserver(() => {
      clearTimeout(attachTimer);
      attachTimer = setTimeout(() => attachHandlers(adapter, session), 120);
    });
    domObserver.observe(document.body, { childList: true, subtree: true });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}