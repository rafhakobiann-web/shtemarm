import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Atom, Clapperboard } from "@/components/icons";
import { ExamHero, ExamBuilderTitle } from "@/components/ExamDesign";
import { GtcGuidePanel } from "@/components/GtcGuidePanel";
import { HistorySession } from "@/components/HistorySession";
import { loadBook, type Unit } from "@/lib/books";
import { historyBookEntries, selectHistoryUnits } from "@/lib/history";
import { GTC_BLUEPRINTS } from "@/lib/gtc-blueprints";
import { update } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { useTx } from "@/lib/lang";
import { PhysicsWorkspace } from "@/components/PhysicsWorkspace";
import { QuestionSkeleton } from "@/components/LoadingSkeleton";

const SUBJECTS = { physics: 51, chemistry: 52, geography: 53, russian: 55 } as const;
type SubjectId = keyof typeof SUBJECTS;
const field = "h-12 w-full rounded-xl border bg-background px-3 text-sm";
export const Route = createFileRoute("/subject/$subject")({
  staticData: { sitemap: true },
  beforeLoad: ({ params }) => {
    if (!(params.subject in SUBJECTS)) throw notFound();
  },
  validateSearch: z.object({ section: z.coerce.number().int().positive().optional().catch(undefined) }),
  head: ({ params }) => ({ meta: [
    { title: (GTC_BLUEPRINTS[params.subject as SubjectId]?.name ?? "Առարկա") + " · Shtemarm" },
    { name: "description", content: "ԳԹԿ 2027 ուղեցույց և հեղինակային ուսումնական առաջադրանքներ" },
    { property: "og:title", content: (GTC_BLUEPRINTS[params.subject as SubjectId]?.name ?? "Առարկա") + " · Shtemarm" },
    { property: "og:description", content: "ԳԹԿ 2027 ուղեցույց և հեղինակային ուսումնական առաջադրանքներ" },
  ] }),
  component: SubjectPage,
});
function SubjectPage() {
  const { subject } = Route.useParams();
  const tx = useTx();
  const formulasLabel = tx("Բացել բանաձևերի ձեռնարկը");
  return <div className="mx-auto max-w-6xl space-y-4 px-4 pt-4">
    {(subject === "physics" || subject === "chemistry" || subject === "biology") && <a href={`/formulas?subject=${subject}`}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/25 bg-card px-4 py-2 text-sm font-bold text-primary hover:bg-muted">
      <Atom className="size-4"/>{formulasLabel}
    </a>}
    {subject === "physics" ? <PhysicsWorkspace/> : <StarterSubjectPage/>}
  </div>;
}
function StarterSubjectPage() {
  const tx = useTx();
  const { subject } = Route.useParams();
  const { section } = Route.useSearch();
  const s = subject as SubjectId;
  const bookId = SUBJECTS[s];
  const guide = GTC_BLUEPRINTS[s];
  const book = useQuery({ queryKey: ["starter", bookId], queryFn: () => loadBook(bookId), staleTime: Infinity, enabled: s !== "russian" });
  const entries = useMemo(() => book.data ? historyBookEntries(book.data, bookId) : [], [book.data, bookId]);
  const initialSections = section ? entries.filter(e => e.unit.id.startsWith("book-" + bookId + ":" + section + ":")).map(e => e.section) : [];
  const [selected, setSelected] = useState<string[] | null>(null);
  const [count, setCount] = useState(10);
  const [minutes, setMinutes] = useState(0);
  const [practice, setPractice] = useState(false);
  const [strict, setStrict] = useState(false);
  const [random, setRandom] = useState(true);
  const [active, setActive] = useState<Unit[] | null>(null);
  const [error, setError] = useState("");
  const sections = selected ?? initialSections;
  const names = [...new Set(entries.map(e => e.section))];
  const pool = entries.filter(e => !sections.length || sections.includes(e.section));
  const valid = Number.isInteger(count) && count > 0 && count <= pool.length
    && Number.isInteger(minutes) && minutes >= 0 && minutes <= 300;
  if (active) return <HistorySession subjectId={s} units={active} title={guide.name} practice={practice} strict={strict} minutes={minutes}
    onExit={() => setActive(null)} recordResult={(score, total) =>
      update(p => ({ ...p, exams: [...p.exams,
        { book: bookId, score, total, date: new Date().toISOString() }].slice(-50) }))}/>;
  const geoBooks = s === "geography" ? ([71, 72, 73] as const) : null;
  const ruBooks = s === "russian" ? ([55, 56, 57] as const) : null;
  const bookList = geoBooks || ruBooks;
  const bookName = geoBooks ? "Աշխարհագրություն" : ruBooks ? "Ռուսաց լեզու" : "";
  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {bookList && (
        <div className="space-y-4">
          <ul role="list" aria-label={tx("{name} գրքեր", { name: bookName })} className="divide-y overflow-hidden rounded-2xl border bg-card">
            {bookList.map(id => (
              <li key={id}>
                <Link to="/book/$bookId" params={{ bookId: String(id) }}
                  className="sht-follow flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-primary">
                  <span className="flex min-w-0 items-center gap-3">
                    <BookOpen className="size-5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-base font-semibold">{tx("{name} · Շտեմարան", { name: bookName })} {id === bookList[0] ? "I" : id === bookList[1] ? "II" : "III"}</span>
                      <span className="block text-sm text-muted-foreground">{tx("Բացել գիրքը և նրա բաժինները")}</span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-sm tabular-nums text-muted-foreground">
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {s === "geography" && (
            <Link to="/geography-videos" className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-bold text-primary hover:bg-muted">
              <Clapperboard className="size-4" />{tx("Աշխարհագրության տեսադասեր")}
            </Link>
          )}
        </div>
      )}
      <ExamHero subject={guide.name} title={tx("{name} · Քննությունների պատրաստություն", { name: guide.name })}
        description={tx("ԳԹԿ-ի պաշտոնական կառուցվածքը և Shtemarm-ի հեղինակային ուսումնական հարցերը։ Պաշտոնական ամբողջական շտեմարանն առայժմ ներմուծված չէ։")}
        sources={tx("Ուսումնական հարցաշար")} available={entries.length || undefined}
        icon={<Atom className="size-5" />} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="space-y-5 rounded-3xl border bg-card p-5 shadow-sm sm:p-7">
          <ExamBuilderTitle />
          <p className="rounded-xl border bg-muted/40 p-4 text-sm">{tx("Սա հեղինակային ուսումնական հավաքածու է, ոչ ԳԹԿ-ի պաշտոնական քննության ամբողջական տարբերակ։")}</p>
          {book.isPending ? <QuestionSkeleton label={tx("Բեռնվում է…")} count={2} /> :
          book.isError ? <Button onClick={() => void book.refetch()}>{tx("Կրկին փորձել")}</Button> : (
            <fieldset className="space-y-2">
              <legend className="font-bold">{tx("Բաժիններ")}</legend>
              <p className="text-xs text-muted-foreground">{tx("Առանց ընտրության՝ բոլոր բաժինները։")}</p>
              <div className="grid max-h-60 gap-2 overflow-y-auto rounded-xl border p-3 sm:grid-cols-2">
                {names.map(name => <label key={name} className="flex items-start gap-2 rounded-lg p-2 text-sm">
                  <input type="checkbox" className="mt-1 size-4 accent-primary"
                    checked={sections.includes(name)} onChange={e => setSelected(old =>
                      e.target.checked ? [...(old ?? sections), name] : (old ?? sections).filter(v => v !== name))}/>
                  <span>{name.replace(/^Գիրք \d+ · /, "")}</span>
                </label>)}
              </div>
              {sections.length > 0 && <Button size="sm" variant="ghost" onClick={() => setSelected([])}>{tx("Ընտրել բոլորը")}</Button>}
            </fieldset>
          )}
          <div className="flex flex-wrap gap-2">
            {[5,10,12].map(n => <Button key={n} size="sm" disabled={n > pool.length}
              variant={count === n ? "default" : "outline"} onClick={() => setCount(n)}>{tx("{n} հարց", { n })}</Button>)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2"><span className="text-sm font-bold">{tx("Հարցերի քանակ")}</span>
              <input className={field} type="number" min={1} max={pool.length || 1} value={count || ""}
                onChange={e => setCount(Number(e.target.value))} /></label>
            <label className="space-y-2"><span className="text-sm font-bold">{tx("Ժամանակ · րոպե")}</span>
              <input className={field} type="number" min={0} max={300} value={minutes}
                onChange={e => setMinutes(Number(e.target.value))} /></label>
            <label className="space-y-2"><span className="text-sm font-bold">{tx("Ռեժիմ")}</span>
              <select className={field} value={strict ? "strict" : practice ? "practice" : "exam"}
                onChange={e => { setPractice(e.target.value === "practice"); setStrict(e.target.value === "strict"); }}>
                <option value="exam">{tx("Թեստ · ստուգել վերջում")}</option>
                <option value="practice">{tx("Ուսուցում · ստուգել յուրաքանչյուր հարցը")}</option>
                <option value="strict">{tx("Քննություն · առանց օգնության")}</option></select></label>
            <label className="space-y-2"><span className="text-sm font-bold">{tx("Հերթականություն")}</span>
              <select className={field} value={random ? "random" : "ordered"}
                onChange={e => setRandom(e.target.value === "random")}>
                <option value="random">{tx("Պատահական")}</option>
                <option value="ordered">{tx("Գրքի հերթականությամբ")}</option></select></label>
          </div>
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <Button className="h-12 w-full" disabled={!valid || book.isPending || book.isError}
            onClick={() => { try {setActive(selectHistoryUnits(pool,count,random)); setError("");}
              catch(e){setError(e instanceof Error?e.message:String(e));} }}>
            {tx("Սկսել · {n} առաջադրանք", { n: count })}
          </Button>
        </section>
        <aside className="space-y-4">
          <GtcGuidePanel subject={s} />
          <section className="space-y-3 rounded-3xl border bg-card p-5">
            <h2 className="font-black">{tx("Ուսումնական հարցաշար")}</h2>
            <Link to="/book/$bookId" params={{ bookId: String(bookId) }}
              className="flex items-center gap-2 rounded-xl border p-3 text-sm hover:bg-muted">
              <BookOpen className="size-4" /> {tx("Բացել հարցերը")}
            </Link>
            <a className="text-sm text-primary underline" href="https://test.am/" target="_blank" rel="noopener noreferrer">
              {tx("ԳԹԿ-ի շտեմարանների աղբյուր")}
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}