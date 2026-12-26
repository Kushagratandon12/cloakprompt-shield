export interface PromptSurface {
  element: HTMLElement;
  getText(): string;
  setText(value: string): void;
}

export interface PlatformAdapter {
  id: "chatgpt" | "gemini" | "claude";
  findPromptSurface(root?: Document): PromptSurface | null;
  findSendControls(root?: Document): HTMLElement[];
  /** Called after approval to trigger provider send */
  triggerSend(surface: PromptSurface, control?: HTMLElement): boolean;
}