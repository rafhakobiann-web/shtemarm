import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
type TestUnit = { id: string; label: string; kind: string; answer: unknown; count?: number; passage: string };

const book = JSON.parse(readFileSync("public/data/russian-book3.json", "utf8")) as { id: number; source: string; sections: Array<{ n: number; units: TestUnit[] }> };
const units: TestUnit[] = book.sections.flatMap((s) => s.units);
const perSection = (n: number) => book.sections.find((s) => s.n === n)!.units.length;

describe("Russian volume III question bank", () => {
  it("keeps the expected task count per section", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(perSection)).toEqual([40, 216, 20, 329, 375, 20, 257, 15, 30, 10, 90]);
    expect(units).toHaveLength(1402);
  });

  it("has unique unit ids", () => {
    expect(new Set(units.map((u) => u.id)).size).toBe(units.length);
  });

  it("keeps every tick-all answer inside its option count", () => {
    for (const u of units.filter((x) => x.kind === "set")) {
      const answer = u.answer as number[];
      expect(answer.length, u.label).toBeGreaterThan(0);
      expect(answer.every((n) => n >= 1 && n <= (u.count ?? 5)), u.label).toBe(true);
    }
  });

  it("keeps matching answers as letter-to-number maps", () => {
    for (const u of units.filter((x) => x.kind === "match")) {
      const answer = u.answer as Record<string, number>;
      expect(Object.keys(answer).length, u.label).toBeGreaterThan(0);
      for (const [letter, n] of Object.entries(answer)) {
        expect(["А", "Б", "В", "Г", "1", "2", "3", "4"]).toContain(letter);
        expect(n >= 1 && n <= 6, u.label).toBe(true);
      }
    }
  });
});

describe("Russian volume III is registered in the app", () => {
  const books = readFileSync("src/lib/books.ts", "utf8");
  it("maps id 57 to its JSON file", () => {
    expect(books).toContain("{ id: 57,");
    expect(books).toContain("id >= 55 && id <= 57");
  });
});
