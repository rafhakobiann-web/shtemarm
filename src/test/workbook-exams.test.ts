import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { unitPoints, type Book } from "@/lib/books";
import { workbookEntries, makeWorkbookExam } from "@/lib/workbook-exams";

const getBook = (id: number) =>
  JSON.parse(
    readFileSync(
      id >= 41 && id <= 44
        ? "public/data/armenian-book" + (id - 40) + ".json"
        : "public/data/book" + id + ".json",
      "utf8",
    ),
  ) as Book;
const english = [1, 2, 3].map(getBook);
// loadWorkbookSources normalises the numeric id for every Armenian volume.
const armenian = [41, 42, 43, 44].map((id) => ({ ...getBook(id), id }));

describe("unified exam builder: content and answer integrity", () => {
  it("keeps all English source IDs unique across three books", () => {
    const entries = workbookEntries(english);
    expect(entries.length).toBeGreaterThan(1500);
    expect(new Set(entries.map((e) => e.unit.id)).size).toBe(entries.length);
    const chosen = makeWorkbookExam(english, "english", "all", "custom", entries, 40, true);
    expect(chosen.units).toHaveLength(40);
    expect(new Set(chosen.units.map((u) => u.id)).size).toBe(40);
  });

  it("retains the existing English 13-section 80-point template per book", () => {
    for (const book of english) {
      const exam = makeWorkbookExam(english, "english", String(book.id), "full", [], 0, true);
      expect(exam.bookId).toBe(book.id);
      expect(exam.units.reduce((n, u) => n + unitPoints(u), 0)).toBe(80);
      expect(new Set(exam.units.map((u) => u.id)).size).toBe(exam.units.length);
    }
  });

  it("offers all four Armenian volumes as selectable exam sources", () => {
    const entries = workbookEntries(armenian);
    expect(new Set(entries.map((entry) => entry.source))).toEqual(
      new Set(["book-41", "book-42", "book-43", "book-44"]),
    );
    expect(new Set(entries.map((entry) => entry.unit.id)).size).toBe(entries.length);
    expect(entries.length).toBeGreaterThan(2300);
    expect(
      makeWorkbookExam(armenian, "armenian", "all", "custom", entries, 20, false).units,
    ).toHaveLength(20);
    const full = makeWorkbookExam(armenian, "armenian", "all", "full", entries, 0, true);
    expect([41, 42, 43, 44]).toContain(full.bookId);
    expect(full.units.reduce((n, u) => n + unitPoints(u), 0)).toBeGreaterThanOrEqual(70); // 70 practice items; official GTC maximum is 80 points with special bundles
    for (const id of [41, 42, 43, 44]) {
      const single = makeWorkbookExam(armenian, "armenian", String(id), "full", [], 0, false);
      expect(single.bookId).toBe(id);
      expect(single.units).toHaveLength(70);
      expect(single.units.every((unit) => unit.id.startsWith(`book-${id}:`))).toBe(true);
    }
  });

  it("rejects impossible custom counts rather than silently padding with repeats", () => {
    const pool = workbookEntries(armenian).slice(0, 3);
    expect(() => makeWorkbookExam(armenian, "armenian", "all", "custom", pool, 4, true)).toThrow();
  });
});
