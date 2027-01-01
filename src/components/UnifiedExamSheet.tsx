import { cn } from "@/lib/utils";
import { questionAnswerKey, type Unit } from "@/lib/books";
import { scoreUnit, type UnitAnswer } from "@/components/UnitCard";

export const UNIFIED_EXAM_HEADER = "ՄԻԱՍՆԱԿԱՆ ՔՆՆՈՒԹՅՈՒՆ 2026 ՀՈՒՆԻՍ";

const SUBJECT_LABELS: Record<string, string> = {
  english: "ԱՆԳԼԵՐԵՆ",
  armenian: "ՀԱՅՈՑ ԼԵԶՈՒ ԵՎ ԳՐԱԿԱՆՈՒԹՅՈՒՆ",
  history: "ՀԱՅՈՑ ՊԱՏՄՈՒԹՅՈՒՆ",
  biology: "ԿԵՆՍԱԲԱՆՈՒԹՅՈՒՆ",
  physics: "ՖԻԶԻԿԱ",
  chemistry: "ՔԻՄԻԱ",
  geography: "ԱՇԽԱՐՀԱԳՐՈՒԹՅՈՒՆ",
  russian: "ՌՈՒՍԱՑ ԼԵԶՈՒ",
  math: "ՄԱԹԵՄԱՏԻԿԱ",
};

/** Official Armenian unified-exam subject heading. */
export function unifiedSubjectLabel(subjectId?: string, fallback = "ՔՆՆՈՒԹՅՈՒՆ") {
  return (subjectId && SUBJECT_LABELS[subjectId]) || fallback.toUpperCase();
}

export function UnifiedExamHeader({
  subject,
  testNumber = 1,
}: {
  subject: string;
  testNumber?: number;
}) {
  return (
    <header className="sht-unified-header">
      <p className="sht-unified-kicker">{UNIFIED_EXAM_HEADER}</p>
      <p className="sht-unified-subject">{subject}</p>
      <p className="sht-unified-test">ԹԵՍՏ {testNumber}</p>
      <div className="sht-unified-fields">
        <span>
          Խմբի համարը <span className="sht-unified-box" aria-hidden="true" />
        </span>
        <span>
          Նստարանի համարը <span className="sht-unified-box" aria-hidden="true" />
        </span>
      </div>
    </header>
  );
}

export function UnifiedExamInstructions() {
  return (
    <section className="sht-unified-instructions" aria-label="Քննության հրահանգներ">
      <h2>Հարգելի՛ դիմորդ</h2>
      <p>
        Խորհուրդ ենք տալիս առաջադրանքները կատարել ըստ հերթականության։ Ուշադիր կարդացե՛ք
        յուրաքանչյուր առաջադրանք և պատասխանների առաջարկվող տարբերակները։ Եթե Ձեզ չի հաջողվում
        որևէ առաջադրանքի անմիջապես պատասխանել, ժամանակը խնայելու նպատակով կարող եք այն բաց
        թողնել և դրան անդրադառնալ ավելի ուշ։ Ձեր առջև դրված թեստ-գրքույկի էջերի դատարկ մասերը
        Դուք ազատորեն կարող եք օգտագործել սևագրության համար։ Թեստ-գրքույկը չի ստուգվում։
        Ստուգվում է միայն պատասխանների ձևաթուղթը։ Առաջադրանքները կատարելուց հետո չմոռանաք
        պատասխանները ուշադիր և խնամքով նշել պատասխանների ձևաթղթում։ Պատասխանների ձևաթղթի
        ճիշտ լրացումից է կախված Ձեր քննական միավորը։ Ցանկանում ենք հաջողություն։
      </p>
    </section>
  );
}

export type AnswerSheetStatus = "correct" | "wrong" | "empty";

export type AnswerSheetRow = {
  n: number;
  printed: string;
  chosen: string;
  correct: string;
  status: AnswerSheetStatus;
};

/** Build one answer-sheet row for each separately graded response. */
export function buildAnswerRows(
  units: readonly Unit[],
  answers: Readonly<Record<string, UnitAnswer>>,
): AnswerSheetRow[] {
  const rows: AnswerSheetRow[] = [];
  for (const unit of units) {
    const answer = answers[unit.id];
    const result = scoreUnit(unit, answer);
    if (unit.kind === "mc" || unit.kind === "num") {
      unit.questions.forEach((question, index) => {
        const key = questionAnswerKey(unit, index);
        const raw = answer?.mc?.[key] ?? "";
        const chosen = raw || "—";
        const correct = question.answer;
        const status: AnswerSheetStatus = !raw
          ? "empty"
          : result.per?.[index]
            ? "correct"
            : "wrong";
        rows.push({ n: rows.length + 1, printed: question.n, chosen, correct, status });
      });
      continue;
    }

    const label = unit.label || String(rows.length + 1);
    if (unit.kind === "match") {
      const chosenPairs = Object.entries(unit.answer)
        .map(([left]) => `${left}–${answer?.match?.[left] ?? "—"}`)
        .join(", ");
      const correctPairs = Object.entries(unit.answer)
        .map(([left, right]) => `${left}–${right}`)
        .join(", ");
      const empty = !answer?.match || !Object.values(answer.match).some((value) => value != null);
      const status: AnswerSheetStatus = empty ? "empty" : result.per?.[0] ? "correct" : "wrong";
      rows.push({
        n: rows.length + 1,
        printed: label,
        chosen: empty ? "—" : chosenPairs,
        correct: correctPairs,
        status,
      });
      continue;
    }

    const selected = answer?.none ? "Ոչ մեկը" : (answer?.nums ?? []).filter((value) => value != null).join(", ");
    const empty = !selected;
    const correct = unit.answer.length ? unit.answer.join(", ") : "Ոչ մեկը";
    const status: AnswerSheetStatus = empty ? "empty" : result.per?.[0] ? "correct" : "wrong";
    rows.push({
      n: rows.length + 1,
      printed: label,
      chosen: empty ? "—" : selected,
      correct,
      status,
    });
  }
  return rows;
}

export function AnswerSheet({
  subject,
  rows,
  score,
  total,
  finished = false,
  className,
  showHeader = true,
}: {
  subject: string;
  rows: readonly AnswerSheetRow[];
  score?: number;
  total?: number;
  finished?: boolean;
  className?: string;
  showHeader?: boolean;
}) {
  const answered = rows.filter((row) => row.status !== "empty").length;
  return (
    <section
      className={cn("sht-answer-sheet", className)}
      aria-label="Պատասխանների ձևաթուղթ"
    >
      {showHeader && <UnifiedExamHeader subject={subject} />}
      <div className="sht-answer-sheet-heading">
        <h2>Պատասխանների ձևաթուղթ</h2>
        {finished && score !== undefined && total !== undefined ? (
          <p className="sht-answer-sheet-result">
            Քննական միավոր՝ <strong>{score}</strong> / {total}
            {total ? ` · ${Math.round((score / total) * 100)}%` : ""}
          </p>
        ) : (
          <p className="sht-answer-sheet-help">
            Յուրաքանչյուր հարցի համար նշե՛ք մեկ պատասխան։
          </p>
        )}
      </div>
      {finished && (
        <p className="sht-answer-sheet-progress">
          Պատասխանված՝ {answered} / {rows.length}
        </p>
      )}
      <div className={cn("sht-answer-sheet-columns", !finished && "is-blank")} aria-hidden="true">
        <span>Հարց</span>
        <span>Ձեր պատասխանը</span>
        {finished && <span>Ճիշտ</span>}
        {finished && <span>Նշում</span>}
      </div>
      <div className={cn("sht-answer-sheet-grid", !finished && "is-blank")}>
        {rows.map((row) => (
          <div
            key={row.n}
            className={cn(
              "sht-answer-sheet-row",
              !finished && "is-blank-row",
              finished && row.status === "correct" && "is-correct",
              finished && row.status === "wrong" && "is-wrong",
              finished && row.status === "empty" && "is-empty",
            )}
          >
            <span className="sht-answer-sheet-n">{row.n}</span>
            {finished ? (
              <span className="sht-answer-sheet-chosen">{row.chosen}</span>
            ) : (
              <span className="sht-answer-sheet-blank" aria-hidden="true" />
            )}
            {finished && <span className="sht-answer-sheet-correct">{row.correct}</span>}
            {finished && (
              <span className="sht-answer-sheet-mark" aria-hidden="true">
                {row.status === "correct" ? "✓" : row.status === "wrong" ? "✗" : "–"}
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="sht-answer-sheet-foot">
        {finished
          ? "Թեստ-գրքույկը չի ստուգվում։ Ստուգվում է միայն պատասխանների ձևաթուղթը։"
          : "Պատասխանները նշե՛ք այս ձևաթղթում։ Թեստ-գրքույկը չի ստուգվում։"}
      </p>
    </section>
  );
}
