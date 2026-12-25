import { describe, expect, it } from "vitest";
import type { Unit } from "@/lib/books";
import { publicLearningUnits } from "@/lib/guest-preview";
const source = (id: number): Unit => ({
  id: `1-3-${id}`, label: String(id), kind: "mc", passage: `Original text ${id}`,
  questions: [
    { n: "1", stem: "A", options: { a: "A", b: "B" }, answer: "a" },
    { n: "2", stem: "B", options: { a: "A", b: "B" }, answer: "b" },
  ],
});
describe("public workbook visibility", () => {
  const units = [source(1), source(2), source(3), source(4)];
  it("offers every complete task without requiring an account", () => {
    expect(publicLearningUnits(units)).toBe(units);
    expect(publicLearningUnits(units).map(u => u.id)).toEqual(["1-3-1", "1-3-2", "1-3-3", "1-3-4"]);
    expect((publicLearningUnits(units)[0] as Extract<Unit, {kind:"mc"}>).questions).toHaveLength(2);
    expect(publicLearningUnits([])).toEqual([]);
  });
  it("never changes source records or progress IDs", () => {
    const original = units.map(u => u.id);
    publicLearningUnits(units);
    expect(units.map(u => u.id)).toEqual(original);
    expect(units).toHaveLength(4);
  });
});
