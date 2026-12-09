import { describe, expect, it } from "vitest";
import {
  buildQuestionTutorPrompt,
  normalizeQuestionTutorContext,
  QUESTION_TUTOR_PROMPT_LIMIT,
  QUESTION_TUTOR_STARTER,
} from "@/lib/question-ai-tutor";

const context = {
  subject: "Անգլերեն",
  book: "Շտեմարան 1",
  section: "Բաժին 3",
  task: "Առաջադրանք 2",
  questionNumber: "4",
  unitId: "1-3-2",
  question: "The portion of a mountain ___ trees cannot grow is called the tree line.",
  options: ["a) there", "b) that", "c) so", "d) where"],
  passage: "A short reading passage.",
};

describe("question AI tutor context", () => {
  it("includes the exact Armenian starter, question, options and source metadata", () => {
    const prompt = buildQuestionTutorPrompt(context);
    expect(prompt.startsWith(QUESTION_TUTOR_STARTER)).toBe(true);
    expect(prompt).toContain(context.question);
    expect(prompt).toContain("d) where");
    expect(prompt).toContain("Շտեմարան 1");
    expect(prompt).toContain("1-3-2");
    expect(prompt).toContain("step by step");
    expect(prompt).toContain("clarifying question");
  });

  it("drops answer keys, correct answers, explanations and student scoring data", () => {
    const secret = "THE-SECRET-CORRECT-ANSWER";
    const prompt = buildQuestionTutorPrompt(normalizeQuestionTutorContext({
      ...context,
      answer: secret,
      correct: secret,
      answerKey: secret,
      explanation: secret,
      chosen: secret,
    }));
    expect(prompt).not.toContain(secret);
    expect(prompt).not.toContain("answerKey");
  });

  it("bounds long content without losing the starter or guidance", () => {
    const prompt = buildQuestionTutorPrompt({
      ...context,
      question: "Q".repeat(5000),
      passage: "P".repeat(5000),
      options: Array.from({ length: 20 }, () => "O".repeat(500)),
    });
    expect(prompt.length).toBeLessThanOrEqual(QUESTION_TUTOR_PROMPT_LIMIT);
    expect(prompt.startsWith(QUESTION_TUTOR_STARTER)).toBe(true);
    expect(prompt).toContain("Tutor guidance:");
  });

  it("handles missing text without inventing OCR or an answer", () => {
    const prompt = buildQuestionTutorPrompt({ subject: "Ֆիզիկա", source: "PDF, էջ 12" });
    expect(prompt).toContain("Not available as text in this view");
    expect(prompt).toContain("PDF, էջ 12");
    expect(prompt).toContain("clarifying question");
  });
});
