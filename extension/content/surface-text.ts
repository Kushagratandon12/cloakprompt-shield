/** Read/write plain text on provider prompt fields (textarea or contenteditable). */

export function readPlainText(el: HTMLElement): string {
  try {
    if (el instanceof HTMLTextAreaElement) return el.value;
    return el.innerText.replace(/\u00a0/g, " ");
  } catch {
    return "";
  }
}

export function writePlainText(el: HTMLElement, value: string): void {
  if (el instanceof HTMLTextAreaElement) {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  try {
    el.focus({ preventScroll: true });
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    selection?.removeAllRanges();
    selection?.addRange(range);
    const inserted = document.execCommand("insertText", false, value);
    if (!inserted) {
      el.textContent = value;
    }
  } catch {
    try {
      el.textContent = value;
    } catch {
      return;
    }
  }

  try {
    el.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        inputType: "insertText",
        data: value,
      }),
    );
  } catch {
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}