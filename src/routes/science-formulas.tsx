import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowLeft, Search } from "@/components/icons";
import { useLang } from "@/lib/lang";
import { formulaLines } from "@/lib/formulaDisplay";
import { MathContent } from "@/components/MathText";
import { SCIENCE_FORMULAS, SCIENCE_SUBJECT_LABELS, scienceFormulasFor } from "@/lib/scienceFormulaHandbook";

const schema=z.object({subject:z.enum(["physics","chemistry","biology"]).catch("physics")});
export const Route=createFileRoute("/science-formulas")({
  staticData:{sitemap:true},
  validateSearch:schema,
  head:()=>({meta:[
    {title:"Բանաձևերի ձեռնարկ · Shtemarm"},
    {name:"description",content:"Ֆիզիկայի, քիմիայի և կենսաբանության բանաձևեր՝ բացատրություններով, միավորներով և օրինակներով։"},
  ]}),
  component:ScienceFormulaPage,
});

const COPY={
  hy:{back:"Բոլոր առարկաները",search:"Փնտրել թեմա կամ բանաձև…",meaning:"Բացատրություն",variables:"Նշանակումներ և միավորներ",example:"Օրինակ",applications:"Կիրառության թեմաները",empty:"Համապատասխան բանաձև չի գտնվել։",count:"բանաձև"},
  en:{back:"All subjects",search:"Search a topic or formula…",meaning:"Meaning",variables:"Symbols and units",example:"Worked example",applications:"Related topics",empty:"No matching formulas found.",count:"formulas"},
  ru:{back:"Все предметы",search:"Поиск темы или формулы…",meaning:"Объяснение",variables:"Обозначения и единицы",example:"Пример",applications:"Связанные темы",empty:"Формулы не найдены.",count:"формул"},
} as const;

function ScienceFormulaPage(){
  const lang=useLang(),t=COPY[lang],{subject}=Route.useSearch();
  const [query,setQuery]=useState("");
  const items=useMemo(()=>scienceFormulasFor(subject,query),[subject,query]);
  const total=SCIENCE_FORMULAS.filter(item=>item.subject===subject).length;
  return <main className="mx-auto max-w-4xl space-y-5 px-4 pb-28 pt-4 sm:px-6">
    <Link to="/formulas" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4"/>{t.back}
    </Link>
    <header className="space-y-2 rounded-3xl border bg-card p-5 sm:p-7">
      <p className="text-xs font-semibold text-primary">{items.length} / {total} {t.count}</p>
      <h1 className="text-2xl font-black sm:text-3xl">{SCIENCE_SUBJECT_LABELS[subject][lang]}</h1>
      <p className="text-sm leading-6 text-muted-foreground">{lang==="hy"?"Այս էջում հավաքված են միայն այս առարկայի բանաձևերը։":lang==="ru"?"На этой странице собраны формулы только по этому предмету.":"This page contains formulas for this subject only."}</p>
    </header>
    <label className="relative block">
      <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground"/>
      <input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={t.search} aria-label={t.search}
        className="min-h-11 w-full rounded-xl border bg-card py-2 pl-10 pr-3 text-sm focus-visible:outline-2 focus-visible:outline-primary"/>
    </label>
    <section className="space-y-3" aria-label={SCIENCE_SUBJECT_LABELS[subject][lang]}>
      {items.map(item=><article key={item.id} className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
        <h2 className="text-lg font-bold leading-snug">{item.topic[lang]}</h2>
        <div className="space-y-2 overflow-x-auto rounded-xl bg-muted/50 p-3 text-lg font-semibold">{formulaLines(item.formula,lang).map((line,i)=><div key={i}><MathContent text={line}/></div>)}</div>
        <div className="space-y-1"><h3 className="text-sm font-semibold text-muted-foreground">{t.meaning}</h3><p className="text-sm leading-relaxed"><MathContent text={item.meaning[lang]}/></p></div>
        <div className="space-y-1 rounded-xl border p-3"><h3 className="text-sm font-semibold text-muted-foreground">{t.variables}</h3><p className="text-sm leading-relaxed"><MathContent text={item.variables[lang]}/></p></div>
        <div className="space-y-1"><h3 className="text-sm font-semibold text-muted-foreground">{t.example}</h3><p className="text-sm leading-relaxed"><MathContent text={item.example[lang]}/></p></div>
        <div className="space-y-2"><h3 className="text-sm font-semibold text-muted-foreground">{t.applications}</h3>
          <div className="flex flex-wrap gap-2">{item.applications.map((application,index)=><span key={index} className="rounded-lg border px-2.5 py-1 text-xs font-medium">{application[lang]}</span>)}</div>
        </div>
        <p className="text-xs text-muted-foreground">{item.sourceNote[lang]}</p>
      </article>)}
      {!items.length&&<p role="status" className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">{t.empty}</p>}
    </section>
  </main>;
}
