import { describe, expect, it } from "vitest";
import { summarizeExamAnswers } from "@/lib/exam-results";
import type { Unit } from "@/lib/books";
import type { UnitAnswer } from "@/components/UnitCard";

const mc: Unit = {
  id: "reading-1",
  kind: "mc",
  label: "Reading",
  passage: "A short passage",
  questions: [
    { n: "1", stem: "Q1", options: { "1": "A", "2": "B" }, answer: "1" },
    { n: "2", stem: "Q2", options: { "1": "A", "2": "B" }, answer: "2" },
    { n: "3", stem: "Q3", options: { "1": "A", "2": "B" }, answer: "1" },
  ],
};

const set: Unit = {
  id: "set-1",
  kind: "set",
  label: "Select statements",
  passage: "Select all correct statements",
  count: 3,
  answer: [1, 3],
};

const claims: Unit = {
  id: "bio3-s1-q1",
  kind: "mc",
  label: "Claims bundle",
  passage: "Վեց պնդում",
  questions: Array.from({ length: 6 }, (_, index) => ({
    n: String(index + 1),
    stem: `Claim ${index + 1}`,
    options: { "1": "Ճիշտ է", "2": "Սխալ է", "3": "Չգիտեմ" },
    answer: index % 2 === 0 ? "1" : "2",
  })),
};

describe("summarizeExamAnswers", () => {
  it("counts individual questions inside grouped reading tasks", () => {
    const answers: Record<string, UnitAnswer> = {
      "reading-1": { mc: { "1": "1", "2": "1" } },
    };
    expect(summarizeExamAnswers([mc], answers)).toEqual({
      total: 3,
      answered: 2,
      correct: 1,
      incorrect: 1,
      notSure: 0,
      unanswered: 1,
    });
  });

  it("counts non-MC tasks as one item and leaves unanswered items distinct", () => {
    expect(summarizeExamAnswers([set], {})).toEqual({
      total: 1,
      answered: 0,
      correct: 0,
      incorrect: 0,
      notSure: 0,
      unanswered: 1,
    });
    expect(summarizeExamAnswers([set], {
      "set-1": { nums: [1, 3] },
    })).toEqual({
      total: 1,
      answered: 1,
      correct: 1,
      incorrect: 0,
      notSure: 0,
      unanswered: 0,
    });
  });

  it("does not classify the official GTC 'don't know' option as incorrect", () => {
    expect(summarizeExamAnswers([claims], {
      "bio3-s1-q1": { mc: { "1": "1", "2": "3", "3": "2" } },
    })).toEqual({
      total: 6,
      answered: 3,
      correct: 1,
      incorrect: 1,
      notSure: 1,
      unanswered: 3,
    });
  });
});
