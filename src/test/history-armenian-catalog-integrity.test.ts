import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applyArmenianDiagramCorrections,
  buildArmenianOriginalBook,
  type ArmenianDiagramCorrections,
  type ArmenianOriginalAssertions,
  type ArmenianOriginalSection,
} from "@/lib/armenian-original";

type Question = { n: string; stem: string; answer: string; options?: Record<string, string> };
type Unit = { id: string; kind: string; questions?: Question[]; answer?: unknown };
type Section = { n: number; title?: string; units: Unit[] };
type Book = { sections: Section[] };
type CatalogSection = { n: number; title: string; units: number; questions: number };
type CatalogBook = { id: number; sections: CatalogSection[]; sub?: string };

const historyBooks = [1, 2, 3].map((number) =>
  JSON.parse(readFileSync(`public/data/history-book${number}.json`, "utf8")) as Book,
);
const catalog = JSON.parse(readFileSync("src/lib/mcp/catalog.json", "utf8")) as CatalogBook[];
type HistoryBank = {
  title: string;
  verified: { method: string };
  questions: Array<{ source_run: number; num: number; answer: string }>;
};
const historyBank = JSON.parse(
  readFileSync("public/data/history-bank-book1.json", "utf8"),
) as HistoryBank;

function indexedQuestionCount(section: Section): number {
  return section.units.reduce((total, unit) =>
    total + (unit.kind === "mc" || unit.kind === "num"
      ? unit.questions?.length ?? 0
      : 1), 0);
}

describe("Armenian History I–III source data and catalog", () => {
  it("pins the currently indexed task inventory without claiming source-proof completeness", () => {
    expect(historyBooks.map((book) => book.sections.map(indexedQuestionCount))).toEqual([
      [546, 602, 59, 102, 79, 192, 121, 200],
      [259, 328, 61, 83, 88, 144, 94, 130],
      [98, 104, 20, 39, 34, 103, 58, 149],
    ]);
  });

  it("keeps all three book catalogs synchronized with their actual indexed tasks", () => {
    historyBooks.forEach((book, index) => {
      const entry = catalog.find((item) => item.id === 21 + index);
      expect(entry, `Missing History book ${index + 1} catalog entry`).toBeDefined();
      expect(entry?.sections).toHaveLength(book.sections.length);
      book.sections.forEach((section, sectionIndex) => {
        const listed = entry?.sections[sectionIndex];
        expect(listed?.n).toBe(section.n);
        expect(listed?.units).toBe(section.units.length);
        expect(listed?.questions).toBe(indexedQuestionCount(section));
      });
    });
  });

  it("has unique unit IDs and valid answer references across every history book", () => {
    historyBooks.forEach((book, bookIndex) => {
      const unitIds = new Set<string>();
      book.sections.forEach((section) => section.units.forEach((unit) => {
        expect(unit.id.trim()).toBeTruthy();
        expect(unitIds.has(unit.id), `Duplicate History ${bookIndex + 1} unit ${unit.id}`).toBe(false);
        unitIds.add(unit.id);
        if (unit.kind === "mc") {
          expect(unit.questions?.length).toBeGreaterThan(0);
          unit.questions?.forEach((question) => {
            expect(question.stem.trim()).toBeTruthy();
            expect(question.options).toBeDefined();
            expect(question.options?.[question.answer]?.trim()).toBeTruthy();
          });
        } else if (unit.kind === "set" || unit.kind === "seq") {
          expect(Array.isArray(unit.answer)).toBe(true);
          if (unit.kind === "seq") expect((unit.answer as unknown[]).length).toBeGreaterThan(0);
        }
      }));
    });
  });

  it("does not present the auxiliary History bank as fully verified", () => {
    expect(historyBank.title).toContain("մասամբ ստուգված");
    expect(historyBank.verified.method).toContain("Full review of other imported entries remains pending.");
    const sourceRun20 = Object.fromEntries(
      historyBank.questions
        .filter((question) => question.source_run === 20)
        .map((question) => [question.num, question.answer]),
    );
    expect(sourceRun20).toMatchObject({
      "1": "3",
      "3": "4",
      "4": "1",
      "7": "2",
    });
  });

  it("uses the printed Book I answer table on page 429 for the source-checked section 5 items", () => {
    const section = historyBooks[0].sections.find((item) => item.n === 5);
    const unit = section?.units.find((item) => item.id === "1-5-Գ-3");
    const answers = Object.fromEntries((unit?.questions ?? []).map((question) => [question.n, question.answer]));
    // Zangak 2018 History I, printed answer table, page 429.
    expect(answers).toMatchObject({
      "1": "3",
      "3": "4",
      "4": "1",
      "6": "3",
      "7": "2",
    });
  });
});

describe("Armenian Language I official transcription and catalog", () => {
  const sources = Array.from({ length: 8 }, (_, index) =>
    JSON.parse(readFileSync(`public/data/armenian-official-1-section${index + 1}.json`, "utf8")) as ArmenianOriginalSection,
  );
  const assertions = JSON.parse(
    readFileSync("public/data/armenian-official-1-assertions.json", "utf8"),
  ) as ArmenianOriginalAssertions;
  const corrections = JSON.parse(
    readFileSync("public/data/armenian-official-1-diagrams.json", "utf8"),
  ) as ArmenianDiagramCorrections;
  const built = buildArmenianOriginalBook(
    applyArmenianDiagramCorrections(sources, corrections),
    assertions,
  );

  it("includes the second-section item 32 once its four options are restored from the clean PDF", () => {
    expect(sources[1].reviewRequiredMC).not.toContain("32");
    const item = sources[1].mc.find((question) => question.n === "32");
    expect(item?.reviewRequired).toBeFalsy();
    expect(Object.keys(item?.options ?? {})).toHaveLength(4);
    expect(indexedQuestionCount(built.sections[1])).toBe(181);
  });

  it("pins the actual Book I source-loader counts after diagram corrections", () => {
    expect(built.sections.map(indexedQuestionCount)).toEqual([
      200, 180, 322, 394, 35, 12, 22, 228, 288,
    ]);
    expect(built.sections.reduce((sum, section) => sum + indexedQuestionCount(section), 0)).toBe(1681);
  });

  it("keeps the official eight sections and the 48 assertion groups represented in the catalog", () => {
    const entry = catalog.find((item) => item.id === 41);
    expect(entry).toBeDefined();
    expect(entry?.sections).toHaveLength(9);
    expect(entry?.sections.map((section) => section.title)).toEqual([
      "Հնչյունաբանություն",
      "Բառագիտություն",
      "Ձևաբանություն",
      "Շարահյուսություն",
      "Կապակցված խոսք",
      "Ընդհանուր գիտելիքներ հայոց լեզվի մասին",
      "Ոճագիտություն",
      "Գրականություն",
      "Պնդումների փունջ",
    ]);
    built.sections.forEach((section, index) => {
      const listed = entry?.sections[index];
      expect(listed?.n).toBe(section.n);
      expect(listed?.units).toBe(section.units.length);
      expect(listed?.questions).toBe(indexedQuestionCount(section));
    });
  });

  it("does not label the small Armenian II–IV practice samples as complete official books", () => {
    [42, 43, 44].forEach((id) => {
      const entry = catalog.find((item) => item.id === id);
      expect(entry?.sub).toContain("ուսումնական վարժանքներ");
      expect(entry?.sections.reduce((sum, section) => sum + section.questions, 0)).toBe(10);
    });
  });
});
