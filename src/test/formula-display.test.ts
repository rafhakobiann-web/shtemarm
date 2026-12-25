import { describe, expect, it } from "vitest";
import { formulaLines } from "@/lib/formulaDisplay";
import { MATH_HANDBOOK_TOPICS } from "@/lib/mathHandbook";
import { SCIENCE_FORMULAS } from "@/lib/scienceFormulaHandbook";

const all = [...MATH_HANDBOOK_TOPICS, ...SCIENCE_FORMULAS];
const words = (formula: string) => formula.match(/\\text\{[^}]*\}/g)?.map(word => word.slice(6, -1)).join(" ") ?? "";
const outsideMath = (line: string) => line.replace(/\$[^$]*\$/g, " ");

describe("formula display", () => {
  it("shows the words of every formula in the page language", () => {
    for (const { id, formula } of all) {
      const hy = formulaLines(formula, "hy");
      expect(hy.map(outsideMath).join(" "), id).not.toMatch(/[A-Za-z]{3,}|[А-Яа-я]/);
      expect(words(hy.join(" ")), id).not.toMatch(/[A-Za-z]{2,}|[А-Яа-я]/);
      expect(formulaLines(formula, "en").join(" "), id).not.toMatch(/[Ա-֏А-Яа-я]/);
      expect(formulaLines(formula, "ru").join(" "), id).not.toMatch(/[Ա-֏]/);
    }
  });

  it("keeps math delimiters balanced on every line", () => {
    for (const { id, formula } of all) {
      for (const line of formulaLines(formula, "hy")) {
        expect(line.split("$").length % 2, `${id}: ${line}`).toBe(1);
      }
    }
  });

  it("puts separate rules on separate lines", () => {
    expect(formulaLines("$a=1,\\quad b=2$; $c=3$", "en")).toEqual(["$a=1$", "$b=2$", "$c=3$"]);
  });
});
