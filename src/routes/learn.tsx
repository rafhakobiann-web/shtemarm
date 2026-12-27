import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Brain, Layers3, RotateCcw } from "lucide-react";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/learn")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Ուսումնական կենտրոն · Shtemarm" }] }),
  component: LearningHub,
});

const COPY = {
  hy: {
    eyebrow: "Քո ուսումնական տարածքը",
    title: "Ի՞նչ ես ուզում սովորել այսօր",
    intro: "Ընտրիր հաջորդ քայլդ։ Բնօրինակ շտեմարանային առաջադրանքները հստակ առանձնացված են ուսումնական բացատրություններից։",
    learn: "Սովորել շտեմարանով", learnSub: "Բացիր առարկան, գիրքն ու անհրաժեշտ բաժինը",
    practice: "Լուծել առաջադրանքներ", practiceSub: "Վարժվիր բնօրինակ հարցերով և ստուգիր պատասխաններդ",
    review: "Կրկնել սխալները", reviewSub: "Վերադարձիր այն հարցերին, որոնք դեռ վստահ չես լուծում",
    tutor: "Օգտվել AI ուսուցչից", tutorSub: "Ստացիր հուշում, քայլ առ քայլ բացատրություն կամ ինքնաստուգում",
    note: "AI-ի բացատրությունները կարող են սխալվել։ Բնօրինակ առաջադրանքի ճիշտ պատասխանը ստուգիր շտեմարանի պաշտոնական պատասխանի բանալիով։",
    resources: "Լրացուցիչ գործիքներ", library: "Իմ գրադարանը", search: "Որոնել գրքեր և առաջադրանքներ",
    insights: "Ուսման վերլուծություն", history: "Լուծումների պատմություն", preferences: "Ուսման կարգավորումներ", open: "Բացել",
  },
  en: {
    eyebrow: "Your learning space",
    title: "What would you like to study today?",
    intro: "Choose your next step. Original question-bank tasks stay clearly separate from learning explanations.",
    learn: "Study from a book", learnSub: "Choose a subject, book and the section you need",
    practice: "Practice questions", practiceSub: "Work through original tasks and check your answers",
    review: "Review mistakes", reviewSub: "Return to questions you are not confident about yet",
    tutor: "Ask the AI tutor", tutorSub: "Get a hint, a step-by-step explanation or a quick self-check",
    note: "AI explanations can be mistaken. Verify original task answers against the official question-bank answer key.",
    resources: "More study tools", library: "My Study Library", search: "Search books and questions",
    insights: "Learning insights", history: "Practice history", preferences: "Study preferences", open: "Open",
  },
  ru: {
    eyebrow: "Твоё учебное пространство",
    title: "Что будем изучать сегодня?",
    intro: "Выбери следующий шаг. Оригинальные задания сборников чётко отделены от учебных объяснений.",
    learn: "Учиться по сборнику", learnSub: "Выбери предмет, книгу и нужный раздел",
    practice: "Решать задания", practiceSub: "Выполняй оригинальные задания и проверяй ответы",
    review: "Повторить ошибки", reviewSub: "Вернись к вопросам, в которых пока не уверен",
    tutor: "Спросить ИИ-учителя", tutorSub: "Получи подсказку, пошаговое объяснение или мини-проверку",
    note: "ИИ может ошибаться. Сверяй ответы на оригинальные задания с официальными ключами сборника.",
    resources: "Другие инструменты", library: "Моя библиотека", search: "Поиск сборников и заданий",
    insights: "Аналитика обучения", history: "История заданий", preferences: "Настройки обучения", open: "Открыть",
  },
} as const;

function LearningHub() {
  const lang = useLang();
  const t = COPY[lang];
  const cards = [
    { label: t.learn, description: t.learnSub, to: "/dashboard" as const, icon: BookOpen },
    { label: t.practice, description: t.practiceSub, to: "/dashboard" as const, icon: Layers3 },
    { label: t.review, description: t.reviewSub, to: "/mistakes" as const, icon: RotateCcw },
    { label: t.tutor, description: t.tutorSub, to: "/chat" as const, icon: Brain },
  ];
  const resources = [
    { label: t.library, to: "/study-library" as const },
    { label: t.search, to: "/search" as const },
    { label: t.insights, to: "/learning-insights" as const },
    { label: t.history, to: "/practice-history" as const },
    { label: t.preferences, to: "/study-preferences" as const },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="max-w-3xl space-y-3 border-b border-border pb-7">
        <p className="text-sm font-semibold text-primary">{t.eyebrow}</p>
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">{t.intro}</p>
      </header>

      <section aria-label={t.eyebrow} className="grid gap-3 sm:grid-cols-2">
        {cards.map(({ label, description, to, icon: Icon }) => (
          <Link
            key={label}
            to={to}
            className="group flex min-h-44 items-start gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-6"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-lg font-semibold tracking-tight">{label}</span>
              <span className="text-sm leading-6 text-muted-foreground">{description}</span>
              <span className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                {t.open}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden="true" />
              </span>
            </span>
          </Link>
        ))}
      </section>

      <section aria-labelledby="learning-resources-heading" className="space-y-3">
        <h2 id="learning-resources-heading" className="text-lg font-semibold tracking-tight">{t.resources}</h2>
        <nav aria-label={t.resources} className="flex flex-wrap gap-2">
          {resources.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {label}
              <ArrowRight className="ml-2 size-3.5" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </section>

      <aside className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm leading-6 text-muted-foreground">
        {t.note}
      </aside>
    </main>
  );
}
