/** Heuristics so we bind to the visible composer, not hidden legacy fields. */

export function isLikelyComposer(el: HTMLElement): boolean {
  if (!el.isConnected) return false;

  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  if (Number(style.opacity) < 0.05) return false;

  const rect = el.getBoundingClientRect();
  const knownId =
    el.id === "prompt-textarea" ||
    el.id === "mobile-composer-prompt" ||
    el.getAttribute("data-testid")?.includes("prompt") ||
    el.getAttribute("data-testid")?.includes("composer");

  if (rect.width < (knownId ? 8 : 24) || rect.height < (knownId ? 8 : 14)) return false;

  if (el instanceof HTMLTextAreaElement) {
    if (el.disabled) return false;
  }

  return true;
}

function composerScore(el: HTMLElement): number {
  if (!isLikelyComposer(el)) return -1;

  let score = 0;
  const rect = el.getBoundingClientRect();
  const id = el.id.toLowerCase();
  const testId = el.getAttribute("data-testid") ?? "";
  const aria = (el.getAttribute("aria-label") ?? "").toLowerCase();
  const placeholder = (el.getAttribute("placeholder") ?? "").toLowerCase();
  const role = el.getAttribute("role") ?? "";

  if (id === "prompt-textarea" || id === "mobile-composer-prompt") score += 80;
  if (testId.includes("prompt") || testId.includes("composer")) score += 60;
  if (aria.includes("chat") || aria.includes("message") || aria.includes("prompt")) score += 40;
  if (placeholder.includes("ask") || placeholder.includes("message")) score += 25;
  if (el.isContentEditable || role === "textbox") score += 20;
  if (el.classList.contains("ProseMirror")) score += 30;

  const vh = window.innerHeight || 1;
  const vw = window.innerWidth || 1;
  score += Math.min(35, (rect.bottom / vh) * 35);
  score += Math.min(15, (rect.width / vw) * 15);

  return score;
}

/** Pick the best visible composer among explicit selectors and generic fallbacks. */
export function findBestComposer(root: ParentNode, selectors: string[]): HTMLElement | null {
  const candidates = new Set<HTMLElement>();

  for (const selector of selectors) {
    root.querySelectorAll<HTMLElement>(selector).forEach((el) => candidates.add(el));
  }

  root
    .querySelectorAll<HTMLElement>(
      'textarea[id*="prompt"], textarea[id*="composer"], textarea[aria-label*="Chat"], textarea[placeholder*="Ask"], div.ProseMirror[contenteditable="true"], div[contenteditable="true"][id*="prompt"]',
    )
    .forEach((el) => candidates.add(el));

  let best: HTMLElement | null = null;
  let bestScore = -1;
  for (const el of candidates) {
    const score = composerScore(el);
    if (score > bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}