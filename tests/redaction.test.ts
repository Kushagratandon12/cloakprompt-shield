import { describe, expect, it } from "vitest";
import { analyzeAndRedact } from "@cloakprompt/redaction-engine";
import { DEFAULT_SETTINGS } from "@cloakprompt/shared";
import { REPEATED_EMAIL_PROMPT, SAMPLE_PROMPT } from "./fixtures/synthetic-secrets";

describe("redaction-engine", () => {
  it("uses consistent numbered placeholders for repeated values", () => {
    const result = analyzeAndRedact(REPEATED_EMAIL_PROMPT, {
      settings: DEFAULT_SETTINGS,
    });
    const placeholders = result.entities
      .filter((e) => !e.excluded)
      .map((e) => e.placeholder);
    const unique = new Set(placeholders);
    expect(unique.size).toBe(1);
    expect([...unique][0]).toMatch(/^\[EMAIL_\d+\]$/);
    expect(result.redactedText).not.toContain("repeat@example.com");
  });

  it("applies distinct prefixes per category", () => {
    const result = analyzeAndRedact(SAMPLE_PROMPT, { settings: DEFAULT_SETTINGS });
    const email = result.entities.find((e) => e.ruleName === "email");
    const aws = result.entities.find((e) => e.ruleName === "aws_access_key");
    expect(email?.placeholder).toMatch(/^\[EMAIL_\d+\]$/);
    expect(aws?.placeholder).toMatch(/^\[AWS_KEY_\d+\]$/);
  });

  it("honors excluded entities", () => {
    const first = analyzeAndRedact(SAMPLE_PROMPT, { settings: DEFAULT_SETTINGS });
    const email = first.entities.find((e) => e.ruleName === "email");
    expect(email).toBeDefined();
    const second = analyzeAndRedact(SAMPLE_PROMPT, {
      settings: DEFAULT_SETTINGS,
      excludedIds: new Set([email!.id]),
    });
    expect(second.redactedText).toContain("user.name@example.com");
  });

  it("honors excludedValues across detection passes", () => {
    const first = analyzeAndRedact(SAMPLE_PROMPT, { settings: DEFAULT_SETTINGS });
    const email = first.entities.find((e) => e.ruleName === "email");
    expect(email).toBeDefined();
    const second = analyzeAndRedact(SAMPLE_PROMPT, {
      settings: DEFAULT_SETTINGS,
      excludedValues: new Set([email!.value]),
    });
    expect(second.redactedText).toContain("user.name@example.com");
    expect(second.entities.find((e) => e.ruleName === "email")?.excluded).toBe(true);
  });
});