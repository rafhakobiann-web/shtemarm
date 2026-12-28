import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, X, Send, Loader2 } from "@/components/icons";
import { chatReply } from "@/lib/chat.functions";
import { useLang } from "@/lib/lang";
import { RichText, useKatex } from "@/components/MathText";
import {
  buildQuestionTutorPrompt,
  normalizeQuestionTutorContext,
  QUESTION_TUTOR_EVENT,
  QUESTION_TUTOR_STARTER,
  type QuestionTutorContext,
} from "@/lib/question-ai-tutor";

type Message = { role: "user" | "assistant"; text: string };
const copy = {
  hy: { open:"Հարցնել AI ուսուցչին", title:"AI օգնական", intro:"Հարցի կոճակը սեղմելիս դրա տեքստն ու համատեքստը փոխանցվում են միայն այս զրույցին։", placeholder:"Գրիր քո հարցը…", send:"Ուղարկել", close:"Փակել AI օգնականը", error:"Պատասխան ստանալ չհաջողվեց։ Փորձիր կրկին։", note:"AI-ի պատասխանները կարող են սխալ լինել։ Ստուգիր շտեմարանի բանալին։" },
  en: { open:"Ask AI tutor", title:"AI assistant", intro:"Pressing a question’s help button shares its text and context only with this conversation.", placeholder:"Type your question…", send:"Send", close:"Close AI assistant", error:"Could not get an answer. Please retry.", note:"AI responses may be inaccurate. Check the official answer key." },
  ru: { open:"Спросить ИИ", title:"ИИ-помощник", intro:"Нажимая кнопку помощи под вопросом, ты передаёшь его текст и контекст только в этот диалог.", placeholder:"Напиши вопрос…", send:"Отправить", close:"Закрыть ИИ-помощника", error:"Не удалось получить ответ. Попробуй ещё раз.", note:"ИИ может ошибаться. Сверяйся с ключами сборника." },
} as const;

export type TutorStudyContext = { subject: string; bookPart: string; sectionNumber: number; chapter?: string };

export function StudyTutorDrawer({ studyContext, showLauncher = true }: { studyContext?: TutorStudyContext; showLauncher?: boolean } = {}) {
  const lang = useLang();
  const t = copy[lang];
  const katex = useKatex();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionTutorContext | null>(null);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const contextToken = useRef<string | undefined>(undefined);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  async function send(questionText: string, questionContext?: QuestionTutorContext) {
    const question = questionContext ? buildQuestionTutorPrompt(questionContext) : questionText.trim().slice(0, 2000);
    if (!question || loadingRef.current) return;
    const visibleText = questionContext ? QUESTION_TUTOR_STARTER : question;
    loadingRef.current = true;
    setMessages(previous => [...previous, { role: "user", text: visibleText }]);
    setInput("");
    setLoading(true);
    try {
      const result = await chatReply({ data: {
        question,
        contextToken: contextToken.current,
        mode: questionContext ? "hint" : "adaptive",
        locale: lang,
      } });
      if ("contextToken" in result && typeof result.contextToken === "string") contextToken.current = result.contextToken;
      setMessages(previous => [...previous, { role: "assistant", text: result.error ? t.error : result.text }]);
    } catch {
      setMessages(previous => [...previous, { role: "assistant", text: t.error }]);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    const onSelect = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (!detail || typeof detail !== "object") return;
      const context = normalizeQuestionTutorContext(detail);
      returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setSelectedQuestion(context);
      setOpen(true);
      if (loadingRef.current) setInput(QUESTION_TUTOR_STARTER);
      else void send(QUESTION_TUTOR_STARTER, context);
    };
    window.addEventListener(QUESTION_TUTOR_EVENT, onSelect);
    return () => window.removeEventListener(QUESTION_TUTOR_EVENT, onSelect);
  }, [lang, studyContext]);

  const dismiss = () => {
    setOpen(false);
    window.requestAnimationFrame(() => (returnFocusRef.current ?? triggerRef.current)?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    if (!open) return;
    // Modal is portaled to <body> to avoid transformed page containers.
    const previousOverflow = document.body.style.overflow;
    document.body.dataset.studyTutorOpen = "true";
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ) ?? []).filter(element => element.getClientRects().length > 0);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      delete document.body.dataset.studyTutorOpen;
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const locationLabel = selectedQuestion
    ? [selectedQuestion.subject, selectedQuestion.book, selectedQuestion.chapter ?? selectedQuestion.section, selectedQuestion.questionNumber && `№ ${selectedQuestion.questionNumber}`].filter(Boolean).join(" · ")
    : studyContext
      ? `${studyContext.subject} · ${studyContext.bookPart} · ${studyContext.chapter ? studyContext.chapter + " · " : ""}${lang === "hy" ? "Բաժին" : lang === "ru" ? "Раздел" : "Section"} ${studyContext.sectionNumber}`
      : "";

  return <>
    {showLauncher && <button ref={triggerRef} type="button" onClick={() => { returnFocusRef.current = triggerRef.current; setOpen(true); }} aria-label={t.open} aria-expanded={open} aria-controls="study-ai-panel" className="fixed bottom-[calc(6.75rem+env(safe-area-inset-bottom))] right-4 z-30 inline-flex size-12 items-center justify-center gap-2 rounded-full border border-primary/30 bg-primary px-3 text-sm font-bold text-primary-foreground shadow-lg hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:bottom-6 sm:right-6 sm:h-auto sm:w-auto sm:px-4 sm:py-3">
      <Bot className="size-5 shrink-0" aria-hidden="true" /><span className="hidden sm:inline">{t.open}</span>
    </button>}
    {open && createPortal(<div className="fixed inset-0 z-[100] isolate" data-study-tutor-modal>
      <button type="button" aria-label={t.close} className="absolute inset-0 bg-black/65" onClick={dismiss} />
      <section ref={panelRef} id="study-ai-panel" role="dialog" aria-modal="true" aria-label={t.title} className="sht-tutor-workspace absolute inset-2 flex min-h-0 flex-col overflow-hidden rounded-2xl border-2 border-primary/35 bg-background shadow-2xl sm:inset-5 sm:rounded-3xl">
        <header className="flex items-center justify-between border-b px-4 py-3"><h2 className="flex items-center gap-2 text-base font-black"><Bot className="size-5 text-primary" />{t.title}</h2><button ref={closeRef} type="button" onClick={dismiss} aria-label={t.close} className="grid size-11 place-items-center rounded-xl hover:bg-muted"><X className="size-5" /></button></header>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {locationLabel && <p className="rounded-lg border bg-card px-3 py-2 text-xs leading-5 text-foreground">{locationLabel}</p>}
          <p className="text-sm leading-6 text-muted-foreground">{t.intro}</p>
          {messages.map((message,index) => <div key={index} className={message.role==="user"?"ml-8 rounded-2xl bg-primary/10 p-3 text-sm":"mr-5 rounded-2xl border bg-card p-3 text-sm"}><RichText text={message.text} katex={katex} /></div>)}
          {loading && <p role="status"><Loader2 className="size-5 animate-spin text-primary" /></p>}
        </div>
        <div className="sht-tutor-composer shrink-0 border-t bg-card p-3 sm:p-4">
          {selectedQuestion && <div className="mb-3 max-h-48 space-y-2 overflow-y-auto rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
            <strong className="block">{lang==="hy"?"Ընտրված հարցի համատեքստ":lang==="ru"?"Контекст выбранного вопроса":"Selected question context"}</strong>
            {selectedQuestion.question && <p className="whitespace-pre-wrap break-words">{selectedQuestion.question}</p>}
            {!!selectedQuestion.options?.length && <p className="whitespace-pre-wrap break-words">{selectedQuestion.options.join("\n")}</p>}
            {selectedQuestion.passage && <p className="whitespace-pre-wrap break-words text-muted-foreground">{selectedQuestion.passage}</p>}
            <button type="button" className="underline underline-offset-2" onClick={()=>setSelectedQuestion(null)}>{lang==="hy"?"Թաքցնել նախադիտումը":lang==="ru"?"Скрыть предпросмотр":"Hide preview"}</button>
          </div>}
          <p className="mb-2 text-xs text-muted-foreground">{t.note}</p>
          <form onSubmit={event => { event.preventDefault(); void send(input); }} className="flex items-end gap-2">
            <textarea value={input} onChange={event=>setInput(event.target.value)} rows={2} maxLength={2000} aria-label={t.placeholder} placeholder={t.placeholder} className="min-h-12 min-w-0 flex-1 resize-none rounded-xl border bg-background px-3 py-2 text-sm" />
            <button type="submit" disabled={loading || !input.trim()} aria-label={t.send} className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50"><Send className="size-5" /></button>
          </form>
        </div>
      </section>
    </div>, document.body)}
  </>;
}
