import { findBestComposer } from "../prompt-surface";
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
  if (el.isContentEditable || el.getAttribute("role") === "textbox") {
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
  "#mobile-composer-prompt",
  '[data-testid="prompt-textarea"]',
  '[data-testid="composer-text-input"]',
  'div[contenteditable="true"]#prompt-textarea',
  'div.ProseMirror[contenteditable="true"]',
  'div[contenteditable="true"][data-placeholder]',
  'textarea[aria-label*="Chat with ChatGPT"]',
  'textarea[aria-label*="Message"]',
  'textarea[placeholder*="Ask ChatGPT"]',
  'textarea[data-id="root"]',
  "form textarea",
];

const SEND_SELECTORS = [
  'button[data-testid="send-button"]',
  'button[aria-label="Send message"]',
  'button[aria-label*="Send message"]',
  'button[aria-label*="Send"]',
  'button[aria-label*="send"]',
  'form button[type="submit"]',
];

export const chatgptAdapter: PlatformAdapter = {
  id: "chatgpt",
  findPromptSurface(root = document) {
    const el = findBestComposer(root, PROMPT_SELECTORS);
    if (!el) return null;
    return asPromptSurface(el);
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