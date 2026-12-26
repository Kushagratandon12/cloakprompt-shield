import { describe, expect, it } from "vitest";
import { detectSensitiveEntities } from "@cloakprompt/detection-engine";
import { DEFAULT_SETTINGS } from "@cloakprompt/shared";
import {
  FALSE_POSITIVE_PROMPT,
  LARGE_PROMPT,
  REPEATED_EMAIL_PROMPT,
  SAMPLE_PROMPT,
} from "./fixtures/synthetic-secrets";

describe("detection-engine", () => {
  it("detects email and AWS access keys in synthetic prompt", () => {
    const { entities } = detectSensitiveEntities(SAMPLE_PROMPT, {
      settings: DEFAULT_SETTINGS,
    });
    const categories = new Set(entities.map((e) => e.ruleName));
    expect(categories.has("email")).toBe(true);
    expect(categories.has("aws_access_key")).toBe(true);
  });

  it("detects database URLs and JWT patterns", () => {
    const { entities } = detectSensitiveEntities(SAMPLE_PROMPT, {
      settings: DEFAULT_SETTINGS,
    });
    expect(entities.some((e) => e.ruleName === "postgres_url")).toBe(true);
    expect(entities.some((e) => e.ruleName === "jwt_token")).toBe(true);
  });

  it("limits oversized prompts", () => {
    const { truncated } = detectSensitiveEntities(LARGE_PROMPT, {
      settings: DEFAULT_SETTINGS,
    });
    expect(truncated).toBe(true);
  });

  it("supports custom keyword detection", () => {
    const { entities } = detectSensitiveEntities("Project codename NEBULA launch", {
      settings: {
        ...DEFAULT_SETTINGS,
        sensitiveKeywords: ["NEBULA"],
      },
    });
    expect(entities.some((e) => e.value === "NEBULA")).toBe(true);
  });

  it("does not treat bare version strings as IPv4 secrets", () => {
    const { entities } = detectSensitiveEntities(FALSE_POSITIVE_PROMPT, {
      settings: DEFAULT_SETTINGS,
    });
    expect(entities.filter((e) => e.ruleName === "ipv4_address").length).toBeLessThan(2);
  });
});