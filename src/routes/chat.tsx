import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { learningStorage } from "@/lib/guest-mode";
import { Loader2, Send, Bot, User, ThumbsDown, RotateCcw, BookOpen, Search } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { chatReply, chatWebStatus } from "@/lib/chat.functions";
import { cn } from "@/lib/utils";
import { useLang, useTx } from "@/lib/lang";
import { studyLabels, STUDY_MODE_DEFAULT, type StudyMode } from "@/lib/ai-study-modes";
import { useProgress } from "@/lib/progress";
import { clearTutorMemory, readTutorMemory, writeTutorMemory } from "@/lib/tutor-memory";
import { useKatex, RichText } from "@/components/MathText";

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

type Msg = { role: "user" | "assistant"; content: string; failed?: boolean; offline?: boolean; needsReview?: boolean; truncated?: boolean; sources?: { title: string; url: string }[]; webNote?: string };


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
  const [copied, setCopied] = useState<number | null>(null);
  // Web search is opt-in per question; the server reports whether it is configured and within its free allowance.
  const [web, setWeb] = useState(false);
  const [webEnabled, setWebEnabled] = useState(false);
  const [webReason, setWebReason] = useState<"ok" | "no-key" | "limit" | "error">("error");
  useEffect(() => {
    chatWebStatus()
      .then((status) => { setWebEnabled(status.enabled); setWebReason(status.reason); })
      .catch(() => { setWebEnabled(false); setWebReason("error"); });
  }, []);
  const webOffHint = {
    "no-key": lang === "hy" ? "Վեբ որոնումը միացված չէ (բանալին չի գտնվել սերվերում)" : lang === "ru" ? "Поиск выключен: ключ не найден на сервере" : "Web search is off: the key was not found on the server",
    limit: lang === "hy" ? "Այս ամսվա կամ այս օրվա որոնման սահմանը լրացել է" : lang === "ru" ? "Лимит поиска на сегодня или на месяц исчерпан" : "Today's or this month's search limit is used up",
    error: lang === "hy" ? "Վեբ որոնման կարգավիճակը չի ստացվել" : lang === "ru" ? "Не удалось получить статус поиска" : "Could not check web search status",
    ok: "",
  }[webReason];
  const endRef = useRef<HTMLDivElement>(null);
  // Opaque HMAC-signed context supplied by the server. No prior assistant
  // messages or browser-claimed roles are sent as trusted conversation history.
  const contextTokenRef = useRef<string | undefined>(undefined);
  const katex = useKatex();

  // The conversation lives only in this page's memory: nothing is stored in the browser or the database.
  const send = async (text: string, base?: Msg[]) => {
    const content = text.trim();
    if (!content || loading) return;
    // Keep error messages visible but never send them back as fake assistant context.
    const next: Msg[] = [...(base ?? messages).filter(m => !m.failed), { role: "user", content: content.slice(0, 2000) }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await chatReply({ data: {
        question:content, contextToken:contextTokenRef.current,
        mode, locale:lang,
        ...(personalize ? { studySummary } : {}),
        ...(remember && focusTopic ? { focusTopic } : {}),
        ...(web && webEnabled ? { web: true } : {}),
      } });
      if (!res.error && "contextToken" in res && typeof res.contextToken === "string")
        contextTokenRef.current = res.contextToken;
      const extra = res as { truncated?: boolean; sources?: { title: string; url: string }[]; webUnavailable?: string };
      // If the search could not run, the answer still comes without it; say so and stop offering search for now.
      const webNote = web && webEnabled && extra.webUnavailable
        ? (lang === "hy" ? "Վեբ որոնումն այս պահին հասանելի չէ․ պատասխանը տրված է առանց դրա։" : lang === "ru" ? "Поиск в интернете сейчас недоступен; ответ дан без него." : "Web search is unavailable right now; this answer was given without it.")
        : undefined;
      if (extra.webUnavailable) setWebEnabled(false);
      setMessages((m) => [...m, { role: "assistant", content: res.error ? tx(res.text) : res.text, failed: !!res.error, offline: !!res.offline, truncated: !res.error && !!extra.truncated, sources: res.error ? undefined : extra.sources, webNote }]);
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

  // Starts a fresh conversation; the signed context token belongs to the old one.
  const newChat = () => {
    if (loading) return;
    setMessages([]);
    setFeedback({});
    setCopied(null);
    contextTokenRef.current = undefined;
  };
  // Re-asks the question that produced a failed reply, without duplicating it.
  const retry = (index: number) => {
    const question = messages[index - 1];
    if (!question || question.role !== "user" || loading) return;
    void send(question.content, messages.slice(0, index - 1));
  };
  const copyAnswer = (index: number, text: string) => {
    void navigator.clipboard?.writeText(text).then(() => setCopied(index)).catch(() => undefined);
  };

  const greeting = lang === "hy" ? "Ինչո՞վ կարող եմ օգնել այսօր?" : lang === "ru" ? "Чем я могу помочь сегодня?" : "What can I help with today?";
  const subtitle = lang === "hy" ? "Հարցրու ցանկացած թեմա՝ բացատրություն, լուծում կամ ստուգում։" : lang === "ru" ? "Спросите о любой теме: объяснение, решение или проверку." : "Ask about any topic: an explanation, a worked solution or a quick check.";

  const composer = (
    <form
      className="w-full rounded-2xl border border-border bg-card/90 p-3 shadow-lg shadow-black/10 backdrop-blur-sm transition-colors focus-within:border-primary/50"
      onSubmit={(e) => {
        e.preventDefault();
        void send(input);
      }}
    >
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void send(input);
          }
        }}
        rows={2}
        maxLength={2000}
        placeholder={tx("Գրեք ձեր հարցը…")}
        aria-label={tx("Հաղորդագրություն")}
        className="max-h-48 w-full resize-none border-0 bg-transparent px-3 py-2 text-[0.95rem] outline-none focus-visible:ring-0"
      />
      <div className="flex items-center justify-between gap-2 px-2 pb-1">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" aria-pressed={web && webEnabled} disabled={!webEnabled || loading}
            onClick={() => setWeb((on) => !on)}
            title={webEnabled ? undefined : webOffHint}
            className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary",
              web && webEnabled ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted")}>
            <Search className="size-3.5" aria-hidden="true" />
            {lang === "hy" ? "Համացանց" : lang === "ru" ? "Интернет" : "Web"}
          </button>
          <span className="hidden text-[11px] text-muted-foreground sm:inline">{tx("Enter՝ ուղարկել · Shift + Enter՝ նոր տող")}</span>
        </div>
        <Button type="submit" disabled={loading || !input.trim()} aria-label={tx("Ուղարկել")} className="ml-auto size-10 rounded-full p-0">
          <Send className="size-4" />
        </Button>
      </div>
    </form>
  );

  const groupTitle = (text: string) => <h2 className="px-1 text-xs font-bold text-muted-foreground">{text}</h2>;
  const toggleRow = "flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/60 p-3 text-sm transition-colors hover:border-primary/40";
  const toggleInput = "mt-0.5 size-5 shrink-0 accent-primary";
  const settings = (
    <details className="group w-full text-left">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl border border-border bg-card/80 px-4 py-3 text-sm font-semibold hover:border-primary/40">
        <span>{tx("Կարգավորումներ")}</span>
        <span className="truncate text-xs font-medium text-muted-foreground">{labels[mode]}</span>
      </summary>
      <div className="mt-3 space-y-6 rounded-2xl border border-border bg-card/80 p-4 sm:p-5">
        <section className="space-y-3" aria-labelledby="tutor-mode-title">
          <div>
            <h2 id="tutor-mode-title" className="text-sm font-bold">{labels.title}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{labels.instruction}</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(["hint", "explain", "quiz", "adaptive"] as const).map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={mode === key}
                onClick={() => selectMode(key)}
                className={cn(
                  "flex min-h-14 items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                  mode === key ? "border-primary bg-primary/10" : "border-border bg-background/60 hover:border-primary/40",
                )}
              >
                <span aria-hidden="true" className={cn("mt-1 size-3 shrink-0 rounded-full border-2", mode === key ? "border-primary bg-primary" : "border-muted-foreground/50")} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{labels[key]}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{labels[key + "Description" as "hintDescription" | "explainDescription" | "quizDescription" | "adaptiveDescription"]}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3 border-t border-border pt-5" aria-label={lang === "hy" ? "Անհատականացում" : lang === "ru" ? "Персонализация" : "Personalization"}>
          {groupTitle(lang === "hy" ? "Անհատականացում" : lang === "ru" ? "Персонализация" : "Personalization")}
          <label className={toggleRow}>
            <input type="checkbox" checked={personalize} onChange={(event) => setPersonalize(event.target.checked)} className={toggleInput} />
            <span className="min-w-0">
              <strong className="block font-semibold">{lang === "hy" ? "Անհատականացնել իմ առաջընթացով" : lang === "ru" ? "Учитывать мой прогресс" : "Personalize using my progress"}</strong>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang === "hy" ? "Միայն քո համաձայնությամբ AI-ին կփոխանցվեն լուծված և սխալ նշված հարցերի ընդհանուր քանակները՝ առանց հարցերի տեքստերի։ Կարող ես ցանկացած պահին անջատել։" : lang === "ru" ? "Только с твоего согласия ИИ получит общее число решённых и ошибочных вопросов, без их текстов. Можно отключить в любой момент." : "Only with your consent, the AI receives totals of solved and incorrect questions, never the question text. You can turn this off any time."}</span>
            </span>
          </label>
        </section>

        <section className="space-y-3 border-t border-border pt-5" aria-label={lang === "hy" ? "Հիշողություն" : lang === "ru" ? "Память" : "Memory"}>
          {groupTitle(lang === "hy" ? "Հիշողություն" : lang === "ru" ? "Память" : "Memory")}
          <label className={toggleRow}>
            <input type="checkbox" checked={remember} onChange={(event) => changeMemory(event.target.checked)} className={toggleInput} />
            <span className="min-w-0">
              <strong className="block font-semibold">{lang === "hy" ? "Հիշել իմ ուսուցման նախընտրությունները" : lang === "ru" ? "Запомнить мои учебные предпочтения" : "Remember my learning preferences"}</strong>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{lang === "hy" ? "Միայն այս դիտարկիչում կպահվեն ուսուցման ձևն ու քո նշած թեման։ Զրույցները չեն պահպանվի։" : lang === "ru" ? "Только в этом браузере сохраняются режим обучения и выбранная тема. Переписка не сохраняется." : "Only this browser keeps your learning mode and chosen topic. Conversations are not saved."}</span>
            </span>
          </label>
          {remember && (
            <label className="block space-y-1.5 px-1 text-xs font-semibold">
              <span>{lang === "hy" ? "Թեմա, որը ցանկանում եմ կրկնել (ըստ ցանկության)" : lang === "ru" ? "Тема для повторения (необязательно)" : "Topic to revisit (optional)"}</span>
              <input
                maxLength={60}
                value={focusTopic}
                onChange={(event) => {
                  const topic = event.target.value;
                  setFocusTopic(topic);
                  writeTutorMemory({ enabled: true, preferredMode: mode, focusTopics: topic ? [topic] : [] });
                }}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal focus-visible:outline-2 focus-visible:outline-primary"
              />
            </label>
          )}
          <div className="flex justify-end px-1">
            <button type="button" onClick={forgetMemory} className="min-h-11 rounded-xl px-3 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
              {lang === "hy" ? "Ջնջել AI ուսուցչի հիշողությունը" : lang === "ru" ? "Удалить память ИИ-учителя" : "Clear tutor memory"}
            </button>
          </div>
        </section>
      </div>
    </details>
  );

  return (
    <div className="mx-auto flex min-h-[calc(100svh-10rem)] w-full max-w-3xl flex-col gap-6 px-4 py-6">
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-8 py-10 text-center">
          <div className="space-y-3">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Bot className="size-7" aria-hidden="true" /></span>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{greeting}</h1>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
          </div>
          <div className="w-full max-w-2xl text-left">{composer}</div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">{labels[mode]}</p>
            <button type="button" onClick={newChat} disabled={loading}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary">
              <RotateCcw className="size-4" aria-hidden="true" />{tx("Նոր զրույց")}
            </button>
          </div>
          <div role="log" aria-live="polite" className="flex flex-col gap-5">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-2", m.role === "user" && "justify-end")}>
              {m.role === "assistant" && (
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Bot className="size-4" /></span>
              )}
              <div className="max-w-[85%] min-w-0 space-y-1">
                <div className={cn("whitespace-pre-line rounded-2xl px-4 py-2.5 text-[0.95rem] leading-relaxed break-words", m.role === "user" ? "bg-secondary text-secondary-foreground" : m.failed ? "border border-destructive/40 bg-destructive/5 text-foreground" : "border bg-card")}>
                  {m.role === "assistant" && m.offline && (
                    <span className="mb-1 block text-xs font-semibold text-muted-foreground" role="status">{tx("Տեղային պատասխան (առանց AI-ի)")}</span>
                  )}
                  <RichText text={m.content} katex={katex} />
                  {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                    <ol className="mt-3 space-y-1 border-t border-border pt-2 text-xs" aria-label={lang === "hy" ? "Աղբյուրներ" : lang === "ru" ? "Источники" : "Sources"}>
                      {m.sources.map((source, n) => (
                        <li key={source.url} className="truncate">
                          <a href={source.url} target="_blank" rel="noopener noreferrer nofollow" className="text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-primary">
                            [{n + 1}] {source.title || source.url}
                          </a>
                        </li>
                      ))}
                    </ol>
                  )}
                  {m.webNote && <p role="status" className="mt-2 text-xs text-muted-foreground">{m.webNote}</p>}
                  {m.role === "assistant" && m.truncated && !m.failed && (
                    <button type="button" onClick={() => void send(lang === "hy" ? "Շարունակիր նախորդ պատասխանդ հենց այնտեղից, որտեղ կտրվեց, առանց կրկնելու։" : lang === "ru" ? "Продолжи предыдущий ответ ровно с того места, где он оборвался, ничего не повторяя." : "Continue your previous answer exactly where it stopped, without repeating anything.")} disabled={loading}
                      className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-muted disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary">
                      {tx("Շարունակել")}
                    </button>
                  )}
                  {m.role === "assistant" && m.failed && (
                    <button type="button" onClick={() => retry(i)} disabled={loading}
                      className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-muted disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary">
                      <RotateCcw className="size-3.5" aria-hidden="true" />{tx("Փորձել կրկին")}
                    </button>
                  )}
                </div>
                {m.role === "assistant" && !m.failed && !m.offline && (
                  <div className="flex flex-wrap items-center gap-1 px-1" aria-label={lang === "hy" ? "Պատասխանի գործողություններ" : lang === "ru" ? "Действия с ответом" : "Answer actions"}>
                    <button type="button" aria-pressed={feedback[i] === "bad"} onClick={() => setFeedback((previous) => ({ ...previous, [i]: "bad" }))} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                      <ThumbsDown className="size-3.5" />
                      {lang === "hy" ? "Սխալ պատասխան" : lang === "ru" ? "Неверный ответ" : "Incorrect answer"}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void send(lang === "hy" ? "Վերաբացատրիր նախորդ պատասխանդ պարզ, բնական հայերենով, առանց կրկնությունների։ Բանաձևերը գրիր միայն ճիշտ LaTeX-ով։" : lang === "ru" ? "Объясни предыдущий ответ проще и короче, без повторов." : "Explain your previous answer more simply and briefly without repetition.")}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <RotateCcw className="size-3.5" />
                      {lang === "hy" ? "Ավելի պարզ" : lang === "ru" ? "Проще" : "Simplify"}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void send(lang === "hy" ? "Բացատրիր նախորդ պատասխանդ մեկ նոր, ճիշտ և պարզ օրինակով։" : lang === "ru" ? "Приведи другой простой пример." : "Explain using one different clear example.")}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <BookOpen className="size-3.5" />
                      {lang === "hy" ? "Այլ օրինակ" : lang === "ru" ? "Другой пример" : "Another example"}
                    </button>
                    <button type="button" onClick={() => copyAnswer(i, m.content)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
                      {copied === i ? tx("Պատճենված է") : tx("Պատճենել")}
                    </button>
                    {feedback[i] === "bad" && <span role="status" className="text-xs text-muted-foreground">{lang === "hy" ? "Նշված է որպես սխալ (միայն այս զրույցում)" : lang === "ru" ? "Отмечено в этом чате" : "Marked in this chat"}</span>}
                  </div>
                )}
              </div>
              {m.role === "user" && <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><User className="size-4" /></span>}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> {tx("Պատասխանը պատրաստվում է…")}
            </div>
          )}
          </div>
          <div ref={endRef} />
        </div>
      )}

      {messages.length > 0 && <div className="sticky bottom-3">{composer}</div>}
      {settings}
      <p className="text-center text-[11px] text-muted-foreground">{tx("AI-ի պատասխանները կարող են սխալ լինել․ ստուգիր կարևոր տեղեկությունը։")}</p>
    </div>
  );
}
