import { describe, expect, it } from "vitest";
import { analyzeAndRedact } from "@cloakprompt/redaction-engine";
import {
  createConversationMapping,
  isMappingExpired,
  restorePlaceholders,
} from "@cloakprompt/restoration-engine";
import { DEFAULT_SETTINGS } from "@cloakprompt/shared";
import { SAMPLE_PROMPT } from "./fixtures/synthetic-secrets";

describe("restoration-engine", () => {
  it("restores placeholders in model responses", () => {
    const redaction = analyzeAndRedact(SAMPLE_PROMPT, { settings: DEFAULT_SETTINGS });
    const mapping = createConversationMapping(redaction, 1, "chatgpt", 24);
    const aiReply = `Thanks, I received ${Object.keys(mapping.placeholders)[0]}.`;
    const restored = restorePlaceholders(aiReply, mapping.placeholders);
    expect(restored).not.toContain("[EMAIL_");
    expect(restored.length).toBeGreaterThan(aiReply.length - 5);
  });

  it("expires mappings after retention window", () => {
    const redaction = analyzeAndRedact("email test@example.com", {
      settings: DEFAULT_SETTINGS,
    });
    const mapping = createConversationMapping(redaction, 2, "gemini", 0);
    expect(isMappingExpired(mapping, mapping.expiresAt + 1)).toBe(true);
  });
});