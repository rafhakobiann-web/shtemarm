export const QUESTION_TUTOR_STARTER = "Կօգնե՞ս ինձ այս հարցով";
export const QUESTION_TUTOR_EVENT = "shtemarm:tutor-question";
export const QUESTION_TUTOR_PROMPT_LIMIT = 2000;

/** Student-visible question data only. Answer keys and scoring data intentionally
 * have no place in this contract, including when a caller supplies extra fields. */
export type QuestionTutorContext = {
  question?: string | undefined;
  options?: readonly string[] | undefined;
  passage?: string | undefined;
  instruction?: string | undefined;
  imageUrls?: readonly string[] | undefined;
  imageDescriptions?: readonly string[] | undefined;
  subject?: string | undefined;
  book?: string | undefined;
  section?: string | undefined;
  chapter?: string | undefined;
  task?: string | undefined;
  questionNumber?: string | undefined;
  unitId?: string | undefined;
  source?: string | undefined;
};

const text = (value: unknown, limit = 1600) =>
  typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ").trim().slice(0, limit) : "";
const list = (value: unknown, itemLimit = 500) =>
  Array.isArray(value) ? value.slice(0, 12).map(item => text(item, itemLimit)).filter(Boolean) : [];

/** Drop unknown event fields and bound every value before it reaches the tutor. */
export function normalizeQuestionTutorContext(value: unknown): QuestionTutorContext {
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const context: QuestionTutorContext = {
    question: text(input["question"]),
    options: list(input["options"]),
    passage: text(input["passage"]),
    instruction: text(input["instruction"], 400),
    imageUrls: list(input["imageUrls"], 240).slice(0, 3),
    imageDescriptions: list(input["imageDescriptions"], 240).slice(0, 3),
    subject: text(input["subject"], 100),
    book: text(input["book"], 140),
    section: text(input["section"], 140),
    chapter: text(input["chapter"], 140),
    task: text(input["task"], 80),
    questionNumber: text(input["questionNumber"], 50),
    unitId: text(input["unitId"], 160),
    source: text(input["source"], 180),
  };
  return context;
}

/** Build one bounded prompt. The required Armenian starter and teaching guidance
 * are reserved first, so long passages cannot displace them or the question stem. */
export function buildQuestionTutorPrompt(value: QuestionTutorContext): string {
  const context = normalizeQuestionTutorContext(value);
  const guidance = "\n\nTutor guidance: Use only the student-shared context above. Teach step by step, do not respond with only a final answer, and ask a clarifying question when the question or image context is incomplete or ambiguous. Preserve the question's language while using the student's selected interface language for explanations.";
  let prompt = `${QUESTION_TUTOR_STARTER}\n\nStudent-shared question context (no answer key is provided):`;
  let remaining = QUESTION_TUTOR_PROMPT_LIMIT - guidance.length;

  const append = (label: string, body: string, cap: number) => {
    if (!body || remaining < label.length + 8) return;
    const available = Math.min(cap, remaining - label.length - 4);
    if (available <= 0) return;
    const clipped = body.length > available ? body.slice(0, Math.max(0, available - 1)).trimEnd() + "…" : body;
    const section = `\n${label}: ${clipped}`;
    prompt += section;
    remaining -= section.length;
  };

  const metadata = [
    context.subject && `Subject: ${context.subject}`,
    context.book && `Book/source: ${context.book}`,
    context.section && `Section: ${context.section}`,
    context.chapter && `Chapter: ${context.chapter}`,
    context.task && `Task: ${context.task}`,
    context.questionNumber && `Question: ${context.questionNumber}`,
    context.unitId && `Question ID: ${context.unitId}`,
    context.source && `Source reference: ${context.source}`,
  ].filter(Boolean).join(" | ");
  append("Location", metadata, 430);
  append("Question text", context.question || "Not available as text in this view.", 560);
  append("Answer options", (context.options ?? []).join("\n"), 520);
  append("Passage/context", context.passage || "", 650);
  append("Instruction", context.instruction || "", 220);
  append("Image URL/reference", (context.imageUrls ?? []).join("\n"), 300);
  append("Accessible image/source description", (context.imageDescriptions ?? []).join("\n"), 300);

  return (prompt + guidance).slice(0, QUESTION_TUTOR_PROMPT_LIMIT);
}
