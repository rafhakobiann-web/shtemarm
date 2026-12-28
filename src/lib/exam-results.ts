import { questionAnswerKey, type Unit } from "@/lib/books";
import { isAnswered, scoreUnit, type UnitAnswer } from "@/components/UnitCard";

export type ExamAnswerSummary = {
  total: number;
  answered: number;
  correct: number;
  incorrect: number;
  unanswered: number;
};

/** Count individual questions, not just grouped passage/task cards. */
export function summarizeExamAnswers(
  units: readonly Unit[],
  answers: Readonly<Record<string, UnitAnswer>>,
): ExamAnswerSummary {
  let total = 0;
  let answered = 0;
  let correct = 0;

  for (const unit of units) {
    const answer = answers[unit.id];
    const result = scoreUnit(unit, answer);
    const isQuestionSet = unit.kind === "mc" || unit.kind === "num";
    const questionCount = isQuestionSet ? unit.questions.length : 1;

    for (let index = 0; index < questionCount; index += 1) {
      total += 1;
      const complete = isQuestionSet
        ? isAnswered(unit, answer, questionAnswerKey(unit, index))
        : isAnswered(unit, answer);
      if (complete) answered += 1;
      if (result.per[index] === true) correct += 1;
    }
  }

  return {
    total,
    answered,
    correct,
    incorrect: answered - correct,
    unanswered: total - answered,
  };
}
