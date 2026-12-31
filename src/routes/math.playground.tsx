import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMathBookIndex, type MathBookTask } from "@/lib/math-bank";
import { MathQuestionText } from "@/components/MathQuestionText";
import { MathDemandReference } from "@/components/MathDemandReference";
import { MathContent } from "@/components/MathText";
import { ArrowLeft, Heart, Loader2, Zap, BookOpen, Gamepad2, ClipboardCheck } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { MathExplain, taskPages } from "@/components/MathExplain";
import { MathTools } from "@/components/MathTools";
import { useMathProgress, isRight, isShortAnswer, isOpenTask } from "@/lib/math-progress";
import { useLang, useTx } from "@/lib/lang";
import { recordMathMistake } from "@/lib/mathMistakes";
import { canChangeMathAnswer, isMathAnswerRevealed } from "@/lib/math-answer-ui";
import { QuestionAiTutorAction } from "@/components/QuestionAiTutorAction";

export const Route = createFileRoute("/math/playground")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:title", content: "Մաթեմատիկա · Խաղահրապարակ · Shtemarm" },
      { property: "og:description", content: "Մաթեմատիկայի խաղ և թեստ՝ երկու շտեմարաններից" },
      { title: "Մաթեմատիկա · Խաղահրապարակ · Shtemarm" },
      { name: "description", content: "Մաթեմատիկայի խաղ և թեստ՝ երկու շտեմարաններից" },
    ],
  }),
  component: PlaygroundPage,
});

type Segment = { page: number; y0: number; y1: number };
type BookTask = MathBookTask;
type BookSection = { chapter: number; section: number; title: string; tasks: BookTask[] };
type Index = { books: Record<string, { title: string; sections: BookSection[] }> };
type Item = { id: string; bookId: string; task: number; sub: number; subs: number; segments: Segment[]; answer: string | undefined; open: boolean; prompt?: string | undefined; options?: string[] | undefined; transcription?: any };

const PAGE_W = 467.76;
const TEST_SIZE = 10;
const LIVES = 3;

const BOOK_IDS = ["matem-1", "matem-2"] as const;
const BOOK_NAMES: Record<string, string> = { "matem-1": "Մաթեմատիկա · Մաս 1", "matem-2": "Մաթեմատիկա · Մաս 2" };

const SECTION_TITLES: Record<string, Record<string, string>> = {
  "matem-1": {
    "1:1": "Թվաբանական առաջադրանքներ", "1:2": "Արտահայտությունների ձևափոխություններ", "1:3": "Հավասարումներ",
    "1:4": "Անհավասարումներ", "1:5": "Տեքստային խնդիրներ", "1:6": "Պրոգրեսիաներ",
    "1:7": "Ֆունկցիաներ", "1:8": "Հարթաչափություն", "1:9": "Տարածաչափություն", "1:10": "Կոորդինատների մեթոդ, վեկտորներ",
  },
  "matem-2": {
    "1:1": "Թվաբանական առաջադրանքներ", "1:2": "Արտահայտությունների ձևափոխություններ", "1:3": "Հավասարումներ",
    "1:4": "Անհավասարումներ", "1:5": "Տեքստային խնդիրներ",
  },
};

function shuffle<T>(a: T[]): T[] {
  const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b;
}

function sectionItems(index: Index, bookId: string, chapter: number, section: number): { title: string; items: Item[] } {
  const book = index.books[bookId]; const sec = book?.sections.find((s) => s.chapter === chapter && s.section === section);
  if (!sec) return { title: "", items: [] };
  const items: Item[] = [];
  for (const t of sec.tasks) {
    const subs = t.answers ? t.answers.length : t.sub_count; const open = isOpenTask(t);
    for (let i = 0; i < subs; i++) items.push({ id: `${bookId}:${chapter}:${section}:${t.task}:${i + 1}`, bookId, task: t.task, sub: i + 1, subs, segments: t.sub_segments?.[i] ?? t.segments, answer: t.answers?.[i], open, prompt: t.questions?.[i]?.prompt, options: t.questions?.[i]?.options, transcription: t.questions?.[i]?.transcription });
  }
  return { title: sec.title, items };
}

function useIndex() { return useMathBookIndex(); }

function Crop({ bookId, segments }: { bookId: string; segments: Segment[] }) {
  return <div className="space-y-2">{segments.map((s, i) => { const h = s.y1 - s.y0; if (h <= 0) return null; return <div key={i} className="relative w-full overflow-hidden rounded-xl border bg-white" style={{ aspectRatio: `${PAGE_W} / ${h}` }}><img src={`/math/books/${bookId}/p-${String(s.page).padStart(3, "0")}.jpg`} alt="Math question sheet" loading="lazy" decoding="async" className="block w-full max-w-none" style={{ marginTop: `-${(s.y0 / PAGE_W) * 100}%` }} /></div>; })}</div>;
}

function AnswerBlock({ item, value, locked, onAnswer, editableUntilLocked = false }: { item: Item; value?: string; locked: boolean; onAnswer: (v: string) => void; editableUntilLocked?: boolean }) {
  const tx = useTx(); const [draft, setDraft] = useState("");
  const correct = item.answer; const short = item.open || correct === undefined || isShortAnswer(correct ?? "");
  const answered = value !== undefined; const revealed = isMathAnswerRevealed(value, locked, editableUntilLocked);
  const ok = answered && correct !== undefined && isRight(correct ?? "", value ?? "");
  if (short) {
    if (!revealed && !locked) return <div className="flex flex-wrap items-center gap-2"><input type="text" inputMode="decimal" aria-label={tx("Պատասխան")} value={editableUntilLocked ? (value ?? "") : draft} onChange={(e) => { if (editableUntilLocked) onAnswer(e.target.value); else setDraft(e.target.value); }} onKeyDown={(e) => { if (!editableUntilLocked && e.key === "Enter" && draft.trim()) onAnswer(draft.trim()); }} placeholder={tx("Պատասխան")} className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-border bg-background px-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30" />{!editableUntilLocked && <Button className="h-12 rounded-2xl px-6" disabled={!draft.trim()} onClick={() => onAnswer(draft.trim())}>{tx("Ստուգել")}</Button>}</div>;
    return <p role="status" className={`rounded-2xl border-2 p-4 text-base font-bold ${ok ? "border-success bg-success/10" : "border-destructive bg-destructive/10"}`}>{value ?? "—"} {ok ? "✓" : tx("✗ · ճիշտ՝ {c}", { c: correct ?? "—" })}</p>;
  }
  const isTrueFalse = correct === "T" || correct === "F";
  const missingOptionText = !isTrueFalse && (!item.options || item.options.length < 4);
  const choices: [string, string][] = isTrueFalse ? [["T", "Ճիշտ է"], ["F", "Սխալ է"]] : missingOptionText ? [["1", ""], ["2", ""], ["3", ""], ["4", ""]] : (item.options ?? []).slice(0, 4).map((option, i) => [String(i + 1), option]);
  return <div className="space-y-2">{missingOptionText && <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">{tx("Տարբերակների տեքստը կարդա վերևի գրքի նկարից։")}</p>}<div className="grid gap-2 sm:grid-cols-2 sm:gap-3">{choices.map(([c, label]) => { const isCorrectBtn = revealed && correct === c; const isWrongBtn = revealed && value === c && correct !== c; const selectedDraft = !revealed && value === c; return <button key={c} type="button" disabled={!canChangeMathAnswer(value, locked, editableUntilLocked)} aria-pressed={value === c} onClick={() => onAnswer(c)} className={`flex min-h-14 min-w-0 w-full items-start gap-3 rounded-2xl border-2 bg-card px-3 py-3 text-left text-sm transition-[background-color,border-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 motion-reduce:transition-none sm:items-center sm:px-4 sm:py-4 sm:text-base ${isCorrectBtn ? "border-success bg-success/10" : isWrongBtn ? "border-destructive bg-destructive/10" : selectedDraft ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-muted/60"}`}><span className="w-8 shrink-0 text-lg font-semibold text-stone-500">{c === "T" || c === "F" ? "" : `${c})`}</span><span className="min-w-0 flex-1 break-words font-medium"><MathContent text={tx(label)} /></span></button>; })}</div></div>;
}

function PlaygroundPage() {
  const q = useIndex(); const { setAnswer, addExam } = useMathProgress(); const tx = useTx(); const lang = useLang();
  const [params, setParams] = useState<{ book: string; chapter: number; section: number; mode: string } | null>(null);
  const [selectedBook, setSelectedBook] = useState<string>("matem-1");
  const [selectedSection, setSelectedSection] = useState<string>("");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const sec = sp.get("sec");
    if (sec) { const [ch, se] = sec.split("-").map(Number); setParams({ book: sp.get("book") ?? "matem-1", chapter: ch, section: se, mode: sp.get("mode") ?? "play" }); }
  }, []);

  const sections = useMemo(() => {
    if (!q.data) return [];
    const book = q.data.books[selectedBook]; if (!book) return [];
    return book.sections.map((s) => ({ key: `${s.chapter}-${s.section}`, chapter: s.chapter, section: s.section, title: s.title || `${s.chapter}.${s.section}` }));
  }, [q.data, selectedBook]);

  const section = useMemo(() => {
    if (!q.data || !params) return { title: "", items: [] as Item[] };
    return sectionItems(q.data, params!.book, params!.chapter, params!.section);
  }, [q.data, params]);

  const isTest = params?.mode === "test";
  const [round, setRound] = useState<Item[]>([]); const [index, setIndex] = useState(0); const [lives, setLives] = useState(LIVES);
  const [streak, setStreak] = useState(0); const [testAnswers, setTestAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false); const [gameAnswers, setGameAnswers] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState(false); const answering = useRef(new Set<string>());

  useEffect(() => {
    if (!section.items.length) return;
    setRound(isTest ? shuffle(section.items).slice(0, TEST_SIZE) : section.items);
    setIndex(0); setLives(LIVES); setStreak(0); setTestAnswers({}); setSubmitted(false); setGameAnswers({}); setShowSummary(false); answering.current.clear();
  }, [section.items, isTest]);

  const pageHeading = <h1 className="text-balance text-2xl font-black tracking-tight sm:text-3xl">{tx("Մաթեմատիկա · Խաղահրապարակ")}{section.title ? ` · ${tx(section.title)}` : ""}</h1>;

  if (q.isLoading || (!params && !selectedSection)) {
    if (!params) {
      return (
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-9">
          <div className="space-y-2"><h1 className="text-3xl font-black tracking-tight sm:text-4xl">{tx("Մաթեմատիկա · Խաղահրապարակ")}</h1><p className="text-sm text-muted-foreground">{tx("Ընտրիր շտեմարանը և բաժինը, ապա սկսիր խաղը կամ թեստը։")}</p></div>
          <MathTools />
          <div className="flex gap-2">{BOOK_IDS.map((b) => <Button key={b} variant={selectedBook === b ? "default" : "outline"} onClick={() => { setSelectedBook(b); setSelectedSection(""); }}>{tx(BOOK_NAMES[b])}</Button>)}</div>
          <div className="grid gap-2 sm:grid-cols-2">{sections.map((s) => <button key={s.key} onClick={() => { const [ch, se] = s.key.split("-").map(Number); setParams({ book: selectedBook, chapter: ch, section: se, mode: "play" }); setSelectedSection(s.key); }} className="flex items-center justify-between rounded-xl border p-3 text-left text-sm hover:bg-muted/40"><span>{tx(s.title)}</span><Gamepad2 className="size-4 text-primary" /></button>)}</div>
        </div>
      );
    }
    return <div className="space-y-4 p-6">{pageHeading}<p role="status" className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> {tx("Բեռնվում է…")}</p></div>;
  }
  if (q.error || !q.data) return <div className="space-y-4 p-6">{pageHeading}<p role="alert" className="text-destructive">{tx("Չհաջողվեց բեռնել բաժինը։")}</p></div>;
  if (!section.items.length) return <div className="space-y-4 p-6">{pageHeading}<p role="alert" className="text-destructive">{tx("Բաժինը չի գտնվել։")}</p></div>;

  const sectionHref = `/math/playground?book=${params!.book}&sec=${params!.chapter}-${params!.section}`;
  const bookTitle = q.data.books[params!.book]?.title ?? "";
  const correctOf = (it: Item, v: string | undefined) => v !== undefined && it.answer !== undefined && isRight(it.answer ?? "", v);
  const rememberWrongAnswer = (item: Item, chosen: string) => { if (!item.answer || correctOf(item, chosen)) return; if (item.bookId !== "matem-1" && item.bookId !== "matem-2") return; const [book, chapter, section] = item.id.split(":"); if (book !== item.bookId) return; recordMathMistake({ id: item.id, book: item.bookId, chapter: Number(chapter), section: Number(section), task: item.task, sub: item.sub, prompt: item.prompt, options: item.options, kind: item.open || isShortAnswer(item.answer ?? "") ? "open" : item.answer === "T" || item.answer === "F" ? "tf" : "choice", chosen, correct: item.answer ?? "" }); };

  const header = <div className="flex flex-wrap items-center justify-between gap-3"><div className="w-full">{pageHeading}</div><a href="/math/playground" className="inline-flex min-w-0 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4 shrink-0" /><span className="truncate">{tx("Խաղահրապարակ")}</span></a><a href={`/math-handbook?book=${params!.book}&chapter=${params!.chapter}&section=${params!.section}`} className="inline-flex min-h-11 items-center rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-sm font-bold text-primary hover:bg-primary/10">{lang === "en" ? "Learn the methods" : lang === "ru" ? "Изучить правила" : "Սովորել բանաձևերը"}</a><div className="flex rounded-2xl bg-muted/70 p-1 text-sm font-bold"><span className="rounded-xl bg-card px-4 py-2 shadow-sm">{tx("Խաղային")}</span><a href={`${sectionHref.replace("mode=play", "mode=test")}`} className="rounded-xl px-4 py-2 text-muted-foreground">{tx("Թեստ")}</a></div></div>;

  if (isTest) {
    return <div className="mx-auto max-w-2xl space-y-4 px-3 pb-24 pt-4 lg:max-w-3xl">{header}<MathTools /><section className="sticky top-2 z-20 space-y-2 rounded-2xl border border-primary/20 bg-card/95 p-4 shadow-lg backdrop-blur-md"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{tx("Թեստ · {n} հարց", { n: round.length })}</p></div></section>{round.map((it, idx) => <section key={it.id} className="space-y-3 rounded-2xl border bg-card p-3 shadow-sm sm:rounded-3xl sm:p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{tx("Առաջադրանք {t} • Հարց {n} / {k}", { t: it.task, n: it.sub, k: it.subs })}</p><MathDemandReference bookId={it.bookId} segments={it.segments} compact />{it.prompt ? <MathQuestionText question={{ prompt: it.prompt, transcription: it.transcription }} /> : <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">{tx("Չհաջողվեց բեռնել հարցը։")}</p>}<AnswerBlock item={it} value={testAnswers[it.id]} locked={submitted} editableUntilLocked onAnswer={(v) => setTestAnswers((a) => ({ ...a, [it.id]: v }))} /><QuestionAiTutorAction context={{ subject: "Մաթեմատիկա", book: bookTitle, section: section.title, chapter: String(params!.chapter), task: String(it.task), questionNumber: String(it.sub), unitId: it.id, question: it.prompt, options: it.options?.map((o, i) => `${i + 1}) ${o}`), imageUrls: it.segments.map((s) => `/math/books/${it.bookId}/p-${String(s.page).padStart(3, "0")}.jpg`), imageDescriptions: it.segments.map((s) => `էջ ${s.page}`) }} /></section>)}{!submitted ? <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { round.forEach((item) => { const chosen = testAnswers[item.id]; if (chosen !== undefined) rememberWrongAnswer(item, chosen); }); setSubmitted(true); addExam(round.filter((x) => correctOf(x, testAnswers[x.id])).length, round.length); }}>{tx("Ավարտել")}</Button> : <p className="rounded-2xl bg-muted/60 p-4 text-center text-sm font-semibold">{tx("Արդյունք՝ {c} / {t}", { c: round.filter((x) => correctOf(x, testAnswers[x.id])).length, t: round.length })}</p>}</div>;
  }

  const it = round[index]; const answeredCount = round.filter((x) => gameAnswers[x.id] !== undefined).length; const current = it ? gameAnswers[it.id] : undefined; const finished = !it || showSummary;
  const onAnswer = (v: string) => { if (!it || current !== undefined || answering.current.has(it.id)) return; answering.current.add(it.id); setGameAnswers((prev) => ({ ...prev, [it.id]: v })); setAnswer(it.id, v); if (correctOf(it, v)) setStreak((s) => s + 1); else { rememberWrongAnswer(it, v); setStreak(0); setLives((l) => Math.max(0, l - 1)); } };
  return <div className="mx-auto max-w-2xl space-y-4 px-3 pb-24 pt-4 lg:max-w-3xl">{header}<MathTools /><div className="flex items-center gap-3"><div className="flex gap-1">{Array.from({ length: LIVES }, (_, i) => <Heart key={i} className={`size-7 ${i < lives ? "fill-red-500 text-red-500" : "text-stone-300"}`} />)}</div><div className="h-3 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-success transition-all" style={{ width: `${round.length ? (answeredCount / round.length) * 100 : 0}%` }} /></div><span className="flex items-center gap-1 text-sm font-black text-amber-600"><Zap className="size-5" /> ×{streak}</span></div>{finished ? <section className="space-y-3 rounded-3xl border bg-card p-6 text-center shadow-sm"><p className="text-xl font-black">{tx("Խաղն ավարտված է")}</p><p className="text-sm text-muted-foreground">{tx("Ճիշտ՝ {c} / {t}", { c: round.filter((x) => correctOf(x, gameAnswers[x.id])).length, t: answeredCount })}</p><Button className="w-full" onClick={() => { setIndex(0); setLives(LIVES); setStreak(0); setShowSummary(false); setGameAnswers({}); answering.current.clear(); setRound(section.items); }}>{tx("Նորից")}</Button></section> : <section className="space-y-4 rounded-3xl border bg-card p-5 shadow-sm"><div className="space-y-1"><p className="text-base font-bold text-blue-700">{tx(it.open || it.answer === undefined || isShortAnswer(it.answer ?? "") ? "Գրել պատասխանը։" : "Ընտրել ճիշտ տարբերակը։")}</p></div>{it.prompt ? <MathQuestionText question={{ prompt: it.prompt, transcription: it.transcription }} /> : <p className="rounded-xl border border-dashed p-3 text-sm text-muted-foreground">{tx("Չհաջողվեց բեռնել հարցը։")}</p>}<div className="space-y-4 rounded-2xl border bg-card p-3 sm:rounded-3xl sm:p-5"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-blue-700 text-sm font-bold text-white">{it.sub}</span><p className="font-bold">{tx("Առաջադրանք {t} · Հարց {n} / {k}", { t: it.task, n: it.sub, k: it.subs })}</p></div><AnswerBlock key={it.id} item={it} value={current} locked={false} onAnswer={onAnswer} /><QuestionAiTutorAction context={{ subject: "Մաթեմատիկա", book: bookTitle, section: section.title, chapter: String(params!.chapter), task: String(it.task), questionNumber: String(it.sub), unitId: it.id, question: it.prompt, options: it.options?.map((o, i) => `${i + 1}) ${o}`), imageUrls: it.segments.map((s) => `/math/books/${it.bookId}/p-${String(s.page).padStart(3, "0")}.jpg`), imageDescriptions: it.segments.map((s) => `էջ ${s.page}`) }} />{it.answer !== undefined && <MathExplain item={it.id} bookId={it.bookId} pages={taskPages(it.segments)} kind={it.open ? "open" : it.answer === "T" || it.answer === "F" ? "tf" : "choice"} task={tx("Առաջադրանք {task}, հարց {sub}", { task: it.task, sub: it.sub })} correct={it.answer ?? ""} chosen={current ?? null} question={it.prompt} options={it.options} nativeSource={!!it.transcription} />}{current !== undefined && <Button className="h-12 w-full rounded-2xl" onClick={() => { if (index === round.length - 1 || lives <= 0) setShowSummary(true); else setIndex((i) => i + 1); }}>{index === round.length - 1 || lives <= 0 ? tx("Ավարտել և տեսնել արդյունքը") : tx("Հաջորդը")}</Button>}</div><p className="text-center text-xs text-muted-foreground">{index + 1} / {round.length}</p></section>}</div>;
}

