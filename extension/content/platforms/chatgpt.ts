import { isLikelyComposer } from "../prompt-surface";
import { readPlainText, writePlainText } from "../surface-text";
import type { PlatformAdapter, PromptSurface } from "./types";

function asPromptSurface(el: HTMLElement): PromptSurface | null {
  if (el instanceof HTMLTextAreaElement) {
    return {
      element: el,
      getText: () => el.value,
      setText: (v) => writePlainText(el, v),
    };
  }
  if (el.isContentEditable) {
    return {
      element: el,
      getText: () => readPlainText(el),
      setText: (v) => writePlainText(el, v),
    };
  }
  return null;
}

const PROMPT_SELECTORS = [
  "#prompt-textarea",
  '[data-testid="composer-text-input"]',
  'div[contenteditable="true"]#prompt-textarea',
  'div.ProseMirror[contenteditable="true"]',
  'div[contenteditable="true"][data-placeholder]',
  'textarea[data-id="root"]',
];

const SEND_SELECTORS = [
  'button[data-testid="send-button"]',
  'button[aria-label*="Send"]',
  'button[aria-label*="send"]',
  'form button[type="submit"]',
];

export const chatgptAdapter: PlatformAdapter = {
  id: "chatgpt",
  findPromptSurface(root = document) {
    for (const selector of PROMPT_SELECTORS) {
      const el = root.querySelector<HTMLElement>(selector);
      if (!el || !isLikelyComposer(el)) continue;
      const surface = asPromptSurface(el);
      if (surface) return surface;
    }
    return null;
  },
  findSendControls(root = document) {
    const found: HTMLElement[] = [];
    for (const selector of SEND_SELECTORS) {
      root.querySelectorAll<HTMLElement>(selector).forEach((el) => found.push(el));
    }
    return found;
  },
  triggerSend(surface, control) {
    if (control) {
      control.click();
      return true;
    }
    surface.element.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true }),
    );
    return true;
  },
};