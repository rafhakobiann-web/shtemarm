import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Printer } from "@/components/icons";
import { PrintThemeControl } from "@/components/PrintThemeControl";
import { AnswerSheet, UnifiedExamHeader, UnifiedExamInstructions, buildAnswerRows, unifiedSubjectLabel } from "@/components/UnifiedExamSheet";
import { ExamAnswerForm } from "@/components/ExamAnswerForm";
import { UnitCard, scoreUnit, isAnswered, type UnitAnswer } from "@/components/UnitCard";
import { KIND_HY, questionAnswerKey, type Unit } from "@/lib/books";
import { summarizeExamAnswers } from "@/lib/exam-results";
import { useHistoryProgress } from "@/lib/history-progress";
import { useTx } from "@/lib/lang";
import { recordUnitMistakes } from "@/lib/unitMistakes";
import { playFeedbackSound } from "@/lib/feedback-sound";
import { useTabSwitchGuard } from "@/lib/strict-exam";

export function HistorySession({
  units,
  title,
  minutes,
  practice,
  onExit,
  recordResult,
  subjectId,
  strict = false,
}: {
  units: Unit[];
  title: string;
  minutes: number;
  practice: boolean;
  onExit: () => void;
  recordResult?: (correct: number, total: number) => void;
  subjectId?: string;
  /** No-help exam: no AI/explanation/translation and tab switching is tracked. */
  strict?: boolean;
}) {
  const tx = useTx();
  const { addExam } = useHistoryProgress();
  const [answers, setAnswers] = useState<Record<string, UnitAnswer>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [review, setReview] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [deadline] = useState(() => (minutes ? Date.now() + minutes * 60000 : null));
  const [remaining, setRemaining] = useState(minutes * 60);
  const saved = useRef(false);
  const strictMode = strict === true;
  const { tabSwitches, warning: tabWarning, dismissWarning, markPrinting } = useTabSwitchGuard(strictMode && !finished);
  const formOpen = strictMode && !finished && showForm;
  const score = units.reduce((s, u) => s + scoreUnit(u, answers[u.id]).got, 0);
  const total = units.reduce((s, u) => s + scoreUnit(u, undefined).total, 0);
  const summary = useMemo(() => summarizeExamAnswers(units, answers), [units, answers]);
  const answerRows = useMemo(() => buildAnswerRows(units, answers), [units, answers]);
  const printSubject = unifiedSubjectLabel(subjectId, title);
  const firstIncompleteIndex = units.findIndex((u) => {
    if (u.kind === "mc" || u.kind === "num") {
      return u.questions.some((_, questionIndex) =>
        !isAnswered(u, answers[u.id], questionAnswerKey(u, questionIndex)),
      );
    }
    return !isAnswered(u, answers[u.id]);
  });
  const finish = useCallback(() => {
    if (saved.current) return;
    saved.current = true;
    setFinished(true);
    setConfirm(false);
    setShowForm(false);
    playFeedbackSound("complete");
    recordUnitMistakes(subjectId ?? title, units, answers);
    if (recordResult) recordResult(score, total);
    else addExam(score, total);
  }, [score, total, addExam, recordResult, subjectId, title, units, answers]);
  useEffect(() => {
    if (!deadline || finished) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (!left) finish();
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [deadline, finished, finish]);
  useEffect(() => {
    if (finished) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [finished]);
  const unit = units[index];
  const unitId = unit?.id ?? "";
  const changeAnswer = useCallback((value: UnitAnswer) => {
    if (!finished && !checked[unitId]) setAnswers((current) => ({ ...current, [unitId]: value }));
  }, [checked, finished, unitId]);
  const revealAnswer = useCallback(() => finished || !!checked[unitId], [checked, finished, unitId]);
  const tutorContext = useMemo(() => ({ subject: title, book: title, section: unit?.label ?? "" }), [title, unit?.label]);
  const header = useMemo(() => (
    <p className="text-sm font-bold text-muted-foreground">
      {index + 1} / {units.length} · {unit?.label}
    </p>
  ), [index, units.length, unit?.label]);
  const printUnits = useMemo(() => {
    // A reading text is shared by several questions. Print it once instead of
    // repeating the same passage on every question page.
    const seen = new Set<string>();
    return units.map((printUnit, i) => {
      const passage = printUnit.passage.trim();
      if (!passage) return { unit: printUnit, index: i };
      if (seen.has(passage)) return { unit: { ...printUnit, passage: "" }, index: i };
      seen.add(passage);
      return { unit: printUnit, index: i };
    });
  }, [units]);
  if (!unit) return null;
  return (
    <div className="sht-history-session mx-auto max-w-4xl space-y-5 pb-12">
      <div className="space-y-3 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-5 shadow-sm sm:p-7">
        <p className={strictMode
          ? "inline-flex rounded-full border border-destructive/30 bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive"
          : "inline-flex rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary"}>
          {tx(strictMode ? "Քննություն · առանց օգնության" : practice ? "Ուսուցում" : "Քննություն")}
        </p>
        <h1 className="text-2xl font-black leading-tight sm:text-3xl">{title}</h1>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span>{tx("Պատասխանած՝ {n} / {total}", { n: summary.answered, total: summary.total })}</span>
          {strictMode && (
            <span className="font-bold text-destructive">
              {tx("Ներդիրների փոխում՝ {n}", { n: tabSwitches })}
            </span>
          )}
          {deadline && (
            <span
              role="timer"
              aria-label={tx("Մնացած ժամանակ")}
              className={remaining < 60 ? "font-bold text-destructive" : "font-mono"}
            >
              {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
            </span>
          )}
        </div>
        <progress
          className="h-2 w-full overflow-hidden rounded-full accent-primary"
          max={summary.total}
          value={summary.answered}
          aria-label={tx("Առաջընթաց")}
        />
        <div className="no-print flex flex-wrap items-center justify-end gap-2">
          {strictMode && !finished && (
            <Button
              type="button"
              variant={showForm ? "default" : "outline"}
              onClick={() => setShowForm((open) => !open)}
            >
              {tx(showForm ? "Վերադառնալ հարցերին" : "Անցնել ձևաթղթին")}
            </Button>
          )}
          <PrintThemeControl />
          <Button
            type="button"
            variant="outline"
            onClick={() => { markPrinting(true); window.print(); }}
          >
            <Printer className="mr-2 size-4" />{tx("Ներբեռնել PDF / Տպել")}
          </Button>
        </div>
      </div>
      {strictMode && tabWarning && !finished && (
        <div role="alert" className="no-print rounded-2xl border-2 border-destructive/60 bg-destructive/10 p-4 text-sm">
          <p className="font-black text-destructive">{tx("Առանց օգնության ռեժիմ")}</p>
          <p className="mt-1">
            {tx("Դուք լքել եք քննության ներդիրը։ Ներդիրների փոխումը թույլատրված չէ։ Փորձեր՝ {n}։", { n: tabSwitches })}
          </p>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={dismissWarning}>
            {tx("Շարունակել")}
          </Button>
        </div>
      )}
      {finished && (
        <section role="status" className="space-y-4 rounded-3xl border bg-secondary p-6">
          <h2 className="text-2xl font-black">
            {tx("Արդյունք՝ {score} / {total}", { score, total })}
          </h2>
          <p>
            {tx("Ճշտություն")}: {total ? Math.round((score / total) * 100) : 0}%
          </p>
          <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            <div className="rounded-xl border bg-card p-3">
              <strong className="block text-xl text-success">{summary.correct}</strong>
              <span className="text-xs text-muted-foreground">{tx("Ճիշտ")}</span>
            </div>
            <div className="rounded-xl border bg-card p-3">
              <strong className="block text-xl text-destructive">{summary.incorrect}</strong>
              <span className="text-xs text-muted-foreground">{tx("Սխալ")}</span>
            </div>
            <div className="rounded-xl border bg-card p-3">
              <strong className="block text-xl">{summary.notSure}</strong>
              <span className="text-xs text-muted-foreground">{tx("Չգիտեմ")}</span>
            </div>
            <div className="rounded-xl border bg-card p-3">
              <strong className="block text-xl">{summary.unanswered}</strong>
              <span className="text-xs text-muted-foreground">{tx("Չպատասխանված")}</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {tx("Պատասխանված՝ {n} / {total}", { n: summary.answered, total: summary.total })}
          </p>
          {strictMode && (
            <p className="text-sm font-semibold text-destructive">
              {tx("Առանց օգնության ռեժիմ · ներդիրների փոխում՝ {n}", { n: tabSwitches })}
            </p>
          )}
          <div className="no-print">
            <AnswerSheet subject={printSubject} rows={answerRows} score={score} total={total} finished />
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <Button onClick={() => setReview(!review)}>
              {tx(review ? "Թաքցնել պատասխանները" : "Վերանայել պատասխանները")}
            </Button>
            <Button variant="outline" onClick={onExit}>
              {tx("Նոր թեստ")}
            </Button>
          </div>
        </section>
      )}
      {(!finished || review) && !formOpen && (
        <div className="no-print space-y-5">
          <nav
            aria-label={tx("Առաջադրանքներ")}
            className="flex gap-2 overflow-x-auto overscroll-x-contain rounded-2xl border bg-card p-3 pb-3 shadow-sm [scrollbar-width:thin]"
          >
            {units.map((u, i) => {
              const complete = isAnswered(u, answers[u.id]);
              const partial = !complete && (u.kind === "mc" || u.kind === "num")
                ? u.questions.some((_, questionIndex) =>
                    isAnswered(u, answers[u.id], questionAnswerKey(u, questionIndex)),
                  )
                : false;
              const status = complete ? tx("Պատասխանած") : partial ? tx("Մասամբ պատասխանած") : tx("Չպատասխանած");
              return (
                <button
                  key={u.id}
                  type="button"
                  aria-label={tx("Առաջադրանք {n} · {status}", { n: i + 1, status })}
                  aria-current={index === i ? "step" : undefined}
                  aria-pressed={index === i}
                  title={status}
                  onClick={() => setIndex(i)}
                  className={`h-11 min-w-11 shrink-0 rounded-xl border-2 px-2 text-sm font-bold transition-[border-color,background-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 motion-reduce:transition-none ${
                    index === i ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : complete ? "border-success/40 bg-success/10 text-foreground"
                    : partial ? "border-amber-500/40 bg-amber-500/10 text-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </nav>
          <UnitCard
            key={unit.id}
            unit={unit}
            instruction={tx(KIND_HY[unit.kind])}
            tutorContext={tutorContext}
            value={answers[unit.id]}
            onChange={changeAnswer}
            showTutor={!strictMode && !finished}
            allowHelp={!strictMode}
            revealed={revealAnswer}
            header={header}
          />
          <div className="no-print flex flex-wrap justify-between gap-3">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
              {tx("Նախորդը")}
            </Button>
            {practice && !strictMode && !finished && (
              <Button
                disabled={!answers[unit.id] || checked[unit.id]}
                onClick={() => {
                  const result = scoreUnit(unit, answers[unit.id]);
                  playFeedbackSound(result.got === result.total ? "correct" : "wrong");
                  setChecked((c) => ({ ...c, [unit.id]: true }));
                }}
              >
                {tx("Ստուգել պատասխանը")}
              </Button>
            )}
            <Button
              variant="outline"
              disabled={index === units.length - 1}
              onClick={() => setIndex((i) => i + 1)}
            >
              {tx("Հաջորդը")}
            </Button>
          </div>
        </div>
      )}
      {formOpen && (
        <div className="no-print space-y-4">
          <ExamAnswerForm
            subject={printSubject}
            units={units}
            answers={answers}
            onChange={(unitId, value) => {
              if (!finished && !checked[unitId]) setAnswers((current) => ({ ...current, [unitId]: value }));
            }}
          />
          <Button type="button" variant="outline" className="w-full" onClick={() => setShowForm(false)}>
            {tx("Վերադառնալ հարցերին")}
          </Button>
        </div>
      )}
      <section className="sht-exam-print-sheet hidden print:block" aria-label={tx("Տպվող քննություն")}>
        <UnifiedExamHeader subject={printSubject} />
        <UnifiedExamInstructions />
        <p className="sht-exam-print-count">{units.length} {tx("առաջադրանք")}</p>
        <ol className="sht-exam-print-list">
          {printUnits.map(({ unit: printUnit, index: i }) => (
            <li key={printUnit.id} className="sht-exam-print-question">
              <p className="sht-exam-print-label">{i + 1}. {printUnit.label}</p>
              <UnitCard
                unit={printUnit}
                instruction={tx(KIND_HY[printUnit.kind])}
                value={undefined}
                onChange={() => undefined}
                showTutor={false}
                allowHelp={false}
                revealed={() => false}
              />
              <p className="sht-exam-print-answer">
                {tx("Պատասխան")}: ______________________________________________________
              </p>
            </li>
          ))}
        </ol>
        <AnswerSheet
          subject={printSubject}
          rows={answerRows}
          score={score}
          total={total}
          finished={finished}
          className="sht-exam-print-answer-sheet"
        />
      </section>
      {!finished && (
        <div className="no-print rounded-2xl border bg-card p-4 space-y-3">
          {confirm ? (
            <>
              <p>
                {tx("Ավարտե՞լ թեստը։ Չպատասխանած հարցեր՝ {n}։ Դրանք կստանան 0 միավոր։", { n: summary.unanswered })}
              </p>
              <div className="flex flex-wrap gap-2">
                {firstIncompleteIndex >= 0 && (
                  <Button variant="outline" onClick={() => { setIndex(firstIncompleteIndex); setConfirm(false); setShowForm(false); }}>
                    {tx("Անցնել չպատասխանվածին")}
                  </Button>
                )}
                <Button onClick={finish}>{tx("Այո, ավարտել")}</Button>
                <Button variant="outline" onClick={() => setConfirm(false)}>
                  {tx("Շարունակել")}
                </Button>
              </div>
            </>
          ) : (
            <Button className="w-full" onClick={() => setConfirm(true)}>
              {tx("Ավարտել և տեսնել արդյունքը")}
            </Button>
          )}
          <details>
            <summary className="cursor-pointer text-sm text-muted-foreground">
              {tx("Դադարեցնել թեստը")}
            </summary>
            <p className="my-2 text-sm">{tx("Ընթացիկ պատասխանները չեն պահպանվի։")}</p>
            <Button variant="outline" onClick={onExit}>
              {tx("Վերադառնալ կարգավորումներին")}
            </Button>
          </details>
        </div>
      )}
    </div>
  );
}
