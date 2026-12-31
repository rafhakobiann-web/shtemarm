import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Search } from "@/components/icons";
import { useLang } from "@/lib/lang";
import { formulaLines } from "@/lib/formulaDisplay";
import { MathContent } from "@/components/MathText";
import { MATH_HANDBOOK_TOPICS } from "@/lib/mathHandbook";
import type { MathLocale } from "@/lib/mathHandbookTypes";
import { SCIENCE_FORMULAS, SCIENCE_SUBJECT_LABELS, scienceFormulasFor } from "@/lib/scienceFormulaHandbook";

const SUBJECTS = ["math", "physics", "chemistry", "biology"] as const;
type Subject = (typeof SUBJECTS)[number];

const schema = z.object({
  subject: z.enum(SUBJECTS).catch("math"),
});

export const Route = createFileRoute("/formulas")({
  staticData: { sitemap: true },
  validateSearch: schema,
  head: () => ({ meta: [
    { title: "Բանաձևեր · Shtemarm" },
    { name: "description", content: "Մաթեմատիկայի, ֆիզիկայի, քիմիայի և կենսաբանության բանաձևերը մեկ էջում։" },
    { property: "og:title", content: "Բանաձևեր · Shtemarm" },
    { property: "og:description", content: "Մաթեմատիկայի, ֆիզիկայի, քիմիայի և կենսաբանության բանաձևերը մեկ էջում։" },
  ] }),
  component: FormulasPage,
});

const COPY = {
  hy: {
    back: "Գլխավոր էջ",
    title: "Բանաձևեր",
    intro: "Բոլոր առարկաների բանաձևերը մեկ էջում։ Ընտրիր առարկան վերևում։",
    math: "Մաթեմատիկա",
    search: "Փնտրել թեմա կամ բանաձև…",
    empty: "Արդյունք չկա։",
    count: "բանաձև",
    meaning: "Բացատրություն",
    variables: "Նշանակումներ և միավորներ",
    example: "Լուծված օրինակ",
    applications: "Առնչվող թեմաներ",
    handbook: "Բացել մաթեմատիկայի ձեռնարկը",
  },
  en: {
    back: "Home",
    title: "Formulas",
    intro: "Formulas for every subject on one page. Pick a subject above.",
    math: "Mathematics",
    search: "Search a topic or formula…",
    empty: "No results.",
    count: "formulas",
    meaning: "Meaning",
    variables: "Symbols and units",
    example: "Worked example",
    applications: "Related topics",
    handbook: "Open the maths handbook",
  },
  ru: {
    back: "Главная",
    title: "Формулы",
    intro: "Формулы всех предметов на одной странице. Выберите предмет выше.",
    math: "Математика",
    search: "Поиск темы или формулы…",
    empty: "Ничего не найдено.",
    count: "формул",
    meaning: "Объяснение",
    variables: "Обозначения и единицы",
    example: "Разобранный пример",
    applications: "Связанные темы",
    handbook: "Открыть справочник по математике",
  },
} as const;

function subjectLabel(subject: Subject, lang: MathLocale): string {
  if (subject === "math") return COPY[lang].math;
  return SCIENCE_SUBJECT_LABELS[subject][lang];
}

function FormulasPage() {
  const lang = useLang();
  const t = COPY[lang];
  const { subject } = Route.useSearch();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const mathTopics = useMemo(
    () => MATH_HANDBOOK_TOPICS.filter(topic => !needle || `${topic.title[lang]} ${topic.summary[lang]} ${topic.formula}`.toLowerCase().includes(needle)),
    [lang, needle],
  );
  const scienceItems = useMemo(
    () => (subject === "math" ? [] : scienceFormulasFor(subject, query)),
    [subject, query],
  );
  const total = subject === "math"
    ? MATH_HANDBOOK_TOPICS.length
    : SCIENCE_FORMULAS.filter(item => item.subject === subject).length;
  const shown = subject === "math" ? mathTopics.length : scienceItems.length;

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 pb-28 pt-4 sm:px-6">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />{t.back}
      </Link>

      <header className="space-y-2 rounded-3xl border bg-card p-5 sm:p-7">
        <p className="text-xs font-semibold text-primary">{shown} / {total} {t.count}</p>
        <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
        <p className="text-sm leading-6 text-muted-foreground">{t.intro}</p>
      </header>

      <nav aria-label={t.title} className="flex flex-wrap gap-2">
        {SUBJECTS.map(id => (
          <Link
            key={id}
            to="/formulas"
            search={{ subject: id }}
            aria-current={subject === id ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-xl border px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary ${subject === id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}
          >
            {subjectLabel(id, lang)}
          </Link>
        ))}
      </nav>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder={t.search}
          aria-label={t.search}
          className="min-h-11 w-full rounded-xl border bg-card py-2 pl-10 pr-3 text-sm focus-visible:outline-2 focus-visible:outline-primary"
        />
      </label>

      <section className="space-y-3" aria-label={subjectLabel(subject, lang)}>
        {subject === "math" && mathTopics.map(topic => (
          <article key={topic.id} className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
            <h2 className="text-lg font-bold leading-snug">{topic.title[lang]}</h2>
            <div className="space-y-2 overflow-x-auto rounded-xl bg-muted/50 p-3 text-lg font-semibold">
              {formulaLines(topic.formula, lang).map((line, i) => <div key={i}><MathContent text={line} /></div>)}
            </div>
            <p className="text-sm leading-relaxed"><MathContent text={topic.summary[lang]} /></p>
          </article>
        ))}

        {subject !== "math" && scienceItems.map(item => (
          <article key={item.id} className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
            <h2 className="text-lg font-bold leading-snug">{item.topic[lang]}</h2>
            <div className="space-y-2 overflow-x-auto rounded-xl bg-muted/50 p-3 text-lg font-semibold">
              {formulaLines(item.formula, lang).map((line, i) => <div key={i}><MathContent text={line} /></div>)}
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-muted-foreground">{t.meaning}</h3>
              <p className="text-sm leading-relaxed"><MathContent text={item.meaning[lang]} /></p>
            </div>
            <div className="space-y-1 rounded-xl border p-3">
              <h3 className="text-sm font-semibold text-muted-foreground">{t.variables}</h3>
              <p className="text-sm leading-relaxed"><MathContent text={item.variables[lang]} /></p>
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-muted-foreground">{t.example}</h3>
              <p className="text-sm leading-relaxed"><MathContent text={item.example[lang]} /></p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground">{t.applications}</h3>
              <div className="flex flex-wrap gap-2">
                {item.applications.map((application, index) => (
                  <span key={index} className="rounded-lg border px-2.5 py-1 text-xs font-medium">{application[lang]}</span>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{item.sourceNote[lang]}</p>
          </article>
        ))}

        {subject === "math" && (
          <Link
            to="/math-handbook"
            search={{ book: "matem-1", chapter: 1, section: 1, topic: undefined }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-semibold text-primary hover:bg-muted"
          >
            {t.handbook}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}

        {shown === 0 && <p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">{t.empty}</p>}
      </section>
    </main>
  );
}
