import { describe, expect, it } from "vitest";
import { countUniquePlaceholders } from "@cloakprompt/shared";

describe("placeholder helpers", () => {
  it("counts unique numbered placeholders in draft text", () => {
    const text = "keys [AWS_KEY_1] and [EMAIL_1] plus [AWS_KEY_2]";
    expect(countUniquePlaceholders(text)).toBe(3);
  });

  it("dedupes repeated placeholders", () => {
    expect(countUniquePlaceholders("a [EMAIL_1] b [EMAIL_1]")).toBe(1);
  });
});