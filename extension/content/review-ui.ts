import { maskValue } from "@cloakprompt/redaction-engine";
import type { DetectedEntity, RedactionResult } from "@cloakprompt/shared";

export type ReviewDecision =
  | { action: "cancel" }
  | { action: "approve"; result: RedactionResult; excludedIds: Set<string> };

export interface ReviewOptions {
  maskValues: boolean;
  warning?: string;
}

export function showReviewModal(
  initial: RedactionResult,
  options: ReviewOptions,
): Promise<ReviewDecision> {
  return new Promise((resolve) => {
    const host = document.createElement("div");
    host.id = "cloakprompt-shield-review-host";
    const shadow = host.attachShadow({ mode: "closed" });

    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = chrome.runtime.getURL("content/review.css");
    shadow.appendChild(style);

    const backdrop = document.createElement("div");
    backdrop.className = "cps-backdrop";

    const modal = document.createElement("div");
    modal.className = "cps-modal";

    const header = document.createElement("div");
    header.className = "cps-header";
    header.innerHTML = `<div><div class="cps-title">Review sensitive data</div></div><div class="cps-badge">Local scan</div>`;

    const body = document.createElement("div");
    body.className = "cps-body";

    if (options.warning) {
      const warn = document.createElement("div");
      warn.className = "cps-warning";
      warn.textContent = options.warning;
      body.appendChild(warn);
    }

    const entities = [...initial.entities];
    const excluded = new Set<string>();
    const placeholderOverrides = new Map<string, string>();

    const preview = document.createElement("pre");
    preview.className = "cps-footer-preview";
    preview.style.marginTop = "12px";
    preview.style.whiteSpace = "pre-wrap";
    preview.style.fontSize = "12px";
    preview.style.color = "#cbd5e1";
    preview.textContent = initial.redactedText;

    const entityList = document.createElement("div");
    body.appendChild(entityList);

    const renderEntities = () => {
      entityList.innerHTML = "";
      for (const ent of entities) {
        const card = document.createElement("div");
        card.className = "cps-entity";

        const title = document.createElement("div");
        title.textContent = `${ent.category} · ${ent.ruleName}`;
        card.appendChild(title);

        const originalRow = document.createElement("div");
        originalRow.className = "cps-row";
        originalRow.innerHTML = `<span class="cps-label">Original</span>`;
        const originalVal = document.createElement("span");
        originalVal.textContent = options.maskValues ? maskValue(ent.value, 2) : ent.value;
        originalRow.appendChild(originalVal);

        const replacementRow = document.createElement("div");
        replacementRow.className = "cps-row";
        replacementRow.innerHTML = `<span class="cps-label">Replace</span>`;
        const replacementInput = document.createElement("input");
        replacementInput.className = "cps-input";
        replacementInput.value = ent.placeholder;
        replacementInput.addEventListener("input", () => {
          placeholderOverrides.set(ent.id, replacementInput.value);
        });
        replacementRow.appendChild(replacementInput);

        const excludeRow = document.createElement("div");
        excludeRow.className = "cps-row";
        const exclude = document.createElement("input");
        exclude.type = "checkbox";
        exclude.addEventListener("change", () => {
          if (exclude.checked) excluded.add(ent.id);
          else excluded.delete(ent.id);
        });
        const excludeLabel = document.createElement("label");
        excludeLabel.textContent = " Exclude from redaction";
        excludeRow.append(exclude, excludeLabel);

        card.append(title, originalRow, replacementRow, excludeRow);
        entityList.appendChild(card);
      }
    };

    body.appendChild(preview);

    const footer = document.createElement("div");
    footer.className = "cps-footer";

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "cps-btn cps-btn-danger";
    cancelBtn.textContent = "Cancel send";
    cancelBtn.onclick = () => {
      host.remove();
      resolve({ action: "cancel" });
    };

    const approveBtn = document.createElement("button");
    approveBtn.className = "cps-btn cps-btn-primary";
    approveBtn.textContent = "Approve & send redacted";
    approveBtn.onclick = () => {
      const result: RedactionResult = {
        ...initial,
        entities: entities.map((e) => ({
          ...e,
          excluded: excluded.has(e.id),
          placeholder: placeholderOverrides.get(e.id) ?? e.placeholder,
        })),
        redactedText: rebuildRedactedText(initial.originalText, entities, excluded, placeholderOverrides),
      };
      host.remove();
      resolve({ action: "approve", result, excludedIds: excluded });
    };

    const undoBtn = document.createElement("button");
    undoBtn.className = "cps-btn cps-btn-secondary";
    undoBtn.textContent = "Keep original";
    undoBtn.onclick = () => {
      host.remove();
      resolve({ action: "cancel" });
    };

    footer.append(undoBtn, cancelBtn, approveBtn);
    modal.append(header, body, footer);
    backdrop.appendChild(modal);
    shadow.appendChild(backdrop);
    document.documentElement.appendChild(host);

    renderEntities();
  });
}

function rebuildRedactedText(
  text: string,
  entities: DetectedEntity[],
  excluded: Set<string>,
  overrides: Map<string, string>,
): string {
  const active = entities
    .filter((e) => !excluded.has(e.id))
    .map((e) => ({
      ...e,
      placeholder: overrides.get(e.id) ?? e.placeholder,
    }))
    .sort((a, b) => a.start - b.start);

  let out = "";
  let cursor = 0;
  for (const ent of active) {
    out += text.slice(cursor, ent.start);
    out += ent.placeholder;
    cursor = ent.end;
  }
  out += text.slice(cursor);
  return out;
}