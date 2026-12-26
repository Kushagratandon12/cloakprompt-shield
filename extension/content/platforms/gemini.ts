import { findBestComposer } from "../prompt-surface";
import { readPlainText, writePlainText } from "../surface-text";
import type { PlatformAdapter, PromptSurface } from "./types";

function richTextSurface(el: HTMLElement): PromptSurface | null {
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
  'div[contenteditable="true"][aria-label*="Enter a prompt"]',
  'div[contenteditable="true"][aria-label*="prompt"]',
  'rich-textarea div[contenteditable="true"]',
  'div.ql-editor[contenteditable="true"]',
];

const SEND_SELECTORS = [
  'button[aria-label*="Send"]',
  'button[mattooltip*="Send"]',
  'button[data-test-id="send-button"]',
];

export const geminiAdapter: PlatformAdapter = {
  id: "gemini",
  findPromptSurface(root = document) {
    const el = findBestComposer(root, PROMPT_SELECTORS);
    if (!el) return null;
    return richTextSurface(el);
  },
  findSendControls(root = document) {
    const found: HTMLElement[] = [];
    for (const selector of SEND_SELECTORS) {
      root.querySelectorAll<HTMLElement>(selector).forEach((el) => found.push(el));
    }
    return found;
  },
  triggerSend(_surface, control) {
    if (control) {
      control.click();
      return true;
    }
    return false;
  },
};