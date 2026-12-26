import { maskValue } from "@cloakprompt/redaction-engine";
import type { DetectionCategory } from "@cloakprompt/shared";
import { categoryBadgeClass, formatCategoryLabel } from "../ui/category-styles";
import {
  hidePlaintext,
  isPlaintextVisible,
  listManagedSecrets,
  showPlaintext,
  type ComposeSession,
  type PlaceholderRegistryEntry,
} from "./compose-session";
import type { PromptSurface } from "./platforms/types";

const HOST_ID = "cloakprompt-shield-visibility-host";
const STYLES = "content/restore-modal.css";

export function closeVisibilityPanel(): void {
  document.getElementById(HOST_ID)?.remove();
}

export function showVisibilityPanel(
  surface: PromptSurface,
  session: ComposeSession,
  onChange: () => void,
): void {
  if (session.placeholderRegistry.size === 0) return;
  closeVisibilityPanel();

  const previewOpen = new Set<string>();
  const host = mountShell();
  const { listHost, hideAllBtn, showAllBtn, tagInput } = host;

  const render = () => {
    listHost.innerHTML = "";
    const text = surface.getText();
    const items = listManagedSecrets(session, text);
    if (items.length === 0) {
      closeVisibilityPanel();
      onChange();
      return;
    }

    const hiddenCount = items.filter((i) => !i.visible).length;
    hideAllBtn.textContent = "Hide all in message";
    showAllBtn.textContent = `Unhide all (${hiddenCount})`;

    for (const item of items) {
      listHost.appendChild(
        buildCard(surface, session, item, previewOpen, () => {
          onChange();
          render();
        }),
      );
    }
  };

  host.quickBtn.onclick = () => {
    const tag = tagInput.value.trim();
    const meta = session.placeholderRegistry.get(tag);
    if (!meta) return;
    toggleItem(surface, session, tag, meta, surface.getText());
    onChange();
    tagInput.value = "";
    render();
  };

  hideAllBtn.onclick = () => {
    for (const item of listManagedSecrets(session, surface.getText())) {
      if (item.visible) hidePlaintext(surface, session, item.placeholder, item.entry.value);
    }
    onChange();
    render();
  };

  showAllBtn.onclick = () => {
    for (const item of listManagedSecrets(session, surface.getText())) {
      if (!item.visible) showPlaintext(surface, session, item.placeholder, item.entry.value);
    }
    onChange();
    render();
  };

  render();
}

function toggleItem(
  surface: PromptSurface,
  session: ComposeSession,
  placeholder: string,
  entry: PlaceholderRegistryEntry,
  text: string,
): void {
  if (isPlaintextVisible(text, placeholder, entry.value)) {
    hidePlaintext(surface, session, placeholder, entry.value);
  } else {
    showPlaintext(surface, session, placeholder, entry.value);
  }
}

function buildCard(
  surface: PromptSurface,
  session: ComposeSession,
  item: { placeholder: string; entry: PlaceholderRegistryEntry; visible: boolean },
  previewOpen: Set<string>,
  refresh: () => void,
): HTMLElement {
  const { placeholder, entry, visible } = item;
  const category = entry.category as DetectionCategory;
  const card = el("div", "cps-restore-card");

  const head = el("div", "cps-restore-card-head");
  const badge = el("span", categoryBadgeClass(category));
  badge.textContent = formatCategoryLabel(category).toUpperCase();
  const token = el("span", "cps-token");
  token.textContent = placeholder;
  head.append(badge, token);

  const masked = el("div", "cps-masked");
  const showingPreview = previewOpen.has(placeholder);
  const valueRow = el("div", "cps-masked-value");
  valueRow.append(
    document.createTextNode("Original value: "),
    code(showingPreview ? entry.value : maskValue(entry.value, 3)),
    document.createTextNode(" "),
  );
  const lock = el("span", "cps-lock");
  lock.textContent = "🔒";
  valueRow.appendChild(lock);
  masked.appendChild(valueRow);
  const previewToggle = el("button", "cps-link-btn");
  previewToggle.type = "button";
  previewToggle.textContent = showingPreview ? "Hide" : "Show";
  previewToggle.onclick = () => {
    if (showingPreview) previewOpen.delete(placeholder);
    else previewOpen.add(placeholder);
    refresh();
  };
  masked.appendChild(previewToggle);

  const actions = el("div", "cps-card-actions");
  if (visible) {
    const hideBtn = el("button", "cps-btn-hide");
    hideBtn.type = "button";
    hideBtn.textContent = "Hide in message";
    hideBtn.onclick = () => {
      hidePlaintext(surface, session, placeholder, entry.value);
      refresh();
    };
    actions.appendChild(hideBtn);
  } else {
    const showBtn = el("button", "cps-btn-restore");
    showBtn.type = "button";
    showBtn.textContent = "↩ Restore original";
    showBtn.onclick = () => {
      showPlaintext(surface, session, placeholder, entry.value);
      refresh();
    };
    actions.appendChild(showBtn);
  }

  card.append(head, masked, actions);
  return card;
}

function mountShell(): {
  listHost: HTMLElement;
  quickBtn: HTMLButtonElement;
  tagInput: HTMLInputElement;
  hideAllBtn: HTMLButtonElement;
  showAllBtn: HTMLButtonElement;
} {
  const host = document.createElement("div");
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: "closed" });

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = chrome.runtime.getURL(STYLES);
  shadow.appendChild(link);

  const backdrop = el("div", "cps-restore-backdrop");
  const modal = el("div", "cps-restore-modal");

  const header = el("div", "cps-restore-header");
  const headerText = el("div", "cps-restore-header-text");
  const brandRow = el("div", "cps-restore-brand-row");
  const brand = document.createElement("img");
  brand.className = "cps-restore-brand";
  brand.src = chrome.runtime.getURL("icons/icon-48.png");
  brand.alt = "";
  const eyebrow = el("p", "cps-restore-eyebrow");
  eyebrow.textContent = "CloakPrompt Shield";
  const title = el("h2", "cps-restore-title");
  title.textContent = "Restore redacted items";
  brandRow.append(brand, eyebrow);
  headerText.append(brandRow, title);
  header.appendChild(headerText);
  const closeBtn = el("button", "cps-restore-close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close");
  closeBtn.textContent = "×";
  closeBtn.onclick = () => closeVisibilityPanel();
  header.appendChild(closeBtn);

  const body = el("div", "cps-restore-body");
  const desc = el("p", "cps-restore-desc");
  desc.textContent =
    "Restoring places the original values back into your draft. CloakPrompt Shield will not re-redact these restored items for this message. Use Hide to mask them again.";
  body.appendChild(desc);

  const listHost = el("div", "");

  const quick = el("div", "cps-quick");
  quick.innerHTML = `<label for="cps-tag-input">Quick restore by tag:</label>`;
  const tagInput = document.createElement("input");
  tagInput.id = "cps-tag-input";
  tagInput.placeholder = "e.g. [AWS_KEY_1]";
  const quickBtn = document.createElement("button");
  quickBtn.type = "button";
  quickBtn.textContent = "Toggle";
  quick.append(tagInput, quickBtn);

  const footer = el("div", "cps-restore-footer");
  const cancelBtn = el("button", "cps-btn-ghost");
  cancelBtn.type = "button";
  cancelBtn.textContent = "Cancel";
  cancelBtn.onclick = () => closeVisibilityPanel();
  const hideAllBtn = document.createElement("button");
  hideAllBtn.type = "button";
  hideAllBtn.className = "cps-btn-ghost";
  const showAllBtn = document.createElement("button");
  showAllBtn.type = "button";
  showAllBtn.className = "cps-btn-all";
  const footerActions = el("div", "cps-restore-footer-actions");
  footerActions.append(hideAllBtn, showAllBtn);
  footer.append(cancelBtn, footerActions);

  body.append(listHost, quick);
  modal.append(header, body, footer);
  backdrop.appendChild(modal);
  shadow.appendChild(backdrop);
  document.documentElement.appendChild(host);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeVisibilityPanel();
  });

  return { listHost, quickBtn, tagInput, hideAllBtn, showAllBtn };
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

function code(text: string): HTMLElement {
  const node = document.createElement("code");
  node.textContent = text;
  return node;
}