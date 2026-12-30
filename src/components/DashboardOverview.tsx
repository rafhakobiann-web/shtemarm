import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, RotateCcw } from "@/components/icons";
import type { Progress } from "@/lib/progress";
import { progressSummary } from "@/lib/dashboard-summary";
import { useLang } from "@/lib/lang";
import { ALL_BOOKS } from "@/lib/books";
import { readRecentStudy, RECENT_STUDY_EVENT, RECENT_STUDY_KEY, type RecentStudy } from "@/lib/recent-study";
import "../answer-sheet-overview.css";

type Props = { name?: string | null; progress: Progress };

/** Number of bubbles on the answer sheet; each one stands for a fixed share of answers. */
const SHEET_BUBBLES = 20;

type BubbleState = "correct" | "wrong" | "empty";

const COPY = {
  hy: {
    greeting:"Քո ուսումնական տարածքը", heading:"Քննությանը՝ քո տեմպով։",
    subtitle:"Շարունակիր վերջին բաժնից կամ ընտրիր առարկան՝ պատրաստվել սկսելու համար։",
    start:"Ընտրել առարկա", review:"Կրկնել սխալները", answered:"լուծված հարց",
    pending:"հարց՝ կրկնելու", next:"Շարունակել ուսումը", last:"Վերջին բացված բաժինը",
    sheet:"Պատասխանների թերթիկ", accuracy:"ճշտություն", noAccuracy:"—",
  },
  en: {
    greeting:"Your study space", heading:"Prepare at your pace.",
    subtitle:"Pick up where you left off, or choose a subject and get started.",
    start:"Choose a subject", review:"Review mistakes", answered:"questions answered",
    pending:"questions to review", next:"Continue studying", last:"Last opened section",
    sheet:"Answer sheet", accuracy:"accuracy", noAccuracy:"—",
  },
  ru: {
    greeting:"Твоё учебное пространство", heading:"Готовься в своём темпе.",
    subtitle:"Продолжи с последнего раздела или выбери предмет для подготовки.",
    start:"Выбрать предмет", review:"Повторить ошибки", answered:"решено вопросов",
    pending:"вопросов для повторения", next:"Продолжить занятие", last:"Последний открытый раздел",
    sheet:"Бланк ответов", accuracy:"точность", noAccuracy:"—",
  },
} as const;

/**
 * Lays out the answer bubbles from real progress: filled bubbles are correct answers,
 * ringed bubbles are mistakes, and the rest stay empty.
 */
function answerSheetStates(correct: number, wrong: number, answered: number): BubbleState[] {
  if (answered === 0) return Array.from({ length: SHEET_BUBBLES }, () => "empty");
  const correctCount = Math.round(SHEET_BUBBLES * correct / answered);
  const wrongCount = Math.min(SHEET_BUBBLES - correctCount, Math.round(SHEET_BUBBLES * wrong / answered));
  return Array.from({ length: SHEET_BUBBLES }, (_, index) =>
    index < correctCount ? "correct" : index < correctCount + wrongCount ? "wrong" : "empty",
  );
}

export function DashboardOverview({ name, progress }: Props) {
  const t = COPY[useLang()];
  const [recent, setRecent] = useState<RecentStudy | null>(null);
  useEffect(() => {
    const refresh = () => {
      const saved = readRecentStudy();
      setRecent(saved && ALL_BOOKS.some(book => String(book.id) === saved.bookId) ? saved : null);
    };
    refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === RECENT_STUDY_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(RECENT_STUDY_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(RECENT_STUDY_EVENT, refresh);
    };
  }, []);

  const summary = progressSummary(progress);
  const bubbles = answerSheetStates(summary.correct, summary.review, summary.answered);
  const destination = recent
    ? { to: "/study/$bookId/$sectionId" as const, params: { bookId: recent.bookId, sectionId: recent.sectionId }, search: { mode: recent.mode }, title: recent.title }
    : null;

  return (
    <section className="ans-hero min-w-0" aria-label={t.heading}>
      <div className="ans-copy">
        <p className="ans-kicker">{t.greeting}{name ? `, ${name}` : ""}</p>
        <h1 className="ans-title">{t.heading}</h1>
        <p className="ans-sub">{t.subtitle}</p>

        <div className="ans-actions">
          {destination ? (
            <Link to={destination.to} params={destination.params} search={destination.search} className="ans-cta">
              <span className="min-w-0">
                <span className="ans-cta-label">{t.last}</span>
                <span className="ans-cta-title">{t.next} · {destination.title}</span>
              </span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          ) : summary.review > 0 ? (
            <Link to="/mistakes" className="ans-cta">
              <span>{t.review}</span><ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          ) : (
            <Link to="/explore" className="ans-cta">
              <span>{t.start}</span><BookOpen className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
          {summary.review > 0 && destination && (
            <Link to="/mistakes" className="ans-link">
              <RotateCcw className="size-4" aria-hidden="true" />{t.review}
            </Link>
          )}
        </div>
      </div>

      <div className="ans-sheet-wrap">
        <div className="ans-sheet" role="img"
          aria-label={`${t.sheet}: ${summary.correct} / ${summary.answered}`}>
          {bubbles.map((state, index) => (
            <span key={index} className="ans-bubble" data-state={state} aria-hidden="true" />
          ))}
        </div>
        <p className="ans-readout">
          <strong className="ans-readout-value">{summary.accuracy === null ? t.noAccuracy : `${summary.accuracy}%`}</strong>
          <span>{t.accuracy}</span>
        </p>
        <p className="ans-meta">
          <span><strong>{summary.answered}</strong> {t.answered}</span>
          <Link to="/mistakes" className="ans-meta-link">
            <RotateCcw className="size-3.5" aria-hidden="true" /><strong>{summary.review}</strong> {t.pending}
          </Link>
        </p>
      </div>
    </section>
  );
}
