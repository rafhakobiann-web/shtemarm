import { Bot } from "@/components/icons";
import { useLang } from "@/lib/lang";
import {
  QUESTION_TUTOR_EVENT,
  QUESTION_TUTOR_STARTER,
  normalizeQuestionTutorContext,
  type QuestionTutorContext,
} from "@/lib/question-ai-tutor";

export function QuestionAiTutorAction({ context }: { context: QuestionTutorContext }) {
  const lang = useLang();
  const label = lang === "en" ? "Can you help me with this question?"
    : lang === "ru" ? "Поможешь мне с этим вопросом?"
      : QUESTION_TUTOR_STARTER;
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      aria-controls="study-ai-panel"
      data-question-ai-tutor
      onClick={() => window.dispatchEvent(new CustomEvent(QUESTION_TUTOR_EVENT, {
        detail: normalizeQuestionTutorContext(context),
      }))}
      className="mt-3 inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-left text-xs font-semibold leading-5 text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Bot className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words">{label}</span>
    </button>
  );
}
