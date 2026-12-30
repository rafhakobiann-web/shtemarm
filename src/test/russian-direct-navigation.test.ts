import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Russian source-bank test navigation", () => {
  it("opens the Russian books instead of redirecting to the test bank", () => {
    const bookPage = readFileSync("src/routes/book.$bookId.tsx", "utf8");
    const subjectPage = readFileSync("src/routes/subject.$subject.tsx", "utf8");
    expect(bookPage).toContain('to="/test/$bookId" params={{ bookId: String(id) }} search={{ mode: "custom", style: "classic" }}');
    expect(bookPage).toContain('search={{ mode: "custom", section: s.n, style: "classic" }}');
    expect(subjectPage).toContain('if (s === "russian")');
    expect(subjectPage).toContain('to="/book/$bookId" params={{ bookId: String(id) }}');
    expect(subjectPage).not.toContain('throw redirect({\n        to: "/test/$bookId"');
  });

  it("labels the Russian source book clearly and preselects all its sections", () => {
    const runner = readFileSync("src/routes/test.$bookId.tsx", "utf8");
    const books = readFileSync("src/lib/books.ts", "utf8");
    expect(runner).toContain('Number(id) === 55 ? "Ռուսաց լեզու · Բնօրինակ շտեմարան"');
    expect(runner).toContain('isRussianId(p.bookId) ? p.sections.map((section) => section.n)');
    expect(books).toContain('id === 55 ? "/data/russian-book1.json"');
  });
});
