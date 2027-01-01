import { memo, useId, useState } from "react";
import { ArmenianSentenceDiagram } from "@/components/ArmenianSentenceDiagram";
import { Link } from "@tanstack/react-router";
import { Check, X, Sparkles, Loader2 } from "@/components/icons";
import { useServerFn } from "@tanstack/react-start";
import { cn } from "@/lib/utils";
import { questionAnswerKey, type Unit, type MCQuestion } from "@/lib/books";
import { explainAnswer } from "@/lib/explain.functions";
import { Button } from "@/components/ui/button";
import { EnglishText, PassageTranslation } from "@/components/EnglishText";
import { useLang, useTx } from "@/lib/lang";
import { RichExplanation } from "@/components/RichExplanation";
import { getOfflineEnglishExplanation } from "@/lib/englishSectionOneMultilingual";
import { QuestionAiTutorAction } from "@/components/QuestionAiTutorAction";
import { ReportQuestionError } from "@/components/ReportQuestionError";
import type { QuestionTutorContext } from "@/lib/question-ai-tutor";

export type UnitAnswer = {
  mc?: Record<string, string>;
  nums?: (number | null)[];
  match?: Record<string, number>;
  /** Explicit "none of the numbered statements" answer for set tasks. */
  none?: boolean;
};

/* ---------- passage ---------- */
function PassageContent({ text, kind, allowHelp = true }: { text: string; kind: Unit["kind"]; allowHelp?: boolean }) {
  if (!text.trim()) return null;
  const lines = text.split("\n");
  if (/^\s*Line number/i.test(lines[0] ?? "")) {
    const rows = lines.slice(1).filter((l) => l.trim());
    const paras: { n: string; t: string }[][] = [];
    for (const l of rows) {
      const m = l.match(/^\s*(\d+)\s*\.(\s*)(.*)$/);
      const n = m?.[1] ?? "";
      const t = (m ? (m[3] ?? "") : l).trim();
      const newPara = !!m && (m[2]?.length ?? 0) >= 3;
      if (newPara || paras.length === 0) paras.push([]);
      paras[paras.length - 1]?.push({ n, t });
    }
    return (
      <div className="passage space-y-3 rounded-xl bg-muted/60 p-4 sm:p-6">
        {paras.map((p, i) => (
          <p key={i}>
            {p.map((r, j) => (
              <span key={j}>
                {r.n && <span className="mr-1 select-none whitespace-nowrap font-mono text-[0.75rem] font-semibold text-primary/80">{r.n}.</span>}
                <EnglishText text={r.t} context={text} interactive={allowHelp} />{" "}
              </span>
            ))}
          </p>
        ))}
      </div>
    );
  }
  if (kind === "match") {
    const cols = splitColumns(lines);
    if (!cols) {
      return (
        <div className="overflow-x-auto rounded-xl bg-muted/60 p-4 sm:p-6">
          <pre className="min-w-max font-mono text-[13px] leading-relaxed sm:text-sm"><EnglishText text={text} interactive={allowHelp} /></pre>
        </div>
      );
    }
    return (
      <div className="grid gap-3 md:grid-cols-2">
        {[cols.left, cols.right].map((items, ci) => (
          <ul key={ci} className="space-y-2 rounded-xl bg-muted/60 p-3 sm:p-4">
            {items.map((it, i) => (
              <li key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2 text-[0.95rem] leading-snug">
                <span className={cn("font-display text-sm font-bold", ci === 0 ? "text-primary" : "text-accent-foreground")}>{it.mark}</span>
                <span><EnglishText text={it.text} context={text} interactive={allowHelp} /></span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    );
  }
  if (kind === "set") {
    // numbered statements: join wrapped continuation lines
    // Lines before the first numbered item are the question itself: show them as a heading.
    const items: string[] = [];
    const heading: string[] = [];
    for (const l of lines) {
      if (/^\s*\d+\s*\.\s+\S/.test(l)) items.push(l.trim());
      else if (items.length === 0) { if (l.trim()) heading.push(l.trim()); }
      else if (l.trim()) items[items.length - 1] += "\n" + l.trim();
    }
    return (
      <>
      {heading.length > 0 && <p className="whitespace-pre-line font-medium leading-relaxed"><EnglishText text={heading.join("\n")} context={text} interactive={allowHelp} /></p>}
      <ol className="space-y-3">
        {items.map((it, i) => {
          const m = it.match(/^(\d+)\s*\.\s*([\s\S]*)$/);
          return (
            <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 rounded-lg bg-muted/50 p-3">
              <span className="font-display text-sm font-bold text-primary">{m?.[1]}</span>
              <span className="passage whitespace-pre-line text-[0.98rem]"><EnglishText text={(m ? m[2] : it) ?? ""} context={text} interactive={allowHelp} /></span>
            </li>
          );
        })}
      </ol>
      </>
    );
  }
  // prose: reflow hard-wrapped PDF lines into paragraphs
  const paras: string[] = [];
  let cur = "";
  for (const raw of lines) {
    const l = raw.replace(/\s+$/, "");
    const indented = /^\s{3,}\S/.test(l);
    const isList = /^\s*\d+\s*\.\s*\S/.test(l) && /^\s*\d+\s*\.\s*[a-z]/i.test(l) && l.length < 60;
    const isDialog = /^\s*[-–]/.test(l) || /^\s*\d\s?[.)]\s/.test(l) || /^\s*[A-Z][a-z]*:/.test(l);
    if (!l.trim()) {
      if (cur) paras.push(cur);
      cur = "";
    } else if ((indented || isDialog || isList) && cur) {
      paras.push(cur);
      cur = l.trim();
    } else cur = cur ? cur + " " + l.trim() : l.trim();
  }
  if (cur) paras.push(cur);
  return (
    <div className="passage space-y-3 rounded-xl bg-muted/60 p-4 sm:p-6">
      {paras.map((p, i) => (
        <p key={i}><EnglishText text={p} interactive={allowHelp} /></p>
      ))}
    </div>
  );
}

const Passage = memo(function Passage({ text, kind, allowHelp = true }: { text: string; kind: Unit["kind"]; allowHelp?: boolean }) {
  return <div><PassageContent text={text} kind={kind} allowHelp={allowHelp} />{allowHelp && <PassageTranslation key={text} text={text} />}</div>;
});

/* ---------- explanation ---------- */
function Explain(props: { instruction: string; passage: string; question: string; correct: string; chosen: string | null; options?: Record<string, string> | null }) {
  const tx = useTx();
  const lang = useLang();
  const fn = useServerFn(explainAnswer);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<"offline"|"cached"|"live"|null>(null);
  const [teachingStyle, setTeachingStyle] = useState<"hint"|"explain"|"practice">("explain");
  const label = mode==="offline"
    ? lang==="ru"?"Локальное объяснение (без ИИ)":lang==="en"?"Local explanation (no AI)":"Տեղային բացատրություն (առանց AI-ի)"
    : mode==="cached"
      ?lang==="ru"?"Сохранённое объяснение ИИ":lang==="en"?"Saved AI explanation":"Պահպանված AI բացատրություն"
      :lang==="ru"?"Объяснение ИИ":lang==="en"?"AI explanation":"AI բացատրություն";
  return (
    <div>
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={lang==="hy"?"AI ուսուցման ձևը":lang==="ru"?"Режим обучения ИИ":"AI teaching style"}>
      {(["hint","explain","practice"] as const).map(style => <button key={style} type="button" aria-pressed={teachingStyle===style} onClick={() => { setTeachingStyle(style); setText(null); setFailed(false); setMode(null); }} className={cn("min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary", teachingStyle===style?"border-primary bg-primary/10 text-primary":"border-border bg-card text-foreground hover:border-primary/40")}>{style==="hint"?(lang==="hy"?"Հուշում":lang==="ru"?"Подсказка":"Hint"):style==="practice"?(lang==="hy"?"Նմանատիպ վարժություն":lang==="ru"?"Похожее упражнение":"Similar exercise"):(lang==="hy"?"Բացատրություն":lang==="ru"?"Объяснение":"Explanation")}</button>)}
    </div>
    {text && mode && <p role="status" className="mb-2 text-xs font-semibold text-muted-foreground">{label}</p>}
    {text && <RichExplanation text={text} error={failed} source={mode === "offline" ? "offline" : mode === "cached" ? "cached" : "ai"}/>}
    {text && !failed && mode !== "offline" && <Button variant="ghost" type="button" disabled={loading} onClick={async () => {
      setLoading(true);
      try {
        const r = await fn({ data: { ...props, locale: lang, teachingStyle, stillConfused: true, options: props.options ?? null, passage: props.passage.slice(0, 5800) } });
        setText(r.error ? tx(r.text) : r.text);
        setFailed(r.error);
        setMode(r.offline ? "offline" : r.cached ? "cached" : "live");
      } catch {
        setText(tx("Չհաջողվեց ստանալ բացատրությունը։"));
        setMode(null);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    }} className="mt-2 h-auto min-h-8 text-xs">{tx("Դեռ չհասկա")}</Button>}
    {(!text || failed) && <Button
      variant="secondary"
      type="button"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        try {
          const r = await fn({ data: { ...props, locale: lang, teachingStyle, options: props.options ?? null, passage: props.passage.slice(0, 5800) } });
          setText(r.error ? tx(r.text) : r.text);
          setFailed(r.error);
          setMode(r.offline ? "offline" : r.cached ? "cached" : "live");
        } catch {
          setText(tx("Չհաջողվեց ստանալ բացատրությունը։"));
          setMode(null);
          setFailed(true);
        } finally {
          setLoading(false);
        }
      }}
      className="mt-3 h-auto min-h-10 whitespace-normal text-left"
    >
      {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
      {loading ? tx("Բացատրությունը պատրաստվում է…") : failed ? tx("Կրկին փորձել") : tx("Ստանալ բացատրություն")}
    </Button>}
    </div>
  );
}

/** Optional pre-study view: reading a solution does not submit or score an answer. */
function PeekExplanation(props: {
  instruction: string; passage: string; question: string; correct: string;
  chosen: string | null; explanation?: string | null;
}) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const label = lang === "en" ? "See the explanation before answering" :
    lang === "ru" ? "Посмотреть объяснение до ответа" : "Դիտել բացատրությունը՝ առանց պատասխան գրելու";
  return <div className="sht-prestudy-explanation mt-3 rounded-lg border border-primary/20 bg-card">
    <button type="button" aria-expanded={open} onClick={() => setOpen(x => !x)}
      className="flex min-h-12 w-full min-w-0 items-start justify-between gap-3 rounded-lg bg-card px-4 py-3 text-left text-sm font-semibold leading-6 text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <span className="min-w-0 flex-1 break-words">{label}</span><span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-foreground" aria-hidden="true">{open ? "−" : "+"}</span>
    </button>
    {open && <div className="space-y-3 border-t px-3 py-3">
      {props.explanation && <p role="note" className="text-sm leading-relaxed">{props.explanation}</p>}
      <p className="text-sm font-semibold">{lang === "en" ? "Correct answer" : lang === "ru" ? "Правильный ответ" : "Ճիշտ պատասխանը"}: {props.correct}</p>
      {!props.explanation && <Explain instruction={props.instruction} passage={props.passage}
        question={props.question} correct={props.correct} chosen={props.chosen}/>}
    </div>}
  </div>;
}

/* ---------- scoring ---------- */
/** Numeric answers compare ignoring spaces, so "1 200" and "1200" count the same. */
export const normNum = (x: string | undefined) => (x ?? "").replace(/\s/g, "");

export function isGtcClaimsBundle(u: Unit): boolean {
  return u.kind === "mc" && u.questions.length === 6 &&
    (
      /վեց պնդում|6 պնդում|պնդումների փունջ/i.test(u.passage) ||
      (/^bio[34]-s\d+-q\d+$/.test(u.id) &&
        u.questions.every((q) => q.options["1"] === "Ճիշտ է" && q.options["2"] === "Սխալ է"))
    ) &&
    u.questions.every((q) => q.answer === "1" || q.answer === "2");
}

export function scoreUnit(u: Unit, a: UnitAnswer | undefined) {
  if (u.kind === "mc" && isGtcClaimsBundle(u)) {
    // GTC rules: +1 correct true/false, -1 incorrect, 0 "don't know".
    // Deductions are clamped to zero *within the bundle*, not across the exam.
    const per = u.questions.map((q, i) => a?.mc?.[questionAnswerKey(u, i)] === q.answer);
    const wrong = u.questions.filter((q, i) => {
      const chosen = a?.mc?.[questionAnswerKey(u, i)];
      return (chosen === "1" || chosen === "2") && chosen !== q.answer;
    }).length;
    return { got: Math.max(0, per.filter(Boolean).length - wrong), total: 6, per };
  }
  if (u.kind === "mc") {
    const per = u.questions.map((q, i) => a?.mc?.[questionAnswerKey(u, i)] === q.answer);
    return { got: per.filter(Boolean).length, total: per.length, per };
  }
  if (u.kind === "num") {
    const per = u.questions.map((q, i) => normNum(a?.mc?.[questionAnswerKey(u, i)]) === normNum(q.answer));
    return { got: per.filter(Boolean).length, total: per.length, per };
  }
  if (u.kind === "match") {
    const ok = Object.entries(u.answer).every(([k, v]) => a?.match?.[k] === v);
    return { got: ok ? 1 : 0, total: 1, per: [ok] };
  }
  const given = (a?.nums ?? []).filter((x): x is number => x != null);
  const ok =
    u.kind === "set"
      ? (a?.none === true && given.length === 0 || given.length > 0 && a?.none !== true)
        && JSON.stringify([...given].sort((x, y) => x - y)) === JSON.stringify([...u.answer].sort((x, y) => x - y))
      : JSON.stringify(a?.nums ?? []) === JSON.stringify(u.answer);
  return { got: ok ? 1 : 0, total: 1, per: [ok] };
}

export function isAnswered(u: Unit, a: UnitAnswer | undefined, qn?: string) {
  if (!a) return false;
  if (u.kind === "mc" || u.kind === "num") return qn ? !!a.mc?.[qn] : u.questions.every((q, i) => !!a.mc?.[questionAnswerKey(u, i)]);
  if (u.kind === "match") return Object.keys(u.answer).every((k) => a.match?.[k]);
  if (u.kind === "seq") return (a.nums ?? []).filter((x) => x != null).length === u.answer.length;
  return (a.none === true && (a.nums ?? []).length === 0) || (a.nums ?? []).length > 0;
}

/* ---------- card ---------- */
export const UnitCard = memo(function UnitCard(props: {
  unit: Unit;
  instruction: string;
  instructionEn?: string;
  value: UnitAnswer | undefined;
  onChange: (v: UnitAnswer) => void;
  /** questions (mc n, or "unit") whose answers are revealed */
  revealed: (key: string) => boolean;
  onCheck?: (key: string) => void;
  header?: React.ReactNode;
  tutorContext?: QuestionTutorContext;
  /** Hide the AI tutor actions, e.g. on the printed exam sheet. */
  showTutor?: boolean;
  /** Hide all learning help: AI explanations, peeking, translation and grammar links. */
  allowHelp?: boolean;
}) {
  const { unit: u, value: a, onChange, revealed } = props;
  const allowHelp = props.allowHelp !== false;
  const tx = useTx();
  const language = useLang();
  const cardId = useId();
  const [passageOpen, setPassageOpen] = useState(true);
  const words = language === "en" ? {
    passage: "Reading text", hide: "Collapse text", expand: "Expand text", questions: "Go to questions", back: "Back to text",
    answered: "answered", checked: "checked", group: "Questions", wrong: "Review the correct answer:", correct: "Well done! Correct answer.",
  } : language === "ru" ? {
    passage: "Текст задания", hide: "Свернуть текст", expand: "Развернуть текст", questions: "К вопросам", back: "К тексту",
    answered: "отвечено", checked: "проверено", group: "Вопросы", wrong: "Правильный ответ:", correct: "Отлично! Правильный ответ.",
  } : {
    passage: "Առաջադրանքի տեքստը", hide: "Ծալել տեքստը", expand: "Բացել տեքստը", questions: "Անցնել հարցերին", back: "Վերադառնալ տեքստին",
    answered: "պատասխանված", checked: "ստուգված", group: "Հարցեր", wrong: "Ճիշտ պատասխանը՝", correct: "Կեցցե՜ս։ Ճիշտ պատասխան է։",
  };
  const keys = u.kind === "mc" || u.kind === "num" ? u.questions.map((_, i) => questionAnswerKey(u, i)) : ["unit"];
  const answeredCount = keys.filter(key => isAnswered(u, a, key === "unit" ? undefined : key)).length;
  const checkedCount = keys.filter(key => revealed(key)).length;
  const questionId = (index: number) => `${cardId}-question-${index}`;

  const mcBlock = (q: MCQuestion, index: number) => {
    const answerKey = u.kind === "mc" ? questionAnswerKey(u, index) : q.n;
    const show = revealed(answerKey);
    const chosen = a?.mc?.[answerKey];
    const optionEntries = Object.entries(isGtcClaimsBundle(u) ? { ...q.options, "3": tx("Չգիտեմ") } : q.options);
    const keyboardEnabled = !!props.onCheck && optionEntries.length > 0 && optionEntries.length <= 9;
    const englishSource = /^([123])-(\d+)-/.exec(u.id);
    return (
      <section key={answerKey} aria-labelledby={questionId(index)} tabIndex={keyboardEnabled ? 0 : undefined}
        onKeyDown={event => {
          // Only handle keys while the question card itself has focus.
          // Native radio/buttons, text inputs, translations and dialogs keep their own shortcuts.
          if (!keyboardEnabled || show || event.target !== event.currentTarget) return;
          if (/^[1-9]$/.test(event.key)) {
            const option = optionEntries[Number(event.key) - 1];
            if (!option) return;
            event.preventDefault();
            onChange({ ...a, mc: { ...a?.mc, [answerKey]: option[0] } });
          } else if (event.key === "Enter" && chosen) {
            event.preventDefault();
            props.onCheck?.(answerKey);
          }
        }}
        className={cn("question-card rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5", show && chosen !== q.answer && "motion-safe:animate-shake")}>
        <div className="mb-3 flex gap-2">
          <span className="grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-primary px-1.5 font-display text-xs font-bold text-primary-foreground">
            {q.n}
          </span>
          <h3 id={questionId(index)} aria-label={q.stem || tx("Ընտրեք ճիշտ տարբերակը ({n})", { n: q.n })} className="min-w-0 whitespace-pre-line pt-0.5 font-medium leading-relaxed"><EnglishText text={q.stem || tx("Ընտրեք ճիշտ տարբերակը ({n})", { n: q.n })} interactive={allowHelp} /></h3>
        </div>
        {q.diagram && <figure className="mb-4 rounded-xl border bg-white p-3"><img src={q.diagram.src} alt={q.diagram.alt} width={350} height={250} loading="lazy" className="mx-auto h-auto w-full max-w-sm" /></figure>}
        <div role="group" aria-labelledby={questionId(index)} className="study-answer-grid grid gap-2">
          {optionEntries.map(([k, v]) => {
            const isC = k === q.answer;
            const isSel = chosen === k;
            return (
              <label
                key={k}
                // Native label activation works across text, whitespace and the radio
                // itself, including touch browsers and keyboard accessibility.
                // Translation buttons are intentionally not nested inside answers.
                className={cn(
                  "answer-option flex min-h-14 items-start gap-3 rounded-2xl border-2 px-3 py-3 text-left text-[0.95rem] transition-[color,background-color,border-color,transform,box-shadow] duration-200 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/50 motion-reduce:transition-none",
                  !show && "cursor-pointer active:scale-[0.995] motion-reduce:transform-none",
                  !show && isSel && "border-primary bg-primary/10 shadow-sm",
                  !show && !isSel && "border-border hover:border-primary/50 hover:bg-muted/60",
                  show && isC && "border-success bg-success/10",
                  show && isSel && !isC && "border-destructive bg-destructive/10",
                  show && !isC && !isSel && "border-border opacity-60",
                )}
              >
                <input
                  type="radio"
                  name={`${u.id}:${answerKey}`}
                  value={k}
                  checked={isSel}
                  disabled={show}
                  onChange={() => onChange({ ...a, mc: { ...a?.mc, [answerKey]: k } })}
                  aria-label={tx("Ընտրել {n} հարցի {k} տարբերակը", { n: q.n, k })}
                  aria-describedby={`${questionId(index)}-option-${k}`}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span aria-hidden="true" className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-lg border text-sm font-bold",
                  isSel ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground",
                )}>{k}</span>
                <span id={`${questionId(index)}-option-${k}`} className="min-w-0 flex-1 leading-relaxed">
                  {q.diagramOptions?.[k] ? (
                    <span className="flex flex-col items-start gap-2">
                      <span className="text-xs font-medium text-muted-foreground">{v}</span>
                      <ArmenianSentenceDiagram
                        graph={q.diagramOptions[k]}
                        label={`Հարց ${q.n}, գծապատկեր ${k}`}
                      />
                    </span>
                  ) : v.trim() ? v
                    : <span className="text-xs font-medium text-destructive">{tx("Տարբերակի տեքստը բացակայում է․ ստուգում է պահանջվում")}</span>}
                </span>
                {show && isC && <Check aria-hidden="true" className="size-4 shrink-0 text-success" />}
                {show && isSel && !isC && <X aria-hidden="true" className="size-4 shrink-0 text-destructive" />}
              </label>
            );
          })}
        </div>
        {allowHelp && englishSource && <Link to="/english-grammar"
          search={{book:Number(englishSource[1]),section:Number(englishSource[2]),topic:undefined}}
          className="mt-3 inline-flex min-h-11 items-center rounded-lg border px-3 py-2 text-sm font-semibold text-primary hover:bg-muted">
          {language==="en"?"Study this section's rules":language==="ru"?"Правила этого раздела":"Նախ սովորել այս բաժնի կանոնները"}
        </Link>}
        {allowHelp && !show && <PeekExplanation
          instruction={props.instructionEn ?? props.instruction}
          passage={u.passage}
          question={`${q.stem}\n${Object.entries(q.options).map(([k,v]) => `${k}) ${v}`).join("\n")}`}
          correct={`${q.answer}) ${q.options[q.answer] ?? ""}`}
          chosen={chosen ? `${chosen}) ${q.options[chosen] ?? ""}` : null}
          explanation={q.explanation || getOfflineEnglishExplanation(u.id,q.n,language)}
        />}
        {keyboardEnabled && !show && <p className="sht-answer-keyboard-tip mt-3 text-xs text-muted-foreground">
          {language === "en" ? `Keyboard: focus this card, use 1–${optionEntries.length} to choose, Enter to check.` : language === "ru" ? `Клавиатура: выбери карточку, нажми 1–${optionEntries.length}, затем Enter.` : `Ստեղնաշարով՝ ընտրիր քարտը, սեղմիր 1–${optionEntries.length}, ապա Enter։`}
        </p>}
        {props.onCheck && !show && (
          <button type="button" disabled={!chosen} onClick={() => props.onCheck?.(answerKey)} className="study-check mt-3 inline-flex min-h-11 items-center rounded-xl border border-primary/25 bg-primary/5 px-4 text-sm font-bold text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
            {tx("Ստուգել →")}
          </button>
        )}
        {allowHelp && props.showTutor !== false && <QuestionAiTutorAction context={{
          ...props.tutorContext,
          question: q.stem,
          options: optionEntries.map(([key, value]) => `${key}) ${value}`),
          passage: u.passage,
          instruction: props.instruction,
          imageUrls: q.diagram ? [q.diagram.src] : [],
          imageDescriptions: q.diagram ? [q.diagram.alt] : [],
          questionNumber: q.n,
          task: u.label,
          unitId: u.id,
        }} />}
        <ReportQuestionError unitId={u.id} questionNumber={q.n} questionText={q.stem} />
        {show && chosen !== q.answer && <p role="status" className="mt-3 rounded-xl bg-muted px-3 py-3 text-sm font-semibold">
          {words.wrong} {q.answer}) {q.options[q.answer]}
        </p>}
        {allowHelp && show && (q.explanation || getOfflineEnglishExplanation(u.id, q.n, language)) && <div role="note" className="mt-3 rounded-xl border border-primary/15 bg-primary/5 px-3 py-3 text-sm leading-relaxed">
          <span className="font-black">{tx("Բացատրություն")}․ </span>{q.explanation || getOfflineEnglishExplanation(u.id, q.n, language)}
        </div>}

        {show && chosen === q.answer && (
          <div role="status" className="animate-pop mt-3 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm font-black text-success">
            <Sparkles className="size-4" /> {words.correct}
          </div>
        )}
        {allowHelp && show && !getOfflineEnglishExplanation(u.id, q.n, language) && (
          <Explain
            instruction={props.instructionEn ?? props.instruction}
            passage={u.passage}
            question={`${q.stem}\n${Object.entries(q.options).map(([k, v]) => `${k}) ${v}`).join("\n")}`}
            correct={`${q.answer}) ${q.options[q.answer]}`}
            chosen={chosen ? `${chosen}) ${q.options[chosen]}` : null}
            options={q.options}
          />
        )}
      </section>
    );
  };

  const numBlock = (q: { n: string; stem: string; answer: string; explanation?: string }, index: number) => {
    const answerKey = u.kind === "num" ? questionAnswerKey(u, index) : q.n;
    const show = revealed(answerKey);
    const val = a?.mc?.[answerKey] ?? "";
    const ok = normNum(val) === normNum(q.answer);
    return (
      <section key={answerKey} aria-labelledby={questionId(index)} className={cn("question-card rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5", show && !ok && "motion-safe:animate-shake")}>
        <div className="mb-3 flex gap-2">
          <span className="grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-primary px-1.5 font-display text-xs font-bold text-primary-foreground">
            {q.n}
          </span>
          <h3 id={questionId(index)} aria-label={q.stem || tx("Ընտրեք ճիշտ տարբերակը ({n})", { n: q.n })} className="min-w-0 whitespace-pre-line pt-0.5 font-medium leading-relaxed"><EnglishText text={q.stem} interactive={allowHelp} /></h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            inputMode="decimal"
            disabled={show}
            value={val}
            aria-label={tx("Պատասխան {n}", { n: q.n })}
            onChange={(e) => onChange({ ...a, mc: { ...a?.mc, [answerKey]: e.target.value } })}
            className={cn(
              "h-11 w-40 rounded-lg border-2 bg-background px-3 font-display text-lg font-bold focus:outline-none",
              !show && "border-border focus:border-primary",
              show && ok && "border-success bg-success/10",
              show && !ok && "border-destructive bg-destructive/10",
            )}
          />
          {show && <span role="status" className="text-sm font-semibold">{tx("Ճիշտ պատասխանը՝ {answer}", { answer: q.answer })}</span>}
        </div>
        {props.onCheck && !show && (
          <button type="button" disabled={!val.trim()} onClick={() => props.onCheck?.(answerKey)} className="study-check mt-3 inline-flex min-h-11 items-center rounded-xl border border-primary/25 bg-primary/5 px-4 text-sm font-bold text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
            {tx("Ստուգել →")}
          </button>
        )}
        {allowHelp && props.showTutor !== false && <QuestionAiTutorAction context={{
          ...props.tutorContext,
          question: q.stem,
          passage: u.passage,
          instruction: props.instruction,
          questionNumber: q.n,
          task: u.label,
          unitId: u.id,
        }} />}
        <ReportQuestionError unitId={u.id} questionNumber={q.n} questionText={q.stem} />
        {allowHelp && show && q.explanation && <div role="note" className="mt-3 rounded-xl border border-primary/15 bg-primary/5 px-3 py-3 text-sm leading-relaxed">
          <span className="font-black">{tx("Բացատրություն")}․ </span>{q.explanation}
        </div>}
        {show && ok && (
          <div role="status" className="animate-pop mt-3 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm font-black text-success">
            <Sparkles className="size-4" /> {words.correct}
          </div>
        )}
        {allowHelp && show && (
          <Explain
            instruction={props.instructionEn ?? props.instruction}
            passage={u.passage}
            question={q.stem}
            correct={q.answer}
            chosen={val.trim() ? val : null}
          />
        )}
      </section>
    );
  };

  const show = revealed("unit");
  const res = scoreUnit(u, a);
  const seqBlock =
    u.kind === "seq" ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold">{tx("Յուրաքանչյուր բացթողման համար ընտրեք բառի համարը")}</p>
          <div className="grid gap-2">
            {u.answer.map((ans, i) => {
              const v = a?.nums?.[i] ?? null;
              const max = Math.max(/(^|\s)8\s?[.)]/.test(u.passage) ? 8 : 7, ...u.answer);
              return (
                <div key={i} className="flex flex-wrap items-center gap-1.5">
                  <span className="w-16 shrink-0 text-xs font-bold text-muted-foreground">{tx("Բաց {n}", { n: i + 1 })}</span>
                  {Array.from({ length: max }, (_, k) => k + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={show}
                      onClick={() => {
                        const arr = [...(a?.nums ?? Array(u.answer.length).fill(null))];
                        arr[i] = v === n ? null : n;
                        onChange({ ...a, nums: arr });
                      }}
                      aria-pressed={v === n}
                      aria-label={`${tx("Բաց {n}", { n: i + 1 })}: ${n}`}
                      className={cn("sht-print-choice", numCls(v === n, show, n === ans))}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ) : null;
  const correctText =
    u.kind === "match"
      ? Object.entries(u.answer).map(([k, v]) => `${k}${v}`).join(" ")
      : u.kind === "set" || u.kind === "seq"
        ? u.answer.length ? u.answer.join(", ") : tx("Ոչ մեկը")
        : "";
  const chosenText =
    u.kind === "match"
      ? Object.entries(a?.match ?? {}).map(([k, v]) => `${k}${v}`).join(" ")
      : (a?.nums ?? []).map((x) => x ?? "_").join(", ");

  return (
    <article aria-label={`${words.group} · ${u.label}`} className="study-unit question-card shadow-card space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
      {props.header ?? <p className="sht-study-unit-eyebrow">{language === "en" ? "Task" : language === "ru" ? "Задание" : "Առաջադրանք"} {u.label}</p>}
      {keys.length > 1 && <div className="study-unit-status flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
        <span>{answeredCount} / {keys.length} {words.answered}</span>
        <span>{checkedCount} / {keys.length} {words.checked}</span>
        <div role="progressbar" aria-label={words.checked} aria-valuemin={0} aria-valuemax={keys.length} aria-valuenow={checkedCount} className="sht-study-unit-meter">
          <span style={{width:`${(checkedCount / keys.length) * 100}%`}} />
        </div>
      </div>}
      <div className="sht-unit-instruction space-y-1">
        <p className="text-sm font-semibold text-primary">{props.instruction}</p>
        {props.instructionEn && <p className="text-xs italic text-muted-foreground"><EnglishText text={props.instructionEn} interactive={allowHelp} /></p>}
      </div>
      {(() => {
        const split = !!u.passage.trim() && (u.kind === "mc" || u.kind === "num" || u.kind === "seq");
        const qs = (
          <div id={`${cardId}-answers`} tabIndex={-1} className="study-question-list min-w-0 space-y-4">
            {split && <a href={`#${cardId}-passage`} onClick={() => setPassageOpen(true)} className="study-context-link">{words.back} ↑</a>}
            {u.kind === "mc" && <div className="space-y-3">{u.questions.map(mcBlock)}</div>}
            {u.kind === "num" && (
              <div role={u.questions.length > 1 ? "group" : undefined}
                aria-label={u.questions.length > 1 ? tx("Միևնույն խնդրի ենթահարցերը") : undefined}
                className="space-y-3">
                {u.questions.length > 1 && /(?:bio[34]-s6-|book-[34]:6:)/.test(u.id) && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">
                    <p className="font-bold">{tx("Խնդիր {n}", { n: u.label })}</p>
                    <p className="mt-1 text-muted-foreground">{tx("Ենթահարցերը ներկայացված են առանձին քարտերով։ Յուրաքանչյուրի պատասխանը ստուգվում է առանձին։")}</p>
                  </div>
                )}
                {u.questions.map(numBlock)}
              </div>
            )}
            {u.kind === "seq" && seqBlock}
          </div>
        );
        if (!split)
          return (
            <>
              <Passage text={u.passage} kind={u.kind} allowHelp={allowHelp} />
              {qs}
            </>
          );
        return (
          <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
            <section id={`${cardId}-passage`} aria-label={words.passage} className="study-passage min-w-0 rounded-xl border bg-card">
              <div className="study-passage-toolbar flex flex-wrap items-center justify-between gap-2 p-3">
                <button type="button" aria-expanded={passageOpen} aria-controls={`${cardId}-text`} onClick={() => setPassageOpen(open => !open)} className="min-h-11 rounded-lg px-2 text-left text-sm font-bold focus-visible:outline-2 focus-visible:outline-primary">
                  {words.passage} · {passageOpen ? words.hide : words.expand}
                </button>
                <a href={`#${cardId}-answers`} className="study-context-link">{words.questions} ↓</a>
              </div>
              <div id={`${cardId}-text`} hidden={!passageOpen} role="region" aria-label={`${words.passage} · ${u.label}`} tabIndex={0} className="study-passage-body">
                <Passage text={u.passage} kind={u.kind} allowHelp={allowHelp} />
              </div>
            </section>
            {qs}
          </div>
        );
      })()}

      {u.kind === "set" && (
        <NumPicker
          label={tx("Ընտրեք ճիշտ համարները")}
          count={u.count ?? 5}
          selected={(a?.nums ?? []).filter((x): x is number => x != null)}
          noneSelected={a?.none === true}
          onNone={() => onChange({ ...a, nums: [], none: true })}
          disabled={show}
          correct={show ? u.answer : undefined}
          onToggle={(n) => {
            const cur = (a?.nums ?? []).filter((x): x is number => x != null);
            onChange({ ...a, none: false, nums: cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n].sort() });
          }}
        />
      )}

      {u.kind === "match" && (
        <div className="grid gap-2">
          {Object.keys(u.answer).map((L) => {
            const max = u.count ?? Math.max(5, ...Object.values(u.answer), /1\.|1\)/.test(u.passage) && /6[.)]/.test(u.passage) ? 6 : 5);
            return (
              <div key={L} className="flex flex-wrap items-center gap-1.5">
                <span className="w-8 shrink-0 font-display font-bold">{L}</span>
                {Array.from({ length: max }, (_, k) => k + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={show}
                    onClick={() => {
                      const next = { ...a?.match };
                      if (next[L] === n) delete next[L];
                      else next[L] = n;
                      onChange({ ...a, match: next });
                    }}
                    aria-pressed={a?.match?.[L] === n}
                    aria-label={`${L}: ${n}`}
                    className={cn("sht-print-choice", numCls(a?.match?.[L] === n, show, u.answer[L] === n))}
                  >
                    {n}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {u.kind !== "mc" && u.kind !== "num" && props.onCheck && !show && isAnswered(u, a) && (
        <button type="button" onClick={() => props.onCheck?.("unit")} className="study-check inline-flex min-h-11 items-center rounded-xl border border-primary/25 bg-primary/5 px-4 text-sm font-bold text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary">
          {tx("Ստուգել →")}
        </button>
      )}
      {allowHelp && props.showTutor !== false && u.kind !== "mc" && u.kind !== "num" && <QuestionAiTutorAction context={{
        ...props.tutorContext,
        question: props.instruction,
        passage: u.passage,
        instruction: props.instruction,
        task: u.label,
        unitId: u.id,
      }} />}
      {u.kind !== "mc" && u.kind !== "num" && <ReportQuestionError unitId={u.id} questionNumber={u.label} questionText={props.instruction} />}
      {u.kind !== "mc" && u.kind !== "num" && show && (
        <div role="status" className={cn("rounded-xl p-4", res.got ? "bg-success/10" : "bg-destructive/10")}>
          <p className="font-bold">{res.got ? tx("Ճիշտ է") : tx("Սխալ է")}</p>
          <p className="text-sm">
            {tx("Ճիշտ պատասխանը՝")} <b>{correctText}</b>
            {!res.got && chosenText && <> · {tx("Ձեր պատասխանը՝")} {chosenText}</>}
          </p>
          {allowHelp && <Explain
            instruction={props.instructionEn ?? props.instruction}
            passage={u.passage}
            question="(see text)"
            correct={correctText}
            chosen={chosenText || null}
          />}
        </div>
      )}
    </article>
  );
});

function numCls(sel: boolean, show: boolean, correct: boolean) {
  return cn(
    "grid h-10 w-10 place-items-center rounded-lg border-2 font-display text-sm font-bold transition-colors",
    !show && sel && "border-primary bg-primary text-primary-foreground",
    !show && !sel && "border-border hover:border-primary/50",
    show && correct && "border-success bg-success/15",
    show && sel && !correct && "border-destructive bg-destructive/15",
    show && !sel && !correct && "opacity-50",
  );
}

function NumPicker(p: { label: string; count: number; selected: number[]; noneSelected: boolean; disabled: boolean; correct?: number[] | undefined; onToggle: (n: number) => void; onNone: () => void }) {
  const tx = useTx();
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{p.label}</p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: p.count }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" aria-pressed={p.selected.includes(n)} disabled={p.disabled} onClick={() => p.onToggle(n)} className={cn("sht-print-choice", numCls(p.selected.includes(n), !!p.correct, !!p.correct?.includes(n)))}>
            {n}
          </button>
        ))}
        <button
          type="button"
          disabled={p.disabled}
          aria-pressed={p.noneSelected}
          onClick={p.onNone}
          className={cn(
            "sht-print-choice sht-print-choice-wide min-h-11 rounded-lg border-2 px-3 text-sm font-bold transition-colors",
            p.noneSelected ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/50",
          )}
        >
          {tx("Ոչ մեկը")}
        </button>
      </div>
    </div>
  );
}

/** Split a two-column "match" block (A–D on the left, 1–6 on the right) into lists. */
function splitColumns(lines: string[]) {
  let col = Infinity;
  for (const l of lines) {
    const m = /\s{2,}(\d\s?[.)])\s/.exec(l);
    if (m && m.index > 4) col = Math.min(col, m.index + m[0].indexOf(m[1] ?? ""));
    const lead = /^(\s{8,})(\d\s?[.)])\s/.exec(l);
    if (lead) col = Math.min(col, (lead[1]?.length ?? 0));
  }
  if (!isFinite(col)) return null;
  const left: { mark: string; text: string }[] = [];
  const right: { mark: string; text: string }[] = [];
  const push = (arr: typeof left, chunk: string, re: RegExp) => {
    const s = chunk.trim();
    if (!s) return;
    const m = re.exec(s);
    if (m) arr.push({ mark: m[1] ?? "", text: s.slice(m[0].length).trim() });
    else { const last = arr[arr.length - 1]; if (last) last.text += " " + s; }
  };
  for (const l of lines) {
    push(left, l.slice(0, col), /^([A-EА-Г1-9])\s?[.)]\s*/);
    push(right, l.slice(col), /^(\d)\s?[.)]\s*/);
  }
  if (left.length < 3 || right.length < 3) return null;
  return { left, right };
}


