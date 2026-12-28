import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Atom, Calculator, Dna, FlaskConical } from "@/components/icons";
import { useLang } from "@/lib/lang";
import { SCIENCE_SUBJECT_LABELS, scienceFormulaCountBySubject } from "@/lib/scienceFormulaHandbook";

export const Route = createFileRoute("/formulas")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Բանաձևեր ըստ առարկայի · Shtemarm" },
    { name: "description", content: "Ընտրիր առարկան և բացիր դրա առանձին բանաձևերի ու կանոնների էջը։" },
  ] }),
  component: FormulaSubjectsPage,
});

const COPY = {
  hy: {
    back:"Գլխավոր էջ", title:"Բանաձևեր ըստ առարկայի",
    intro:"Յուրաքանչյուր առարկայի բանաձևերն ու օրինակները ներկայացված են առանձին էջում։ Ընտրիր առարկան՝ թեմաները տեսնելու համար։",
    math:"Մաթեմատիկա", mathInfo:"73 թեմա · բանաձևեր, լուծված օրինակներ և տարածված սխալներ",
    open:"Բացել թեմաները", physics:"Ֆիզիկա", chemistry:"Քիմիա", biology:"Կենսաբանություն",
    scienceInfo:"Բանաձևեր, նշանակումներ, միավորներ և կիրառման օրինակներ։",
  },
  en: {
    back:"Home", title:"Formulas by subject",
    intro:"Each subject has its own page for formulas and worked examples. Choose a subject to browse its topics.",
    math:"Mathematics", mathInfo:"73 topics · formulas, worked examples and common mistakes",
    open:"Browse topics", physics:"Physics", chemistry:"Chemistry", biology:"Biology",
    scienceInfo:"Formulas, symbols, units and worked examples.",
  },
  ru: {
    back:"Главная", title:"Формулы по предметам",
    intro:"Для каждого предмета предусмотрена отдельная страница с формулами и примерами. Выберите предмет, чтобы открыть темы.",
    math:"Математика", mathInfo:"73 темы · формулы, примеры и типичные ошибки",
    open:"Открыть темы", physics:"Физика", chemistry:"Химия", biology:"Биология",
    scienceInfo:"Формулы, обозначения, единицы и примеры применения.",
  },
} as const;

function FormulaSubjectsPage() {
  const lang=useLang();
  const t=COPY[lang];
  const counts=scienceFormulaCountBySubject();
  const subjects=[
    {id:"physics" as const,title:t.physics,count:counts.physics,Icon:Atom},
    {id:"chemistry" as const,title:t.chemistry,count:counts.chemistry,Icon:FlaskConical},
    {id:"biology" as const,title:t.biology,count:counts.biology,Icon:Dna},
  ];
  return <main className="mx-auto max-w-4xl space-y-6 px-4 pb-28 pt-4 sm:px-6">
    <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4"/>{t.back}
    </Link>
    <header className="space-y-3 rounded-3xl border bg-card p-5 sm:p-7">
      <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Calculator className="size-6"/></div>
      <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
      <p className="max-w-2xl text-sm leading-7 text-muted-foreground">{t.intro}</p>
    </header>
    <section className="grid gap-3 sm:grid-cols-2" aria-label={t.title}>
      <Link to="/math-handbook" search={{book:"matem-1",chapter:1,section:1,topic:undefined}}
        className="group flex min-h-36 items-center gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-primary">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Calculator className="size-6"/></span>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block text-lg font-bold">{t.math}</span>
          <span className="block text-sm text-muted-foreground">{t.mathInfo}</span>
          <span className="inline-flex items-center gap-1 pt-2 text-sm font-semibold text-primary">{t.open}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1"/></span>
        </span>
      </Link>
      {subjects.map(({id,title,count,Icon})=><Link key={id} to="/science-formulas" search={{subject:id}}
        className="group flex min-h-36 items-center gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-primary">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-6"/></span>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block text-lg font-bold">{title}</span>
          <span className="block text-sm text-muted-foreground">{t.scienceInfo}</span>
          <span className="block text-xs text-muted-foreground">{count} {lang==="hy"?"բանաձև":lang==="ru"?"формул":"formulas"}</span>
          <span className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary">{t.open}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1"/></span>
        </span>
      </Link>)}
    </section>
  </main>;
}
