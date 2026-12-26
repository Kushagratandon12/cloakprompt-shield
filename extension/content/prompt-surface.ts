/** Heuristics so we bind to the visible composer, not hidden legacy textareas. */

export function isLikelyComposer(el: HTMLElement): boolean {
  if (!el.isConnected) return false;

  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;

  const rect = el.getBoundingClientRect();
  if (rect.width < 24 || rect.height < 16) return false;

  if (el instanceof HTMLTextAreaElement) {
    if (el.disabled || el.readOnly) return false;
  }

  return true;
}