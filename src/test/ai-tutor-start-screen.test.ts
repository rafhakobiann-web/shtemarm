import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("AI tutor start screen", () => {
  const source = readFileSync("src/routes/chat.tsx", "utf8");

  it("opens with a focused welcome and four localized prompt cards", () => {
    expect(source).toContain("What can I help with today?");
    expect(source).toContain("Ինչո՞վ կարող եմ օգնել այսօր?");
    expect(source).toContain("Чем я могу помочь сегодня?");
    expect(source).toContain("starterCards.map");
    expect(source).toContain("Ask anything or paste a task…");
    expect(source).toContain("messages.length === 0");
  });

  it("keeps preferences collapsed until requested", () => {
    expect(source).toContain("<details className=\"w-full max-w-3xl");
    expect(source).toContain("Learning preferences");
    expect(source).toContain("Settings");
    expect(source).not.toContain("const STARTERS =");
  });

  it("preserves the existing signed conversation context", () => {
    expect(source).toContain("chatReply({ data:");
    expect(source).toContain("contextToken:contextTokenRef.current");
    expect(source).toContain("contextTokenRef.current = res.contextToken");
  });
});
