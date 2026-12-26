import type { ExtensionMessage, MessageResponse } from "@cloakprompt/shared";

export function sendToBackground<T extends ExtensionMessage>(
  message: T,
): Promise<MessageResponse> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response: MessageResponse) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message ?? "Messaging failed." });
        return;
      }
      resolve(response ?? { ok: false, error: "Empty response." });
    });
  });
}