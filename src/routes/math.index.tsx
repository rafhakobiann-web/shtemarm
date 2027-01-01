import { learningStorage } from "@/lib/guest-mode";
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMathBookIndex, type MathBookTask, type MathTranscriptionRef } from "@/lib/math-bank";
import { MathQuestionText } from "@/components/MathQuestionText";
import { MathDemandReference } from "@/components/MathDemandReference";
import { MathContent } from "@/components/MathText";
import { ArrowLeft, Loader2, Timer, RefreshCw, Trophy, ListChecks, Printer } from "@/components/icons";
import { useMathProgress, isRight, isOpenTask } from "@/lib/math-progress";
import { Button } from "@/components/ui/button";
import { PrintThemeControl } from "@/components/PrintThemeControl";
import { AnswerSheet, UnifiedExamHeader, UnifiedExamInstructions, type AnswerSheetRow } from "@/components/UnifiedExamSheet";
import { AnswerFormPaper, type FormChoiceGroup, type FormTextQuestion } from "@/components/ExamAnswerForm";
import { ExamHero, ExamBuilderTitle } from "@/components/ExamDesign";
import { Slider } from "@/components/ui/slider";
import { z } from "zod";
import { MathExplain, taskPages } from "@/components/MathExplain";
import { MathTools } from "@/components/MathTools";
import { cn } from "@/lib/utils";
import { useTx } from "@/lib/lang";
import { QuestionAiTutorAction } from "@/components/QuestionAiTutorAction";
import { useTabSwitchGuard } from "@/lib/strict-exam";

export const Route = createFileRoute("/math/")({
  staticData: { sitemap: true },
  validateSearch: z.object({ mode: z.enum(["exam", "custom"]).optional().catch(undefined) }),
  head: () => ({
    meta: [
      { property: "og:title", content: "Մաթեմատիկա · Թեստ · Շտեմարան" },
      { property: "og:description", content: "Մաթեմատիկայի թեստ՝ կազմված մաթեմատիկայի գրքերից" },
      { title: "Մաթեմատիկա · Թեստ · Շտեմարան" },
      { name: "description", content: "Մաթեմատիկայի թեստ՝ կազմված մաթեմատիկայի գրքերից" },
    ],
  }),
  component: MathPage,
});

type Segment = { page: number; y0: number; y1: number };
type BookTask = MathBookTask;
type IndexSection = { chapter: number; section: number; title: string; tasks: BookTask[] };
type Index = { books: Record<string, { title: string; sections: IndexSection[] }> };
type Kind = "choice" | "tf" | "open";
type Item = {
  id: string;
  book: string;
  chapter: number;
  section: number;
  task: number;
  sub: number;
  subs: number;
  segments: Segment[];
  split?: boolean;
  answer: string;
  kind: Kind;
  prompt?: string | undefined;
  options?: string[] | undefined; transcription?: MathTranscriptionRef | undefined;
};

const PAGE_W = 467.76;
const EXAM_SIZE = 65;
const LAST_KEY = "math-exam-last-ids";
const BOOK_IDS = ["matem-1", "matem-2"] as const;
const BOOK_NAMES: Record<string, string> = { "matem-1": "Մաթեմատիկա · Մաս 1", "matem-2": "Մաթեմատիկա · Մաս 2" };

const SECTION_TITLES: Record<string, Record<string, string>> = {
  "matem-1": {
    "1:1": "Թվաբանական առաջադրանքներ",
    "1:2": "Արտահայտությունների ձևափոխություններ և արժեքների հաշվում",
    "1:3": "Հավասարումներ",
    "1:4": "Անհավասարումներ",
    "1:5": "Տեքստային խնդիրներ",
    "1:6": "Պրոգրեսիաներ",
    "1:7": "Ֆունկցիաներ",
    "1:8": "Հարթաչափություն",
    "1:9": "Տարածաչափություն",
    "1:10": "Կոորդինատների մեթոդ, վեկտորներ",
    "2:1": "Արտահայտությունների ձևափոխություններ և արժեքների հաշվում",
    "2:2": "Հավասարումներ և անհավասարումներ",
    "2:3": "Տեքստային խնդիրներ",
    "2:4": "Պրոգրեսիաներ",
    "2:5": "Ֆունկցիաներ",
    "2:6": "Հարթաչափություն",
    "2:7": "Տարածաչափություն",
    "2:8": "Միացություններ",
    "3:1": "Հավասարումներ և անհավասարումներ",
    "3:2": "Ֆունկցիաներ",
    "3:3": "Հարթաչափություն",
    "3:4": "Տարածաչափություն",
  },
  "matem-2": {
    "1:1": "Թվաբանական առաջադրանքներ",
    "1:2": "Արտահայտությունների ձևափոխություններ և արժեքների հաշվում",
    "1:3": "Հավասարումներ",
    "1:4": "Անհավասարումներ",
    "1:5": "Տեքստային խնդիրներ",
    "1:6": "Պրոգրեսիաներ",
    "1:7": "Ֆունկցիաներ",
    "1:8": "Հարթաչափություն",
    "1:9": "Տարածաչափություն",
    "1:10": "Կոորդինատների մեթոդ, վեկտորներ",
    "2:1": "Արտահայտությունների ձևափոխություններ և արժեքների հաշվում",
    "2:2": "Հավասարումներ և անհավասարումներ",
    "2:3": "Տեքստային խնդիրներ",
    "2:4": "Ֆունկցիաներ",
    "2:5": "Հարթաչափություն",
    "2:6": "Տարածաչափություն",
    "2:7": "Կոորդինատների մեթոդ, վեկտորներ",
    "2:8": "Միացություններ",
    "3:1": "Թվաբանական առաջադրանքներ",
    "3:2": "Հավասարումներ և անհավասարումներ",
    "3:3": "Պրոգրեսիաներ",
    "3:4": "Ֆունկցիաներ",
    "3:5": "Հարթաչափություն",
    "3:6": "Տարածաչափություն",
  },
};
function sectionTitle(bookId: string, chapter: number, section: number) {
  return SECTION_TITLES[bookId]?.[`${chapter}:${section}`] ?? `Բաժին ${section}`;
}


// The official math-exam structure has not been verified against a math sample paper.
// Keep this as a 65-question practice test drawn from both source books, not an asserted official blueprint.

function useIndex() {
  return useMathBookIndex();
}

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const taskKey = (x: Pick<Item, "book" | "chapter" | "section" | "task">) => `${x.book}:${x.chapter}:${x.section}:${x.task}`;
const sectionKey = (bookId: string, sec: IndexSection) => `${bookId}:${sec.chapter}:${sec.section}`;
const bookNo = (bookId: string) => Number(bookId.split("-")[1]);

/** Expand each source task into sub-questions. Infer answer mode per task, never across a whole section. */
function sectionItems(bookId: string, sec: IndexSection): Item[] {
  const out: Item[] = [];
  for (const t of sec.tasks) {
    const open = isOpenTask(t);
    const subs = t.answers ? t.answers.length : t.sub_count;
    for (let i = 0; i < subs; i++) {
      const answer = t.answers?.[i];
      if (answer === undefined) continue;
      const kind: Kind = answer === "T" || answer === "F" ? "tf" : open ? "open" : "choice";
      out.push({
        id: `${bookId}:${sec.chapter}:${sec.section}:${t.task}:${i + 1}`,
        book: bookId,
        chapter: sec.chapter,
        section: sec.section,
        task: t.task,
        sub: i + 1,
        subs,
        segments: t.sub_segments?.[i] ?? t.segments,
        split: !!t.sub_segments,
        answer,
        kind,
        prompt: t.questions?.[i]?.prompt,
        options: t.questions?.[i]?.options,
        transcription: t.questions?.[i]?.transcription,
      });
    }
  }
  return out;
}

function byBookOrder(a: Item, b: Item) {
  return (
    bookNo(a.book) - bookNo(b.book) ||
    a.chapter - b.chapter ||
    a.section - b.section ||
    a.task - b.task ||
    a.sub - b.sub
  );
}

/** Build a balanced 65-question practice exam: 32 from one book and 33 from the other. */
function pickSample(index: Index, excluded: Set<string>): Item[] {
  const targets = shuffle([
    { bookId: BOOK_IDS[0], count: 32 },
    { bookId: BOOK_IDS[1], count: 33 },
  ]);
  const picked: Item[] = [];

  for (const { bookId, count } of targets) {
    const sections = (index.books[bookId]?.sections ?? [])
      .map((sec) => ({ sec, items: sectionItems(bookId, sec) }))
      .filter((entry) => entry.items.length > 0);
    const totalAvailable = sections.reduce((sum, entry) => sum + entry.items.length, 0);
    if (totalAvailable < count) {
      throw new Error(`Math book ${bookId} needs ${count} answerable questions; found ${totalAvailable}.`);
    }

    // Keep the same section/topic distribution on every exam while randomizing
    // the actual questions within each section. Largest-remainder allocation
    // makes the per-section quotas add up to exactly 32 or 33.
    const quotas = sections.map((entry) => {
      const exact = (entry.items.length / totalAvailable) * count;
      return { ...entry, quota: Math.floor(exact), remainder: exact - Math.floor(exact) };
    });
    let remaining = count - quotas.reduce((sum, entry) => sum + entry.quota, 0);
    for (const entry of [...quotas].sort((a, b) => b.remainder - a.remainder).slice(0, remaining)) {
      entry.quota += 1;
    }

    const bookPicked: Item[] = [];
    for (const entry of quotas) {
      if (entry.quota === 0) continue;
      const fresh = shuffle(entry.items.filter((item) => !excluded.has(item.id)));
      const fallback = shuffle(entry.items.filter((item) => excluded.has(item.id)));
      bookPicked.push(...fresh.slice(0, entry.quota));
      if (fresh.length < entry.quota) {
        bookPicked.push(...fallback.slice(0, entry.quota - fresh.length));
      }
    }

    if (bookPicked.length !== count || new Set(bookPicked.map((item) => item.id)).size !== count) {
      throw new Error(`Could not build the required ${count}-question sample for ${bookId}.`);
    }
    picked.push(...bookPicked);
  }

  if (picked.length !== EXAM_SIZE || new Set(picked.map((item) => item.id)).size !== EXAM_SIZE) {
    throw new Error(`Math exam must contain exactly ${EXAM_SIZE} unique questions.`);
  }
  return shuffle(picked);
}
/** Items of the chosen sections, grouped by task so a task's sub-questions are picked together. */
function selectedGroups(index: Index, books: string[], keys: Set<string>, kinds: ReadonlySet<Kind>): Item[][] {
  const groups: Item[][] = [];
  for (const bookId of books) {
    for (const sec of index.books[bookId]?.sections ?? []) {
      if (!keys.has(sectionKey(bookId, sec))) continue;
      const byTask = new Map<number, Item[]>();
      for (const it of sectionItems(bookId, sec).filter((item) => kinds.has(item.kind))) {
        if (!byTask.has(it.task)) byTask.set(it.task, []);
        byTask.get(it.task)!.push(it);
      }
      groups.push(...byTask.values());
    }
  }
  return groups;
}

/** Custom test: whole tasks while they fit, then the first sub-questions of the next task to reach `count` exactly. */
function buildCustom(index: Index, books: string[], keys: Set<string>, count: number, kinds: ReadonlySet<Kind>): Item[] {
  const out: Item[] = [];
  for (const g of shuffle(selectedGroups(index, books, keys, kinds))) {
    const room = count - out.length;
    if (room <= 0) break;
    out.push(...g.slice(0, room));
  }
  return out.sort(byBookOrder);
}

/** Sections of one book grouped by chapter, in book order. */
function byChapter(sections: IndexSection[]) {
  const map = new Map<number, IndexSection[]>();
  for (const s of sections) {
    if (!map.has(s.chapter)) map.set(s.chapter, []);
    map.get(s.chapter)!.push(s);
  }
  return [...map.entries()];
}

function readLast(): Set<string> {
  try {
    return new Set(JSON.parse(learningStorage.getItem(LAST_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}
function writeLast(ids: string[]) {
  try {
    learningStorage.setItem(LAST_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable: the exam still works, just not deduplicated across reloads */
  }
}

/** Consecutive items of the same task share one picture. */
function groupItems(items: Item[]) {
  const groups: { key: string; first: Item; rows: Item[] }[] = [];
  for (const it of items) {
    const key = it.split ? `${taskKey(it)}#${it.sub}` : taskKey(it);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.rows.push(it);
    else groups.push({ key, first: it, rows: [it] });
  }
  return groups;
}

function TaskCrop({ book, segments, task }: { book: string; segments: Segment[]; task?: number }) {
  const tx = useTx();
  const [failed, setFailed] = useState(false);
  const usable = segments.filter(s => s.y1 - s.y0 > 0);
  // Without a crop the printed sheet used to show a blank gap. Say what is missing instead.
  if (!usable.length || failed) {
    return (
      <p role="note" className="rounded-xl border border-dashed border-current px-3 py-2 text-sm font-semibold text-destructive print:text-black">
        {task
          ? tx("Առաջադրանք {t}ի պահանջը բացակայում է այս տարբերակում։ Տե՛ս գրքի բնօրինակը՝ {b}։", { t: task, b: tx(BOOK_NAMES[book]) })
          : tx("Առաջադրանքի պահանջը բացակայում է այս տարբերակում։ Տե՛ս գրքի բնօրինակը։")}
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {usable.map((s, i) => {
        const h = s.y1 - s.y0;
        if (h <= 0) return null;
        const src = `/math/books/${book}/p-${String(s.page).padStart(3, "0")}.jpg`;
        return (
          <div key={i} className="space-y-1">
            <div className="relative w-full overflow-hidden rounded-xl border bg-white" style={{ aspectRatio: `${PAGE_W} / ${h}` }}>
              <img
                src={src}
                alt="Math question sheet"
                decoding="async"
                onError={() => setFailed(true)}
                className="block w-full max-w-none"
                style={{ marginTop: `-${(s.y0 / PAGE_W) * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function answerLabel(item: Item, tx: ReturnType<typeof useTx>) {
  if (item.kind === "tf") return item.answer === "T" ? tx("Ճիշտ է") : tx("Սխալ է");
  if (item.kind === "choice") return `${item.answer})`;
  return item.answer;
}

function AnswerRow({
  item,
  n,
  value,
  submitted,
  onPick,
  onCheck,
  allowHelp = true,
}: {
  item: Item;
  n: number;
  value: string | undefined;
  submitted: boolean;
  onPick: (v: string) => void;
  onCheck?: (() => void) | undefined;
  allowHelp?: boolean;
}) {
  const tx = useTx();
  const answered = value !== undefined && value !== "";
  const ok = submitted && answered && isRight(item.answer, value!);
  const options: [string, string][] =
    item.kind === "tf" ? [["T", "Ճիշտ է"], ["F", "Սխալ է"]] : [["1", "1)"], ["2", "2)"], ["3", "3)"], ["4", "4)"]];

  return (
    <div className="space-y-2 rounded-2xl border p-3">
      <div className="flex items-center gap-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-700 text-sm font-bold text-white">{n}</span>
        <span className="text-xs text-muted-foreground">{tx("Առաջադրանք {n}, կետ {m}/{k}", { n: item.task, m: item.sub, k: item.subs })}</span>
      </div>
      <MathDemandReference bookId={item.book} segments={item.segments} compact />
      {item.prompt && <MathQuestionText question={{ prompt: item.prompt, transcription: item.transcription }} />}

      {item.kind === "open" ? (
        <input
          type="text"
          inputMode="decimal"
          disabled={submitted}
          value={value ?? ""}
          onChange={(e) => onPick(e.target.value)}
          placeholder={tx("Պատասխան")}
          className="h-12 w-full rounded-2xl border-2 border-border bg-card px-4 text-base focus:border-blue-700 focus:outline-none disabled:opacity-80"
        />
      ) : (
        <div className={cn("grid gap-2", item.kind === "tf" ? "grid-cols-2" : "grid-cols-4")}>
          {options.map(([opt, text]) => {
            const selected = value === opt;
            const isRightBtn = submitted && item.answer === opt;
            const isWrong = submitted && selected && !isRightBtn;
            return (
              <button
                key={opt}
                type="button"
                disabled={submitted}
                onClick={() => onPick(opt)}
                className={cn(
                  "h-12 rounded-xl border-2 px-2 text-sm font-bold transition",
                  isRightBtn ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : isWrong ? "border-red-500 bg-red-50 text-red-700"
                  : selected ? "border-blue-700 bg-blue-50 text-blue-800"
                  : "border-border bg-card hover:bg-muted",
                )}
              >
                <MathContent text={item.options?.[Number(opt) - 1] ?? tx(text)}/>
              </button>
            );
          })}
        </div>
      )}

      {!submitted && onCheck && (
        <Button variant="outline" size="sm" disabled={!answered} onClick={onCheck}>
          {tx("Ստուգել պատասխանը")}
        </Button>
      )}
      {submitted && (
        <p className={cn("text-sm font-bold", ok ? "text-emerald-700" : "text-red-700")}>
          {ok ? tx("Ճիշտ է ✓") : tx("Ճիշտ պատասխանը՝ {answer}", { answer: answerLabel(item, tx) })}
        </p>
      )}
      {allowHelp && <QuestionAiTutorAction context={{
        subject: "Մաթեմատիկա",
        book: BOOK_NAMES[item.book] ?? item.book,
        section: sectionTitle(item.book, item.chapter, item.section),
        chapter: String(item.chapter),
        task: String(item.task),
        questionNumber: String(item.sub),
        unitId: item.id,
        question: item.prompt,
        options: item.options?.map((option, index) => `${index + 1}) ${option}`),
        imageUrls: item.segments.map(segment => `/math/books/${item.book}/p-${String(segment.page).padStart(3, "0")}.jpg`),
        imageDescriptions: item.segments.map(segment => `Մաթեմատիկայի բնօրինակ գրքի էջ ${segment.page}`),
      }} />}
      {allowHelp && submitted && (
        <MathExplain
          item={item.id}
          bookId={item.book}
          pages={taskPages(item.segments)}
          kind={item.kind === "tf" ? "tf" : item.kind === "open" ? "open" : "choice"}
          task={tx("Առաջադրանք {task}, հարց {sub}", { task: item.task, sub: item.sub })}
          correct={item.answer}
          chosen={value ?? null}
          question={item.prompt}
          options={item.options}
          nativeSource={!!item.transcription}
        />
      )}
    </div>
  );
}

function MathPage() {
  const q = useIndex();
  const { progress, addExam } = useMathProgress();
  const tx = useTx();

  // Setup
  const { mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<"exam" | "custom">(initialMode ?? "exam");
  const [books, setBooks] = useState<string[]>([...BOOK_IDS]);
  const [keys, setKeys] = useState<Set<string> | null>(null);
  const [count, setCount] = useState(20);
  const [minutes, setMinutes] = useState(180);
  const [orderRandom, setOrderRandom] = useState(false);
  const [kinds, setKinds] = useState<Kind[]>(["choice", "tf", "open"]);
  const [practice, setPractice] = useState(false);
  const [strict, setStrict] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Running test
  const [exam, setExam] = useState<Item[] | null>(null);
  const [examError, setExamError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const recorded = useRef(false);
  const { tabSwitches, warning: tabWarning, dismissWarning, markPrinting } = useTabSwitchGuard(strict && !!exam && !submitted);

  useEffect(() => {
    if (!timerOn || startedAt === null) return;
    const tick = () => setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timerOn, startedAt]);

  useEffect(() => {
    if (!exam || submitted || !minutes || seconds < minutes * 60 || recorded.current) return;
    recorded.current = true;
    setSubmitted(true);
    setTimerOn(false);
    addExam(exam.filter((x) => !!answers[x.id] && isRight(x.answer, answers[x.id])).length, exam.length);
  }, [exam, submitted, minutes, seconds, answers, addExam]);

  // Every section is selected by default.
  const allKeys = useMemo(() => {
    const out = new Set<string>();
    if (!q.data) return out;
    for (const bookId of BOOK_IDS) for (const sec of q.data.books[bookId]?.sections ?? []) out.add(sectionKey(bookId, sec));
    return out;
  }, [q.data]);
  const selectedKeys = keys ?? allKeys;

  const available = useMemo(() => {
    if (!q.data) return 0;
    return selectedGroups(q.data, books, selectedKeys, new Set(kinds)).reduce((n, g) => n + g.length, 0);
  }, [q.data, books, selectedKeys, kinds]);
  const maxCount = Math.max(1, Math.min(100, available));
  const shownCount = Math.min(count, maxCount);

  const pageHeading = <h1 className="text-balance text-2xl font-black tracking-tight sm:text-3xl">{tx("Մաթեմատիկա · Քննությունների կազմիչ")}</h1>;
  if (q.isLoading) return <div className="space-y-4 p-6">{pageHeading}<p role="status" className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> {tx("Բեռնվում է…")}</p></div>;
  if (q.error || !q.data) return <div className="space-y-4 p-6">{pageHeading}<p role="alert" className="text-destructive">{tx("Չհաջողվեց բեռնել թեստը։")}</p></div>;
  const index = q.data;

  function begin(items: Item[]) {
    setExamError(null);
    setShowForm(false);
    setExam(orderRandom ? shuffle(items) : items);
    setAnswers({});
    setChecked({});
    setSubmitted(false);
    setConfirmFinish(false);
    recorded.current = false;
    setSeconds(0);
    setStartedAt(Date.now());
    setTimerOn(true);
  }

  function start() {
    setExamError(null);
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 300) {
      setExamError(tx("Ժամանակը պետք է լինի 0-ից 300 ամբողջ րոպե։"));
      return;
    }
    try {
      if (mode === "exam") {
        const picked = pickSample(index, readLast());
        writeLast(picked.map((p) => p.id));
        begin(picked);
      } else {
        const picked = buildCustom(index, books, selectedKeys, shownCount, new Set(kinds));
        if (picked.length !== shownCount) {
          setExamError(tx("Ընտրված բաժիններում բավարար պատասխանելի հարցեր չկան։ Փոխիր բաժինները կամ հարցերի քանակը։"));
          return;
        }
        begin(picked);
      }
    } catch {
      setExamError(tx("Չհաջողվեց կազմել 65 հարցից բաղկացած թեստը։ Ստուգիր երկու մաթեմատիկայի գրքերի հարցերի տվյալները։"));
    }
  }

  function finish() {
    if (!exam || recorded.current) return;
    recorded.current = true;
    setSubmitted(true);
    setConfirmFinish(false);
    setShowForm(false);
    setTimerOn(false);
    addExam(exam.filter(correctOf).length, exam.length);
  }

  const correctOf = (x: Item) => answers[x.id] !== undefined && answers[x.id] !== "" && isRight(x.answer, answers[x.id]);
  const correct = exam ? exam.filter(correctOf).length : 0;
  const answeredCount = exam ? exam.filter((x) => answers[x.id] !== undefined && answers[x.id] !== "").length : 0;
  const numbers = new Map((exam ?? []).map((it, i) => [it.id, i + 1]));
  const displaySeconds = minutes ? Math.max(0, minutes * 60 - seconds) : seconds;
  const mathSubject = "ՄԱԹԵՄԱՏԻԿԱ";
  const formOpen = strict && showForm && !submitted;
  const answerRows: AnswerSheetRow[] = exam
    ? exam.map((item, i) => {
        const raw = answers[item.id] ?? "";
        const chosen =
          item.kind === "tf" ? (raw === "T" ? "Ճիշտ է" : raw === "F" ? "Սխալ է" : raw) : raw;
        const correct =
          item.kind === "tf" ? (item.answer === "T" ? "Ճիշտ է" : "Սխալ է") : item.answer;
        const status: AnswerSheetRow["status"] =
          raw === "" ? "empty" : isRight(item.answer, raw) ? "correct" : "wrong";
        return {
          n: i + 1,
          printed: String(item.task),
          chosen: chosen || "—",
          correct,
          status,
        };
      })
    : [];
  const mathChoiceGroups: FormChoiceGroup[] = [];
  const mathTexts: FormTextQuestion[] = [];
  if (exam) {
    const choiceItems = exam.filter((item) => item.kind === "choice");
    if (choiceItems.length) {
      mathChoiceGroups.push({
        id: "math-choice",
        title: tx("Ընտրովի պատասխանով առաջադրանքներ"),
        questions: choiceItems.map((item) => ({
          id: item.id,
          number: String(numbers.get(item.id) ?? 0),
          selected: answers[item.id] ?? "",
          options: [1, 2, 3, 4].map((value) => ({ value: String(value), label: String(value) })),
          onSelect: (value) => {
            if (!submitted) setAnswers((current) => ({ ...current, [item.id]: value }));
          },
        })),
      });
    }
    const tfItems = exam.filter((item) => item.kind === "tf");
    if (tfItems.length) {
      mathChoiceGroups.push({
        id: "math-tf",
        title: tx("Ճիշտ/սխալ առաջադրանքներ"),
        questions: tfItems.map((item) => ({
          id: item.id,
          number: String(numbers.get(item.id) ?? 0),
          selected: answers[item.id] ?? "",
          options: [{ value: "T", label: "Ճ" }, { value: "F", label: "Ս" }],
          onSelect: (value) => {
            if (!submitted) setAnswers((current) => ({ ...current, [item.id]: value }));
          },
        })),
      });
    }
    for (const item of exam.filter((entry) => entry.kind === "open")) {
      mathTexts.push({
        id: item.id,
        number: String(numbers.get(item.id) ?? 0),
        value: answers[item.id] ?? "",
        inputMode: "decimal",
        onChange: (value) => {
          if (!submitted) setAnswers((current) => ({ ...current, [item.id]: value }));
        },
      });
    }
  }

  return (
    <div className="sht-reference-tests mx-auto max-w-2xl space-y-4 px-3 pb-24 pt-4 lg:max-w-3xl">
      {exam && <section className="sht-exam-print-sheet hidden print:block" aria-label={tx("Տպվող քննություն")}>
        <UnifiedExamHeader subject={mathSubject} />
        <UnifiedExamInstructions />
        <p className="sht-exam-print-count">{exam.length} {tx("հարց")}</p>
        <ol className="space-y-7">
          {exam.map((item, i) => (
            <li key={item.id} className="sht-exam-print-question break-inside-avoid border-b pb-5">
              <p className="mb-2 text-sm font-bold">{i + 1}. {tx("Գիրք {book} · Գլուխ {chapter} · Բաժին {section} · Առաջադրանք {task}", { book: tx(BOOK_NAMES[item.book]), chapter: item.chapter, section: item.section, task: item.task })}</p>
              {!item.prompt && <TaskCrop book={item.book} segments={item.segments} task={item.task} />}
              {item.prompt && <MathQuestionText question={{ prompt: item.prompt, transcription: item.transcription }} />}
              {item.options && <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {item.options.map((option, optionIndex) => <li key={optionIndex}>{optionIndex + 1}) <MathContent text={option} /></li>)}
              </ol>}
              <p className="mt-4 border-b border-dotted border-black pb-3 text-xs">{tx("Պատասխան")}: ______________________________________________________</p>
            </li>
          ))}
        </ol>
        <AnswerSheet
          subject={mathSubject}
          rows={answerRows}
          score={correct}
          total={exam.length}
          finished={submitted}
          className="sht-exam-print-answer-sheet"
        />
      </section>}
      {exam && <h1 className="sr-only">{tx("Մաթեմատիկա · Քննություն")}</h1>}
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> {tx("Գլխավոր էջ")}
        </Link>
        <Link to="/math/books" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline">{tx("Գրքեր")} →</Link>
        <Link to="/math-videos" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline">{tx("Տեսադասեր")} →</Link>
      </div>

      {!exam ? (
        <>
          <ExamHero
            subject={tx("Մաթեմատիկա")}
            title={tx("Մաթեմատիկա · Քննությունների կազմիչ")}
            description={tx("Երկու շտեմարաններից ընտրիր 65 հարցանոց փորձնական քննություն կամ կազմիր անհատական թեստ։ Ընտրիր բաժինները, ժամանակը և հերթականությունը։")}
            sources={tx("2 շտեմարան")}
            available={BOOK_IDS.reduce((total, id) => total + (index.books[id]?.sections ?? []).reduce((sum, sec) => sum + sectionItems(id, sec).length, 0), 0)}
            icon={<Trophy className="size-5" />}
          />
          <section className="rounded-2xl border bg-muted/40 p-4 text-sm leading-relaxed">
            <p className="font-bold">{tx("ԳԹԿ-ի 2027 թ. մաթեմատիկայի ուղեցույց")}</p>
            <p className="mt-1 text-muted-foreground">{tx("Այս էջի 65 հարցանոց տարբերակը շտեմարանային փորձնական թեստ է։ ԳԹԿ-ի նոր ուղեցույցի հիմնական առաջադրանքների բաժանումն ու գնահատումը պետք է վերարտադրել առանձին, ոչ թե 65 պատահական հարցն անվանել պաշտոնական քննություն։")}</p>
            <a className="mt-2 inline-block font-semibold text-primary underline underline-offset-2"
              href="https://escs.gov.am/api/assets/0043d629-5784-4c17-ab41-c91c09a2e8eb"
              target="_blank" rel="noopener noreferrer">{tx("Բացել պաշտոնական ուղեցույցը")}</a>
          </section>
          <ExamBuilderTitle />
          {examError && <p role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm font-medium text-destructive">{examError}</p>}
          {progress.exams[0] && (
            <p className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              {tx("Վերջին արդյունքը՝ {c} / {t}", { c: progress.exams[0].correct, t: progress.exams[0].total })}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ["exam", <Trophy key="t" />, "Փորձնական թեստ ({n})", "Երկու մաթեմատիկայի շտեմարաններից"],
              ["custom", <ListChecks key="l" />, "Ըստ բաժինների", "Ընտրիր շտեմարանները, բաժինները և քանակը"],
            ] as const).map(([k, icon, title, desc]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-2xl border-2 bg-card p-4 text-left",
                  mode === k ? "border-primary" : "border-border hover:border-primary/40",
                )}
              >
                <span className="text-primary">{icon}</span>
                <span className="font-bold">{tx(title, { n: EXAM_SIZE })}</span>
                <span className="text-xs text-muted-foreground">{tx(desc)}</span>
              </button>
            ))}
          </div>

          <p className="rounded-xl border bg-muted/30 p-3 text-sm leading-relaxed text-muted-foreground">{tx("Առաջադրանքների բնօրինակ էջերը ցուցադրվում են անմիջապես յուրաքանչյուր հարցի հետ․ այլևս պետք չէ առանձին PDF գիրք բացել։")}</p>

          <div className="space-y-5 rounded-3xl border bg-card p-5 shadow-sm sm:p-7">
            {mode === "exam" ? (
              <p className="text-sm leading-relaxed">
                {tx("{n} հարց՝ պատահական ընտրված երկու մաթեմատիկայի շտեմարաններից։ Սա փորձնական թեստ է, ոչ թե հաստատված պաշտոնական քննության կառուցվածքի պատճեն։", { n: EXAM_SIZE })}
                {tx("Յուրաքանչյուր նոր թեստում հարցերը տարբեր են նախորդից։")}
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-semibold">{tx("Շտեմարաններ")}</p>
                  <div className="flex flex-wrap gap-2">
                    {BOOK_IDS.map((id) => {
                      const on = books.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setBooks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]))}
                          className={cn(
                            "h-10 rounded-xl border-2 px-4 text-sm font-bold",
                            on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40",
                          )}
                        >
                          {tx(BOOK_NAMES[id])}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">{tx("Բաժիններ")}</p>
                    <div className="flex gap-2 text-xs font-semibold">
                      <button type="button" className="text-primary hover:underline" onClick={() => setKeys(new Set(allKeys))}>{tx("Ընտրել բոլորը")}</button>
                      <button type="button" className="text-muted-foreground hover:underline" onClick={() => setKeys(new Set())}>{tx("Մաքրել")}</button>
                    </div>
                  </div>
                  {books.map((bookId) => (
                    <div key={bookId} className="space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{tx(BOOK_NAMES[bookId])}</p>
                      {byChapter(index.books[bookId]?.sections ?? []).map(([chapter, secs]) => (
                      <div key={chapter} className="space-y-2">
                      <p className="text-sm font-semibold text-muted-foreground">{tx("Գլուխ {n}", { n: chapter })}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {secs.map((sec) => {
                          const k = sectionKey(bookId, sec);
                          const n = sectionItems(bookId, sec).length;
                          return (
                            <label key={k} className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 hover:bg-muted/50">
                              <input
                                type="checkbox"
                                className="mt-1 size-4 accent-primary"
                                checked={selectedKeys.has(k)}
                                onChange={() => {
                                  const next = new Set(selectedKeys);
                                  if (next.has(k)) next.delete(k);
                                  else next.add(k);
                                  setKeys(next);
                                }}
                              />
                              <span className="min-w-0 text-sm">
                                <b>{tx("Բաժին {n}", { n: sec.section })}</b> <span className="text-muted-foreground">· {n}</span>
                                <span className="block text-xs leading-snug text-muted-foreground">{tx(sectionTitle(bookId, sec.chapter, sec.section))}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      </div>
                      ))}
                    </div>
                  ))}
                </div>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-bold">{tx("Առաջադրանքի տեսակները")}</legend>
                  <div className="flex flex-wrap gap-2">
                    {([
                      ["choice", "Ընտրովի պատասխանով"],
                      ["tf", "Ճիշտ կամ սխալ"],
                      ["open", "Կարճ թվային պատասխանով"],
                    ] as const).map(([kind, label]) => (
                      <label key={kind} className="flex items-center gap-2 rounded-xl border p-3 text-sm">
                        <input type="checkbox" className="size-4 accent-primary" checked={kinds.includes(kind)}
                          onChange={(e) => setKinds((old) => e.target.checked
                            ? [...old, kind] : old.filter((value) => value !== kind))} />
                        {tx(label)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="space-y-3">
                  <p className="text-sm font-semibold">
                    {tx("Հարցերի քանակը՝ {n}", { n: shownCount })} <span className="font-normal text-muted-foreground">· {tx("հասանելի է՝ {n}", { n: available })}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[5, 10, 20, 40, 65].filter((n) => n <= maxCount).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCount(n)}
                        className={cn(
                          "h-10 min-w-12 rounded-xl border-2 px-3 text-sm font-bold",
                          shownCount === n ? "border-primary bg-primary/10" : "border-border hover:border-primary/40",
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <Slider min={1} max={maxCount} step={1} value={[shownCount]} onValueChange={(v) => setCount(v[0] ?? 20)} disabled={available === 0} />
                </div>
              </>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-bold">{tx("Ռեժիմ")}</span>
                <select value={strict ? "strict" : practice ? "practice" : "exam"}
                  onChange={(e) => {
                    setPractice(e.target.value === "practice");
                    setStrict(e.target.value === "strict");
                  }}
                  className="h-12 w-full rounded-xl border bg-background px-3 text-sm">
                  <option value="exam">{tx("Քննություն · ստուգել վերջում")}</option>
                  <option value="practice">{tx("Ուսուցում · ստուգել յուրաքանչյուր հարցը")}</option>
                  <option value="strict">{tx("Քննություն · առանց օգնության")}</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-bold">{tx("Ժամանակ · րոպե")}</span>
                <input type="number" min={0} max={300} value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border bg-background px-3 text-sm" />
                <span className="block text-xs text-muted-foreground">{tx("0 = առանց սահմանափակման")}</span>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-bold">{tx("Հերթականություն")}</span>
                <select value={orderRandom ? "random" : "ordered"}
                  onChange={(e) => setOrderRandom(e.target.value === "random")}
                  className="h-12 w-full rounded-xl border bg-background px-3 text-sm">
                  <option value="ordered">{tx("Գրքի հերթականությամբ")}</option>
                  <option value="random">{tx("Պատահական")}</option>
                </select>
              </label>
            </div>
            {mode === "custom" && available === 0 && (
              <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">{tx("Ընտրիր առնվազն մեկ բաժին՝ թեստը սկսելու համար։")}</p>
            )}
            <Button
              className="h-12 w-full rounded-2xl"
              disabled={(mode === "custom" && available === 0) || !Number.isInteger(minutes) || minutes < 0 || minutes > 300}
              onClick={start}
            >
              {tx("Սկսել · {n} հարց", { n: mode === "custom" ? shownCount : EXAM_SIZE })}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="sticky top-2 z-10 flex items-center justify-between gap-3 rounded-2xl border bg-background/95 p-4 shadow-md backdrop-blur">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{tx(strict ? "Թեստ · Մաթեմատիկա · առանց օգնության" : "Թեստ · Մաթեմատիկա")}</p>
              <p className="text-xs text-muted-foreground">
                {submitted ? tx("Արդյունք՝ {c} / {t}", { c: correct, t: exam.length }) : tx("{n} / {t} հարց պատասխանված", { n: answeredCount, t: exam.length })}
                {strict && !submitted && <> · {tx("Ներդիրների փոխում՝ {n}", { n: tabSwitches })}</>}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              {strict && !submitted && (
                <Button
                  type="button"
                  size="sm"
                  variant={formOpen ? "default" : "outline"}
                  onClick={() => setShowForm((open) => !open)}
                >
                  {tx(formOpen ? "Վերադառնալ հարցերին" : "Անցնել ձևաթղթին")}
                </Button>
              )}
              {submitted && <><PrintThemeControl /><Button type="button" variant="outline" size="sm" onClick={() => { markPrinting(true); window.print(); }}>
                <Printer className="mr-1 size-4" />{tx("Ներբեռնել PDF / Տպել")}
              </Button></>}
              <span className="flex items-center gap-1 font-mono text-sm">
                <Timer className="size-4" />
                {Math.floor(displaySeconds / 60)}:{String(displaySeconds % 60).padStart(2, "0")}
              </span>
              {!submitted ? (
                <Button onClick={() => setConfirmFinish(true)}>{tx("Ավարտել")}</Button>
              ) : (
                <Button variant="outline" onClick={() => { setShowForm(false); setExam(null); }}>
                  <RefreshCw className="mr-1 size-4" /> {tx("Նոր թեստ")}
                </Button>
              )}
            </div>
          </div>

          {strict && tabWarning && !submitted && (
            <div role="alert" className="rounded-2xl border-2 border-destructive/60 bg-destructive/10 p-4 text-sm">
              <p className="font-black text-destructive">{tx("Առանց օգնության ռեժիմ")}</p>
              <p className="mt-1">
                {tx("Դուք լքել եք քննության ներդիրը։ Ներդիրների փոփոխումը թույլատրված չէ։ Փորձեր՝ {n}։", { n: tabSwitches })}
              </p>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={dismissWarning}>
                {tx("Շարունակել")}
              </Button>
            </div>
          )}

          {confirmFinish && !submitted && (
            <div role="alertdialog" aria-modal="false" className="space-y-3 rounded-2xl border border-primary/40 bg-card p-4 shadow-sm">
              <p className="font-semibold">{tx("Ավարտե՞լ թեստը։ Չպատասխանած հարցերը կստանան 0 միավոր։")}</p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={finish}>{tx("Այո, ավարտել")}</Button>
                <Button variant="outline" onClick={() => setConfirmFinish(false)}>{tx("Շարունակել")}</Button>
              </div>
            </div>
          )}

          {formOpen ? (
            <div className="space-y-4">
              <AnswerFormPaper
                subject={mathSubject}
                choiceGroups={mathChoiceGroups}
                texts={mathTexts}
                footerNote="Պատասխանները նշե՛ք այս ձևաթղթում։"
              />
              <Button variant="outline" className="w-full" onClick={() => setShowForm(false)}>
                {tx("Վերադառնալ հարցերին")}
              </Button>
            </div>
          ) : (
            <>
              {!strict && <MathTools />}
              {groupItems(exam).map((g) => (
            <section key={g.key} className="space-y-3 rounded-3xl border bg-card p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {tx("{book} · Գլուխ {c} · Բաժին {s} · Առաջադրանք {t}", { book: tx(BOOK_NAMES[g.first.book]), c: g.first.chapter, s: g.first.section, t: g.first.task })}
              </p>
              <div className="space-y-4">
                {g.rows.map((it) => (
                  <div key={it.id} className="space-y-2 rounded-2xl bg-muted/20 p-2 sm:p-3">
                    {!it.prompt && <TaskCrop book={it.book} segments={it.segments} task={it.task} />}
                    <AnswerRow
                    key={it.id}
                    item={it}
                    n={numbers.get(it.id) ?? 0}
                    value={answers[it.id]}
                    submitted={submitted || (practice && !!checked[it.id])}
                    allowHelp={!strict}
                    onPick={(v) => { if (!submitted && !checked[it.id]) setAnswers((a) => ({ ...a, [it.id]: v })); }}
                    onCheck={practice && !submitted ? () => setChecked((a) => ({ ...a, [it.id]: true })) : undefined}
                    />
                  </div>
                ))}
              </div>
            </section>
              ))}
            </>
          )}

          {!submitted && (
            <Button className="w-full" onClick={() => setConfirmFinish(true)}>{tx("Ավարտել և տեսնել արդյունքը")}</Button>
          )}
          {submitted && (
            <p role="status" className="rounded-2xl bg-muted/60 p-4 text-center text-sm font-semibold">
              {tx("Արդյունք՝ {c} / {t}", { c: correct, t: exam.length })} · {Math.round((correct / exam.length) * 100)}%
            </p>
          )}
          {submitted && strict && (
            <p className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-center text-sm font-semibold text-destructive">
              {tx("Առանց օգնության ռեժիմ · ներդիրների փոխում՝ {n}", { n: tabSwitches })}
            </p>
          )}
          {submitted && (
            <AnswerSheet
              subject={mathSubject}
              rows={answerRows}
              score={correct}
              total={exam.length}
              finished
            />
          )}
        </>
      )}
    </div>
  );
}

