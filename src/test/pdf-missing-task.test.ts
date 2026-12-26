import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("src/routes/math.index.tsx", "utf8");

describe("printed math exam with a missing task", () => {
  it("never returns an empty crop: it explains what is missing", () => {
    const start = src.indexOf("function TaskCrop(");
    const body = src.slice(start, src.indexOf("function answerLabel", start));
    expect(body).toContain("if (!usable.length || failed)");
    expect(body).toContain('role="note"');
    expect(body).toContain("բացակայում է այս տարբերակում");
  });

  it("falls back when a page image fails to load", () => {
    expect(src).toContain("onError={() => setFailed(true)}");
  });

  it("both print paths pass the task number to the fallback", () => {
    expect(src).toContain("<TaskCrop book={item.book} segments={item.segments} task={item.task} />");
    expect(src).toContain("<TaskCrop book={it.book} segments={it.segments} task={it.task} />");
  });
});
