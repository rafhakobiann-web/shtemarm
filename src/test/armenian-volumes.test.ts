import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARMENIAN_BOOKS } from "@/lib/books";

describe("Four Armenian language study volumes", () => {
  it("lists four separately navigable volumes", () => {
    expect(ARMENIAN_BOOKS.map((book) => book.id)).toEqual([41, 42, 43, 44]);
  });
  for (let part = 1; part <= 4; part++) {
    it(`validates part ${part} questions and answer keys`, () => {
      const bank = JSON.parse(readFileSync(`public/data/armenian-book${part}.json`, "utf8"));
      expect(bank.id).toBe(part === 1 ? 41 : `armenian-book${part}`);
      expect(bank.sections.length).toBeGreaterThan(0);
      let count = 0;
      for (const section of bank.sections)
        for (const unit of section.units) {
          if (unit.kind === "mc") {
            for (const question of unit.questions) {
              expect(question.stem.length).toBeGreaterThan(8);
              expect(Object.keys(question.options).length).toBeGreaterThanOrEqual(4);
              expect(question.options[question.answer]).toBeTruthy();
              count++;
            }
          } else if (unit.kind === "num") {
            for (const question of unit.questions) {
              expect(question.stem.length).toBeGreaterThan(8);
              expect(question.answer).toMatch(/^\d+$/);
              count++;
            }
          } else {
            // set / seq: a passage with a numeric answer list
            expect(unit.passage.length).toBeGreaterThan(8);
            expect(unit.answer.length).toBeGreaterThan(0);
            count++;
          }
        }
      expect(count).toBeGreaterThanOrEqual(10);
    });
  }
  it("loads part II section 6 short-answer tasks with answers from the printed key", () => {
    const bank = JSON.parse(readFileSync("public/data/armenian-book2.json", "utf8"));
    const section6 = bank.sections.find((section: { n: number }) => section.n === 6);
    const num = section6.units.find((unit: { id: string }) => unit.id === "2-ch6-num");
    expect(num.questions.map((q: { n: string; answer: string }) => `${q.n}:${q.answer}`)).toEqual([
      "1:10",
      "2:8",
      "3:6",
    ]);
    expect(num.questions.every((q: { stem: string }) => q.stem.length > 20)).toBe(true);
    const set4 = section6.units.find((unit: { id: string }) => unit.id === "2-ch6-set-4");
    const set5 = section6.units.find((unit: { id: string }) => unit.id === "2-ch6-set-5");
    expect(set4.answer).toEqual([2, 3, 4, 6, 7]);
    expect(set5.answer).toEqual([1, 5]);
    expect(set4.passage).toContain("մանրահատակ");
    expect(set5.passage).toContain("իրապաշտություն");
  });

  it("matches the supplied four-volume PDF tables of contents, without inventing headings", () => {
    const index = JSON.parse(readFileSync("public/data/armenian-source-index.json", "utf8"));
    const titles = [
      "Հնչյունաբանություն",
      "Բառագիտություն",
      "Ձևաբանություն",
      "Շարահյուսություն",
      "Կապակցված խոսք",
      "Ընդհանուր գիտելիքներ հայոց լեզվի մասին",
      "Ոճագիտություն",
      "Գրականություն",
    ];
    const pages = [
      [5, 27, 49, 98, 173, 187, 189, 194],
      [5, 30, 52, 74, 170, 184, 188, 202],
      [5, 35, 61, 97, 169, 176, 182, 190],
      [6, 38, 69, 111, 186, 198, 203, 210],
    ];
    expect(index.volumes).toHaveLength(4);
    for (const [i, volume] of index.volumes.entries()) {
      expect(volume.volume).toBe(i + 1);
      expect(volume.totalPages).toBe(256);
      expect(volume.sections.map((section: { title: string }) => section.title)).toEqual(titles);
      expect(volume.sections.map((section: { pdfPage: number }) => section.pdfPage)).toEqual(
        pages[i],
      );
      expect(
        volume.sections.every((section: { verifiedTitle: boolean }) => section.verifiedTitle),
      ).toBe(true);
    }
  });

  it("does not misrepresent Shtemarm-authored practice as official PDF transcriptions", () => {
    expect(ARMENIAN_BOOKS[0].sub).toContain("բնօրինակ");
    expect(
      ARMENIAN_BOOKS.slice(1).every((book) => book.sub.includes("ուսումնական վարժանքներ")),
    ).toBe(true);
  });

  it("loads original phonetics 1–6 with answers verified against the printed answer key", () => {
    const official = JSON.parse(
      readFileSync("public/data/armenian-book1-official-phonetics-01.json", "utf8"),
    );
    const book = JSON.parse(readFileSync("public/data/armenian-book1.json", "utf8"));
    expect(official.sourceVerified).toBe(true);
    expect(official.questions.map((q: { n: string }) => q.n)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
    ]);
    expect(official.questions.map((q: { answer: string }) => q.answer)).toEqual([
      "4",
      "4",
      "3",
      "4",
      "4",
      "3",
    ]);
    expect(book.sections[0].units[0].questions).toEqual(
      official.questions.map(
        ({
          n,
          stem,
          options,
          answer,
        }: {
          n: string;
          stem: string;
          options: Record<string, string>;
          answer: string;
        }) => ({ n, stem, options, answer }),
      ),
    );
  });

  it("aligns part I playable practice to the real eight PDF chapters without dropping questions", () => {
    const book = JSON.parse(readFileSync("public/data/armenian-book1.json", "utf8"));
    const index = JSON.parse(readFileSync("public/data/armenian-source-index.json", "utf8"));
    expect(book.sections.map((section: { title: string }) => section.title)).toEqual(
      index.volumes[0].sections.map((section: { title: string }) => section.title),
    );
    const questions = book.sections.flatMap((section: { units: Array<{ questions: unknown[] }> }) =>
      section.units.flatMap((unit) => unit.questions),
    );
    expect(questions).toHaveLength(102);
    const unitIds = book.sections.flatMap((section: { units: Array<{ id: string }> }) =>
      section.units.map((unit) => unit.id),
    );
    expect(new Set(unitIds).size).toBe(unitIds.length);
    expect(book.sections[0].units[0].questions).toHaveLength(6);
    expect(
      book.sections[7].units.reduce(
        (n: number, unit: { questions: unknown[] }) => n + unit.questions.length,
        0,
      ),
    ).toBe(24);
  });
});
