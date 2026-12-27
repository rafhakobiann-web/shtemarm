import { describe, expect, it } from "vitest";
import { tutorModeInstructions } from "@/lib/ai-study-modes";

describe("AI tutor task understanding", () => {
  it("identifies the requested action and exact deliverables in every language mode", () => {
    for (const language of ["hy", "en", "ru"] as const) {
      const prompt = tutorModeInstructions("explain", language);
      expect(prompt).toContain("identify the exact action");
      expect(prompt).toContain("Extract the givens");
      expect(prompt).toContain("number of subparts");
      expect(prompt).toContain("every requested part once");
      expect(prompt).toContain("quoted passages");
      expect(prompt).toContain("Never claim to have read an image");
    }
  });

  it("keeps guided hints from replacing a direct answer when one is requested", () => {
    const prompt = tutorModeInstructions("hint", "hy");
    expect(prompt).toContain("If the user clearly asks for the full answer");
    expect(prompt).toContain("Follow the command verb");
  });
});
