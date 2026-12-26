import { test, expect } from "@playwright/test";
import { analyzeAndRedact } from "@cloakprompt/redaction-engine";
import { DEFAULT_SETTINGS } from "@cloakprompt/shared";

test.describe("playwright smoke", () => {
  test("redaction pipeline works in browser context", async () => {
    const result = analyzeAndRedact("Contact user@example.com", {
      settings: DEFAULT_SETTINGS,
    });
    expect(result.redactedText).toContain("[EMAIL_");
  });
});