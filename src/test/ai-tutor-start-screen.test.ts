import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("AI tutor start screen", () => {
  const source = readFileSync("src/routes/chat.tsx", "utf8");

  it("opens with a focused welcome, useful prompt cards, and one composer", () => {
    expect(source).toContain("What can I help with today?");
    expect(source).toContain("Ինչո՞վ կարող եմ օգնել այսօր?");
    expect(source).toContain("Solve this math problem step by step");
    expect(source).toContain("Помоги мне с вопросом по английской грамматике");
    expect(source).toContain("starterCards.map");
    expect(source).toContain("Ask anything or paste a task…");
    expect(source).toContain("messages.length === 0");
  });

  it("keeps learning preferences out of the first-screen visual hierarchy", () => {
    expect(source).toContain("<details className=\"w-full max-w-3xl");
    expect(source).toContain("Learning preferences");
    expect(source).toContain("Settings");
    expect(source).not.toContain("const STARTERS =");
  });

  it("preserves the existing chat server call and signed context token", () => {
    expect(source).toContain("chatReply({ data:");
    expect(source).toContain("contextToken:contextTokenRef.current");
    expect(source).toContain("contextTokenRef.current = res.contextToken");
  });
});
