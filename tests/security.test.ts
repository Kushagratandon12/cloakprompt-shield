import { describe, expect, it, vi } from "vitest";
import { validateUserRegex } from "@cloakprompt/detection-engine";
import { analyzeAndRedact } from "@cloakprompt/redaction-engine";
import { DEFAULT_SETTINGS } from "@cloakprompt/shared";

describe("security guarantees (unit-level)", () => {
  it("rejects ReDoS-prone custom regex patterns", () => {
    const result = validateUserRegex("(a+)+$");
    expect(result.ok).toBe(false);
  });

  it("does not invoke remote services during redaction", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network"));
    const result = analyzeAndRedact("secret api_key=abcdefghijklmnop1234", {
      settings: DEFAULT_SETTINGS,
    });
    expect(result.entities.length).toBeGreaterThanOrEqual(0);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});