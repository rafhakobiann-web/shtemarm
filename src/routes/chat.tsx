import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { learningStorage } from "@/lib/guest-mode";
import { Loader2, Send, Bot, User, ThumbsDown, RotateCcw, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chatReply } from "@/lib/chat.functions";
import { cn } from "@/lib/utils";
import { useLang, useTx } from "@/lib/lang";
import { studyLabels, STUDY_MODE_DEFAULT, type StudyMode } from "@/lib/ai-study-modes";
import { useProgress } from "@/lib/progress";
import { clearTutorMemory, readTutorMemory, writeTutorMemory } from "@/lib/tutor-memory";

export const Route = createFileRoute("/chat")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { property: "og:title", content: "Չատբոտ · Shtemarm" },
      { property: "og:description", content: "Հարցրեք Shtemarm-ի օգնականին ուսման և քննության հարցերի մասին։" },
      { title: "Չատբոտ · Shtemarm" },
      { name: "description", content: "Հարցրեք Shtemarm-ի օգնականին ուսման և քննության հարցերի մասին։" },
    ],
  }),
  component: ChatPage,
});

type Msg = { role: "user" | "assistant"; content: string; failed?: boolean; offline?: boolean; needsReview?: boolean };

import { useKatex, RichText } from "@/components/MathText";


const MODE_KEY = "shtemarm:tutor-mode:v1";
function readPreferredMode(): StudyMode {
  try {
    const saved = learningStorage.getItem(MODE_KEY);
    return saved === "hint" || saved === "explain" || saved === "quiz" || saved === "adaptive"
      ? saved : STUDY_MODE_DEFAULT;
  } catch { return STUDY_MODE_DEFAULT; }
}


function ChatPage() {
  const tx = useTx();
  const lang = useLang();
  const labels = studyLabels[lang];
  const progress = useProgress();
  const [personalize, setPersonalize] = useState(false);
  const [remember, setRemember] = useState(false);
  const [focusTopic, setFocusTopic] = useState("");
  useEffect(() => { const saved = readTutorMemory(); setMode(saved.enabled ? saved.preferredMode : readPreferredMode()); if (saved.enabled) { setRemember(true); setPersonalize(true); setFocusTopic(saved.focusTopics[0] ?? ""); } }, []);
  const changeMemory = (enabled: boolean) => {
    setRemember(enabled);
    if (enabled) { setPersonalize(true); writeTutorMemory({ enabled: true, preferredMode: mode, focusTopics: focusTopic ? [focusTopic] : [] }); }
    else { clearTutorMemory(); }
  };
  const forgetMemory = () => { clearTutorMemory(); setRemember(false); setPersonalize(false); setFocusTopic(""); };
  const ui = {
    hy: { brand:"Shtemarm · AI ուսուցիչ", greeting:"Ինչո՞վ կարող եմ օգնել այսօր?", intro:"Ուղարկիր առաջադրանքը կամ ընտրիր առաջարկներից մեկը։ Կօգնեմ հասկանալ հարցը և լուծել այն։", math:"Մաթեմատիկա", mathSub:"Լուծում՝ քայլ առ քայլ", explain:"Բացատրություն", explainSub:"Հասկանալի դաս՝ օրինակներով", english:"Անգլերեն", englishSub:"Քերականություն և բառապաշար", quiz:"Փոքրիկ թեստ", quizSub:"Ստուգիր գիտելիքներդ", mathPrompt:"Լուծիր այս մաթեմատիկական խնդիրը քայլ առ քայլ", explainPrompt:"Բացատրիր այս թեման պարզ օրինակներով", englishPrompt:"Օգնիր ինձ անգլերենի քերականության հարցում", quizPrompt:"Ստուգիր իմ գիտելիքները՝ կազմելով 5 հարցից բաղկացած փոքրիկ թեստ", placeholder:"Գրիր հարցդ կամ տեղադրիր առաջադրանքը…", enter:"Enter՝ ուղարկել · Shift + Enter՝ նոր տող", settings:"Ուսուցման կարգավորումներ", chatSettings:"Կարգավորումներ", next:"Գրիր հաջորդ հարցդ…", assistant:"Քննությունների և դասերի օգնական" },
    en: { brand:"Shtemarm · AI tutor", greeting:"What can I help with today?", intro:"Send a task or choose a suggestion. I’ll help you understand the question and work through it.", math:"Mathematics", mathSub:"Step-by-step solutions", explain:"Explanation", explainSub:"Clear lessons with examples", english:"English", englishSub:"Grammar and vocabulary", quiz:"Quick quiz", quizSub:"Check your knowledge", mathPrompt:"Solve this math problem step by step", explainPrompt:"Explain this topic with simple examples", englishPrompt:"Help me with an English grammar question", quizPrompt:"Test my knowledge with a short 5-question quiz", placeholder:"Ask anything or paste a task…", enter:"Enter to send · Shift + Enter for a new line", settings:"Learning preferences", chatSettings:"Settings", next:"Ask your next question…", assistant:"Your study and exam assistant" },
    ru: { brand:"Shtemarm · ИИ-учитель", greeting:"Чем я могу помочь сегодня?", intro:"Отправь задание или выбери подсказку. Я помогу понять вопрос и решить его.", math:"Математика", mathSub:"Решение по шагам", explain:"Объяснение", explainSub:"Понятные уроки с примерами", english:"Английский", englishSub:"Грамматика и словарный запас", quiz:"Мини-тест", quizSub:"Проверь свои знания", mathPrompt:"Реши эту задачу по математике пошагово", explainPrompt:"Объясни эту тему на простых примерах", englishPrompt:"Помоги мне с вопросом по английской грамматике", quizPrompt:"Проверь мои знания коротким тестом из 5 вопросов", placeholder:"Напиши вопрос или вставь задание…", enter:"Enter — отправить · Shift + Enter — новая строка", settings:"Настройки обучения", chatSettings:"Настройки", next:"Задай следующий вопрос…", assistant:"Помощник по учёбе и экзаменам" },
  }[lang];
  const answerResults = Object.values(progress.answers);
  const studySummary = { reviewed: answerResults.length, incorrect: answerResults.filter(value => value === 0).length };
  const [mode,setMode] = useState<StudyMode>(STUDY_MODE_DEFAULT);
  // Save only the learning preference, never conversation text or signed tokens.
  const selectMode = (next:StudyMode) => {
    setMode(next);
    try { learningStorage.setItem(MODE_KEY, next); } catch { /* private browsing */ }
    if (remember) writeTutorMemory({ enabled: true, preferredMode: next, focusTopics: focusTopic ? [focusTopic] : [] });
  };

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Record<number, "bad" | "clear">>({});
  const endRef = useRef<HTMLDivElement>(null);
  // Opaque HMAC-signed context supplied by the server. No prior assistant
  // messages or browser-claimed roles are sent as trusted conversation history.
  const contextTokenRef = useRef<string | undefined>(undefined);
  const katex = useKatex();

  // The conversation lives only in this page's memory: nothing is stored in the browser or the database.
  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    // Keep error messages visible but never send them back as fake assistant context.
    const next: Msg[] = [...messages.filter(m => !m.failed), { role: "user", content: content.slice(0, 2000) }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await chatReply({ data: {
        question:content, contextToken:contextTokenRef.current,
        mode, locale:lang,
        ...(personalize ? { studySummary } : {}),
        ...(remember && focusTopic ? { focusTopic } : {}),
      } });
      if (!res.error && "contextToken" in res && typeof res.contextToken === "string")
        contextTokenRef.current = res.contextToken;
      setMessages((m) => [...m, { role: "assistant", content: res.error ? tx(res.text) : res.text, failed: !!res.error, offline: !!res.offline }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: tx("Չհաջողվեց պատասխանել։ Փորձեք կրկին։"), failed: true }]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        endRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }, 50);
    }
  };

  const starterCards = [
    { prompt: ui.mathPrompt, title: ui.math, subtitle: ui.mathSub, icon: "∑" },
    { prompt: ui.explainPrompt, title: ui.explain, subtitle: ui.explainSub, icon: "✳" },
    { prompt: ui.englishPrompt, title: ui.english, subtitle: ui.englishSub, icon: "文" },
    { prompt: ui.quizPrompt, title: ui.quiz, subtitle: ui.quizSub, icon: "✓" },
  ];

  return (
    <div className="mx-auto flex min-h-[calc(100svh-12rem)] w-full max-w-4xl flex-col gap-5 py-5 sm:py-8">
      {messages.length === 0 ? (
        <section className="flex flex-1 flex-col items-center justify-center gap-7 py-8 text-center sm:py-12">
          <div className="grid size-14 place-items-center rounded-2xl border border-primary/15 bg-primary/8 text-primary"><Bot className="size-7" aria-hidden="true" /></div>
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-semibold text-primary">{ui.brand}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{ui.greeting}</h1>
            <p className="text-sm leading-6 text-muted-foreground sm:text-base">{ui.intro}</p>
          </div>
          <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            {starterCards.map(card => <button key={card.title} type="button" onClick={() => void send(card.prompt)} className="group flex min-h-[88px] items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/45 hover:bg-primary/[.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-lg font-semibold text-primary">{card.icon}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-foreground">{card.title}</span><span className="mt-1 block text-xs text-muted-foreground">{card.subtitle}</span></span>
              <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5">→</span>
            </button>)}
          </div>
          <form className="w-full max-w-3xl" onSubmit={e => { e.preventDefault(); void send(input); }}>
            <div className="rounded-3xl border border-border bg-card p-2 shadow-[0_12px_38px_-28px_rgba(15,35,55,.35)] focus-within:border-primary/45">
              <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }} rows={2} maxLength={2000} placeholder={ui.placeholder} aria-label={tx("Հաղորդագրություն")} className="min-h-16 w-full resize-none border-0 bg-transparent px-3 py-3 text-[0.95rem] outline-none ring-0 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-0" />
              <div className="flex items-center justify-between gap-3 px-2 pb-1"><span className="text-[11px] text-muted-foreground">{ui.enter}</span><Button type="submit" disabled={loading || !input.trim()} aria-label={tx("Ուղարկել")} className="h-10 gap-2 rounded-xl px-4"><Send className="size-4" />{tx("Ուղարկել")}</Button></div>
            </div>
          </form>
          <details className="w-full max-w-3xl rounded-2xl border border-border bg-card/80 text-left">
            <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-foreground"><span className="flex items-center justify-between gap-3">{ui.settings}<span className="text-muted-foreground">⌄</span></span></summary>
            <div className="space-y-4 border-t border-border p-4">
              <div><h2 className="mb-1 text-sm font-bold">{labels.title}</h2><p className="mb-3 text-xs text-muted-foreground">{labels.instruction}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(["hint","explain","quiz","adaptive"] as const).map(key => <button type="button" key={key} aria-pressed={mode===key} onClick={() => selectMode(key)} className={cn("min-h-12 rounded-xl border px-3 py-2 text-left",mode===key?"border-primary bg-primary/10":"border-border hover:border-primary/40")}><span className="block text-sm font-semibold">{labels[key]}</span><span className="mt-1 block text-xs text-muted-foreground">{labels[key+"Description" as "hintDescription"|"explainDescription"|"quizDescription"|"adaptiveDescription"]}</span></button>)}
                </div>
              </div>
              <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={personalize} onChange={event => setPersonalize(event.target.checked)} className="mt-1 size-4 accent-primary" /><span><strong className="block">{lang==="hy"?"Անհատականացնել իմ առաջընթացով":lang==="ru"?"Учитывать мой прогресс":"Personalize using my progress"}</strong><span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang==="hy"?"Միայն քո համաձայնությամբ կփոխանցվեն առաջընթացի ընդհանուր թվերը՝ առանց հարցերի տեքստերի։":lang==="ru"?"Только с твоего согласия будут переданы общие показатели прогресса, без текста заданий.":"Only summary progress counts are shared with your permission, never question text."}</span></span></label>
              <div className="space-y-3 border-t border-border pt-3">
                <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={remember} onChange={event => changeMemory(event.target.checked)} className="mt-1 size-4 accent-primary" /><span><strong className="block">{lang==="hy"?"Հիշել ուսուցման նախընտրությունները":lang==="ru"?"Запомнить предпочтения обучения":"Remember learning preferences"}</strong><span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang==="hy"?"Պահվում են միայն ուսուցման ձևն ու նշած թեման այս դիտարկիչում։ Զրույցը չի պահպանվում։":lang==="ru"?"В этом браузере сохраняются только режим и тема обучения. Переписка не сохраняется.":"Only your learning mode and topic are saved in this browser. Chats are not saved."}</span></span></label>
                {remember && <label className="block space-y-1 text-xs font-semibold"><span>{lang==="hy"?"Կրկնելու թեմա (ըստ ցանկության)":lang==="ru"?"Тема для повторения (необязательно)":"Topic to revisit (optional)"}</span><input maxLength={60} value={focusTopic} onChange={event => { const topic=event.target.value; setFocusTopic(topic); writeTutorMemory({enabled:true,preferredMode:mode,focusTopics:topic?[topic]:[]}); }} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" /></label>}
                {remember && <button type="button" onClick={forgetMemory} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-muted">{lang==="hy"?"Ջնջել ուսուցման հիշողությունը":lang==="ru"?"Очистить память обучения":"Clear learning memory"}</button>}
              </div>
            </div>
          </details>
        </section>
      ) : (
        <>
          <header className="flex items-center justify-between gap-3"><div><h1 className="text-xl font-semibold">{tx("AI ուսուցիչ")}</h1><p className="text-xs text-muted-foreground">{ui.assistant}</p></div>
            <details className="relative"><summary className="cursor-pointer rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold">{ui.chatSettings}⌄</summary>
              <div className="absolute right-0 z-20 mt-2 w-[min(90vw,340px)] rounded-2xl border border-border bg-card p-4 shadow-xl"><p className="mb-2 text-sm font-bold">{labels.title}</p><div className="grid grid-cols-2 gap-2">
                {(["hint","explain","quiz","adaptive"] as const).map(key => <button type="button" key={key} aria-pressed={mode===key} onClick={() => selectMode(key)} className={cn("rounded-xl border p-2 text-left text-xs",mode===key?"border-primary bg-primary/10":"border-border")}><span className="block font-semibold">{labels[key]}</span><span className="mt-1 block text-muted-foreground">{labels[key+"Description" as "hintDescription"|"explainDescription"|"quizDescription"|"adaptiveDescription"]}</span></button>)}
              </div><label className="mt-3 flex items-start gap-2 text-xs"><input type="checkbox" checked={personalize} onChange={event => setPersonalize(event.target.checked)} className="mt-0.5 size-4 accent-primary" /><span>{lang==="hy"?"Անհատականացնել առաջընթացով":lang==="ru"?"Учитывать прогресс":"Personalize with progress"}</span></label></div>
            </details>
          </header>
          <div className="flex-1 space-y-4 rounded-2xl border border-border bg-card/55 p-3 sm:p-5">
            {messages.map((m,i) => <div key={i} className={cn("flex gap-2 sm:gap-3",m.role==="user"&&"justify-end")}>
              {m.role==="assistant"&&<span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Bot className="size-4"/></span>}
              <div className={cn("max-w-[88%] min-w-0 space-y-1",m.role==="user"&&"text-right")}>
                <div className={cn("whitespace-pre-line rounded-2xl px-4 py-3 text-[0.95rem] leading-relaxed break-words",m.role==="user"?"inline-block bg-secondary text-secondary-foreground text-left":m.failed?"border border-destructive/40 bg-destructive/5":"bg-card border border-border")}>{m.role==="assistant"&&m.offline&&<span className="mb-1 block text-xs font-semibold text-muted-foreground" role="status">{tx("Տեղային պատասխան (առանց AI-ի)")}</span>}<RichText text={m.content} katex={katex}/></div>
                {m.role==="assistant"&&!m.failed&&!m.offline&&<div className="flex flex-wrap items-center gap-1 px-1">
                  <button type="button" aria-pressed={feedback[i]==="bad"} onClick={()=>setFeedback(previous=>({...previous,[i]:"bad"}))} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted"><ThumbsDown className="size-3.5"/>{lang==="hy"?"Սխալ պատասխան":lang==="ru"?"Неверный ответ":"Incorrect answer"}</button>
                  <button type="button" disabled={loading} onClick={()=>void send(lang==="hy"?"Վերաբացատրիր նախորդ պատասխանդ պարզ, բնական հայերենով, առանց կրկնությունների։ Բանաձևերը գրիր միայն ճիշտ LaTeX-ով։":lang==="ru"?"Объясни предыдущий ответ проще и короче, без повторов.":"Explain your previous answer more simply and briefly without repetition.")} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted disabled:opacity-50"><RotateCcw className="size-3.5"/>{lang==="hy"?"Ավելի պարզ":lang==="ru"?"Проще":"Simplify"}</button>
                  <button type="button" disabled={loading} onClick={()=>void send(lang==="hy"?"Բացատրիր նախորդ պատասխանդ մեկ նոր, ճիշտ և պարզ օրինակով։":lang==="ru"?"Приведи другой простой пример.":"Explain using one different clear example.")} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted disabled:opacity-50"><BookOpen className="size-3.5"/>{lang==="hy"?"Այլ օրինակ":lang==="ru"?"Другой пример":"Another example"}</button>
                  {feedback[i]==="bad"&&<span role="status" className="text-xs text-muted-foreground">{lang==="hy"?"Նշված է որպես սխալ (միայն այս զրույցում)":lang==="ru"?"Отмечено в этом чате":"Marked in this chat"}</span>}
                </div>}
              </div>
              {m.role==="user"&&<span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><User className="size-4"/></span>}
            </div>)}
            {loading&&<div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin"/>{tx("Պատասխանը պատրաստվում է…")}</div>}
            <div ref={endRef}/>
          </div>
          <form className="sticky bottom-2 flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg" onSubmit={e=>{e.preventDefault();void send(input);}}>
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void send(input);}}} rows={2} maxLength={2000} placeholder={ui.next} aria-label={tx("Հաղորդագրություն")} className="min-h-11 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-[0.95rem] outline-none focus-visible:ring-0"/>
            <Button type="submit" disabled={loading||!input.trim()} aria-label={tx("Ուղարկել")} className="h-11 gap-1"><Send className="size-4"/></Button>
          </form>
        </>
      )}
      <p className="text-center text-[11px] text-muted-foreground">{tx("AI-ի պատասխանները կարող են սխալ լինել․ ստուգիր կարևոր տեղեկությունը։")}</p>
    </div>
  );
}
