import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Gamepad2, BookText, ClipboardCheck, Trophy, Loader2, RefreshCw, MessageCircle } from "@/components/icons";
import { ALL_BOOKS, KIND_HY, secNum, secTitle, sectionAnswerIds, invalidateBookCache } from "@/lib/books";
import { useBook } from "@/lib/useBook";
import { LoadError } from "@/components/LoadError";
import { BookCover } from "@/components/BookCover";
import { useProgress } from "@/lib/progress";
import { matchesWorkbookProgressFilter, sectionProgressStatus, type WorkbookProgressFilter } from "@/lib/workbook-progress-filter";
import { Button } from "@/components/ui/button";
import { useLang, useTx } from "@/lib/lang";
import { biologyBookTitle, biologyBookSubtitle } from "@/lib/biology-headings";

export const Route = createFileRoute("/book/$bookId")({
  staticData: { sitemap: true },
  beforeLoad: ({ params }) => {
    if (!ALL_BOOKS.some((b) => String(b.id) === params.bookId)) throw notFound();
  },
  head: ({ params }) => {
    const metadata = ALL_BOOKS.find(book => String(book.id) === params.bookId);
    const name = biologyBookTitle(Number(params.bookId)) ?? metadata?.title ?? "Շտեմարան";
    const volume = biologyBookTitle(Number(params.bookId)) ? "" : metadata?.sub ?? "";
    const title = `${name}${volume ? ` · ${volume}` : ""} · Բաժիններ | Shtemarm`;
    const description = `${name}․ ընտրիր բաժինը, լուծիր առաջադրանքներ և ստուգիր պատասխաններդ։`;
    return { meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ] };
  },
  component: BookPage,
});

function BookPage() {
  const tx = useTx();
  const lang = useLang();
  const { bookId } = Route.useParams();
  const id = Number(bookId);
  const meta = ALL_BOOKS.find((b) => b.id === id)!;
  const biologyTitle = biologyBookTitle(id, lang);
  const displayTitle = biologyTitle ?? meta.title;
  const displaySubtitle = biologyBookSubtitle(id, lang) ?? meta.sub;
  const sourceReviewPending = [1, 2, 3, 21, 22, 23, 31, 32, 33, 34, 55, 56, 57, 63, 64].includes(id);
  const { data: book, isLoading, isFetching, error, refetch } = useBook(id);
  const reload = () => { invalidateBookCache(id); void refetch(); };
  const p = useProgress();
  const [sectionQuery, setSectionQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<WorkbookProgressFilter>("all");
  // A completed answer updates progress frequently, but source questions do not.
  // Cache the full section response-key lists until the book itself changes.
  const sectionIds = useMemo(() => book?.sections.map(sectionAnswerIds) ?? [], [book]);
  const cleanQuery = sectionQuery.trim().toLocaleLowerCase();
  const searchedSections = useMemo(() => (book?.sections ?? [])
    .map((section, index) => ({ section, index }))
    .filter(({ section }) => !cleanQuery || [secTitle(section), String(section.n), section.instr_hy]
      .some(text => text.toLocaleLowerCase().includes(cleanQuery))), [book, cleanQuery]);
  const sectionStatuses = useMemo(() => sectionIds.map(ids => sectionProgressStatus(ids, p.answers)), [sectionIds, p.answers]);
  const matchingSections = searchedSections.filter(({ index }) => {
    const status = sectionStatuses[index];
    return !!status && matchesWorkbookProgressFilter(status, sectionFilter);
  });
  const filterChoices = [
    { id: "all" as const, label: lang === "en" ? "All" : lang === "ru" ? "Все" : "Բոլորը", count: searchedSections.length },
    { id: "unfinished" as const, label: lang === "en" ? "Unfinished" : lang === "ru" ? "Не завершены" : "Անավարտ", count: searchedSections.filter(({ index }) => {
      const status = sectionStatuses[index];
      return !!status && matchesWorkbookProgressFilter(status, "unfinished");
    }).length },
    { id: "review" as const, label: lang === "en" ? "Needs review" : lang === "ru" ? "Повторить" : "Կրկնել", count: searchedSections.filter(({ index }) => !!sectionStatuses[index] && matchesWorkbookProgressFilter(sectionStatuses[index]!, "review")).length },
  ];

  return (
    <div className="sht-book-workspace mx-auto max-w-6xl space-y-8">
      <Link to="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {tx("Բոլոր գրքերը")}
      </Link>
      <div className="sht-book-hero rounded-3xl border bg-card p-5 sm:p-7">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <BookCover src={meta.cover} title={displayTitle} size="lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">{tx("Ուսուցման շտեմարան · Shtemarm")}</p>
              <h1 className="sht-book-title-display">{displayTitle}</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">{displaySubtitle}</p>
            </div>
          </div>
          {sourceReviewPending && (
            <div role="note" className="space-y-2 rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-sm leading-relaxed">
              <p>{tx("Այս գրքի առաջադրանքների ամբողջական համեմատությունը բնօրինակի հետ դեռ ընթացքի մեջ է։ Հնարավոր են բացթողումներ կամ թվայնացման սխալներ։")}</p>
              <Link to="/feedback" className="inline-flex min-h-9 items-center gap-2 font-semibold text-primary hover:underline">
                <MessageCircle className="size-4" aria-hidden="true" />
                {tx("Գտե՞լ ես սխալ․ նշիր գիրքը, էջն ու առաջադրանքի համարը")}
              </Link>
            </div>
          )}
          <Button variant="outline" size="sm" onClick={reload} disabled={isFetching}>
            <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />
            {tx("Թարմացնել գրքի տվյալները")}
          </Button>
          <div className="sht-book-primary-actions flex flex-wrap gap-3">
            <Button variant="game" size="lg" asChild>
              {id >= 21 && id <= 23 ? (
                <Link to="/history"><Trophy /> {tx("Քննություն")}</Link>
              ) : id >= 31 && id <= 34 ? (
                <Link to="/biology" search={{ book: id }}><Trophy /> {tx("Քննություն")}</Link>
              ) : id === 61 || id === 62 ? (
                <Link to="/subject/$subject" params={{ subject: "physics" }}><Trophy /> {tx("Քննություն")}</Link>
              ) : id === 54 || id === 55 ? (
                <Link to="/test/$bookId" params={{ bookId: String(id) }} search={{ mode: "custom", style: "classic" }}><Trophy /> {tx("Ինքնաստուգում")}</Link>
              ) : id >= 51 && id <= 53 ? (
                <Link to="/subject/$subject" params={{ subject: ({51:"physics",52:"chemistry",53:"geography"} as Record<number,string>)[id]! }}><Trophy /> {tx("Ինքնաստուգում")}</Link>
              ) : id >= 51 && id <= 56 ? (
                <Link to="/subject/$subject" params={{ subject: ({51:"physics",52:"chemistry",53:"geography",54:"russian",55:"russian",56:"russian",57:"russian"} as Record<number,string>)[id]! }}><Trophy /> {tx("Ինքնաստուգում")}</Link>
              ) : (id >= 41 && id <= 44) || (id >= 1 && id <= 3) ? (
                <Link to="/exam/$subject" params={{ subject: id >= 41 && id <= 44 ? "armenian" : "english" }}><Trophy /> {tx("Քննություն")}</Link>
              ) : id === 63 || id === 64 ? (
                <Link to="/physics/original"><Trophy /> {tx("Քննություն")}</Link>
              ) : (
                <Link to="/study/$bookId/$sectionId" params={{ bookId, sectionId: String(book?.sections[0]?.n ?? 1) }} search={{ mode: "classic" }}>
                  <Trophy /> {tx("Սովորել")}
                </Link>
              )}
            </Button>
            <Button variant="sun" size="lg" asChild>
              {id >= 21 && id <= 23 ? (
                <Link to="/history"><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : id >= 31 && id <= 34 ? (
                <Link to="/biology" search={{ book: id }}><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : id === 61 || id === 62 ? (
                <Link to="/subject/$subject" params={{ subject: "physics" }}><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : id === 54 || id === 55 ? (
                <Link to="/test/$bookId" params={{ bookId: String(id) }} search={{ mode: "custom", style: "classic" }}><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : id >= 51 && id <= 53 ? (
                <Link to="/subject/$subject" params={{ subject: ({51:"physics",52:"chemistry",53:"geography"} as Record<number,string>)[id]! }}><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : id >= 51 && id <= 56 ? (
                <Link to="/subject/$subject" params={{ subject: ({51:"physics",52:"chemistry",53:"geography",54:"russian",55:"russian",56:"russian",57:"russian"} as Record<number,string>)[id]! }}><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : (id >= 41 && id <= 44) || (id >= 1 && id <= 3) ? (
                <Link to="/exam/$subject" params={{ subject: id >= 41 && id <= 44 ? "armenian" : "english" }}><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : id === 63 || id === 64 ? (
                <Link to="/physics/original"><ClipboardCheck /> {tx("Կազմել թեստ")}</Link>
              ) : (
                <Link to="/study/$bookId/$sectionId" params={{ bookId, sectionId: String(book?.sections[0]?.n ?? 1) }} search={{ mode: "classic" }}>
                  <ClipboardCheck /> {tx("Սովորել")}
                </Link>
              )}
            </Button>
            {id >= 1 && id <= 3 && <Button variant="outline" size="lg" asChild>
              <Link to="/english-grammar" search={{book:id,section:2,topic:undefined}}>
                <BookText className="size-5" />{lang==="en"?"Grammar handbook":lang==="ru"?"Справочник грамматики":"Քերականական կանոններ"}
              </Link>
            </Button>}
            {(id === 61 || id === 62 || id === 63 || id === 64) && <Button variant="outline" size="lg" asChild>
              <Link to="/physics/books" search={{volume:id===63?61:id===64?62:id,page:5}}>
                <BookText className="size-5"/>{tx("Բացել բնօրինակ PDF-ը")}
              </Link>
            </Button>}
            {(id === 63 || id === 64) && <Button variant="outline" size="lg" asChild>
              <Link to="/physics/original"><BookText className="size-5"/>{tx("Բնօրինակի տեքստային հարցերը")}</Link>
            </Button>}
            {(id === 63 || id === 64) && <Button variant="outline" size="lg" asChild>
              <Link to="/physics/scan-practice"><ClipboardCheck className="size-5"/>{tx("125 բնօրինակ հարց՝ PDF-ով լուծում")}</Link>
            </Button>}
          </div>
        </div>
      </div>

      {book && book.sections.length > 0 && <div className="sht-book-browser">
        <label htmlFor={`book-section-search-${id}`} className="text-sm font-black">{lang === "en" ? "Find a section" : lang === "ru" ? "Найти раздел" : "Գտնել բաժինը"}</label>
        <div className="sht-book-search-row">
          <input id={`book-section-search-${id}`} type="search" value={sectionQuery} onChange={event => setSectionQuery(event.target.value)}
            placeholder={lang === "en" ? "Section number or topic" : lang === "ru" ? "Номер или тема раздела" : "Բաժնի համարը կամ թեման"}
            className="sht-book-search-input" />
          <span className="text-xs font-semibold text-muted-foreground" aria-live="polite">{matchingSections.length} / {book.sections.length}</span>
        </div>
        <div className="sht-book-progress-filters" role="group" aria-label={lang === "en" ? "Filter sections by progress" : lang === "ru" ? "Фильтр разделов по прогрессу" : "Բաժինները ըստ առաջընթացի"}>
          {filterChoices.map(({ id: choice, label, count }) => <button key={choice} type="button"
            aria-label={label} aria-pressed={sectionFilter === choice} onClick={() => setSectionFilter(choice)}
            className="sht-book-progress-filter">
            <span>{label}</span><span aria-hidden="true" className="sht-book-progress-filter-count tabular-nums">{count}</span>
          </button>)}
        </div>
      </div>}
      {error && !book ? (
        <LoadError onRetry={reload} retrying={isFetching} detail={error instanceof Error ? error.message : String(error)} />
      ) : isLoading || !book ? (
        <div role="status" aria-live="polite" className="grid place-items-center gap-3 py-20">
          <Loader2 className="animate-spin text-primary" aria-hidden="true" />
          <span className="text-sm text-muted-foreground">{tx("Գրքի բաժինները բեռնվում են…")}</span>
        </div>
      ) : book.sections.length === 0 ? (
        <div role="status" className="mx-auto max-w-lg space-y-4 rounded-2xl border bg-card p-8 text-center">
          <p className="font-semibold">{tx("Այս գրքի բաժինները դեռ հասանելի չեն։")}</p>
          <p className="text-sm text-muted-foreground">{tx("Գրքի տվյալները կարող են թերի լինել։ Փորձիր նորից կամ ընտրիր մեկ այլ գիրք։")}</p>
          <Button variant="outline" onClick={reload} disabled={isFetching}>{tx("Կրկին բեռնել")}</Button>
        </div>
      ) : (
        <div className="sht-book-section-grid grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {matchingSections.map(({ section: s, index: sectionIndex }) => {
            const ids = sectionIds[sectionIndex] ?? [];
            const status = sectionStatuses[sectionIndex] ?? sectionProgressStatus(ids, p.answers);
            const done = status.answered;
            const right = status.correct;
            return (
              <div key={s.n} className="sht-book-section-card shadow-card flex flex-col gap-3 rounded-2xl border bg-card p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary font-display text-lg font-black text-primary-foreground">{secNum(s.n)}</span>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold">{secTitle(s)}</h2>
                    <p className="text-sm leading-snug text-muted-foreground">{s.instr_hy || KIND_HY[s.units[0]?.kind ?? "mc"]}</p>
                  </div>
                </div>
                <div role="progressbar" aria-label={lang === "en" ? "Correct answers" : lang === "ru" ? "Правильные ответы" : "Ճիշտ պատասխաններ"} aria-valuemin={0} aria-valuemax={ids.length} aria-valuenow={right} className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-success" style={{ width: `${(right / Math.max(1, ids.length)) * 100}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {tx("{done}/{total} արված · {right} ճիշտ", { done, total: ids.length, right })}
                </p>
                {id >= 1 && id <= 3 && <Link to="/english-grammar" search={{book:id,section:s.n,topic:undefined}}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3 text-sm font-semibold text-primary hover:bg-primary/10">
                  <BookText className="size-4" />{lang==="en"?"Rules & study tips":lang==="ru"?"Правила и советы":"Կանոններ և ուսուցման հուշումներ"}
                </Link>}
                <div className="sht-book-section-actions mt-auto grid grid-cols-3 gap-2">
                  <Button variant="game" className="px-2 text-xs sm:text-sm" asChild>
                    <Link to="/study/$bookId/$sectionId" params={{ bookId, sectionId: String(s.n) }} search={{ mode: "game" }}>
                      <Gamepad2 /> {tx("Խաղալ")}
                    </Link>
                  </Button>
                  <Button variant="outline" className="px-2 text-xs sm:text-sm" asChild>
                    <Link to="/study/$bookId/$sectionId" params={{ bookId, sectionId: String(s.n) }} search={{ mode: "classic" }}>
                      <BookText /> {tx("Դասական")}
                    </Link>
                  </Button>
                  <Button variant="sun" className="px-2 text-xs sm:text-sm" asChild>
                    {id === 54 || id === 55 ? (
                      <Link to="/test/$bookId" params={{ bookId: String(id) }} search={{ mode: "custom", section: s.n, style: "classic" }}>
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : id >= 51 && id <= 53 ? (
                      <Link to="/subject/$subject" params={{ subject: ({51:"physics",52:"chemistry",53:"geography"} as Record<number,string>)[id]! }} search={{ section: s.n }}>
                    {id >= 51 && id <= 56 ? (
                      <Link to="/subject/$subject" params={{ subject: ({51:"physics",52:"chemistry",53:"geography",54:"russian",55:"russian",56:"russian",57:"russian"} as Record<number,string>)[id]! }} search={{ section: s.n }}>
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : (id >= 41 && id <= 44) || (id >= 1 && id <= 3) ? (
                      <Link to="/exam/$subject"
                        params={{ subject: id >= 41 && id <= 44 ? "armenian" : "english" }}
                        search={{ book: id, section: s.n }}>
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : id >= 31 && id <= 34 ? (
                      <Link to="/biology" search={{ book: id, section: s.n }}>
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : id >= 21 && id <= 23 ? (
                      <Link to="/history">
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : id === 63 || id === 64 ? (
                      <Link to="/physics/original">
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : id === 61 || id === 62 ? (
                      <Link to="/subject/$subject" params={{ subject: "physics" }} search={{ section: s.n }}>
                        <ClipboardCheck /> {tx("Թեստ")}
                      </Link>
                    ) : (
                      <Link to="/study/$bookId/$sectionId" params={{ bookId, sectionId: String(s.n) }} search={{ mode: "classic" }}>
                        <ClipboardCheck /> {tx("Ուսուցում")}
                      </Link>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
          {matchingSections.length === 0 && <div className="sht-book-empty col-span-full rounded-xl border bg-card p-6 text-center" role="status">
            <p className="text-sm text-muted-foreground">{lang === "en" ? "No sections match this search and progress filter." : lang === "ru" ? "По этому запросу и фильтру разделы не найдены." : "Այս որոնմամբ և զտիչով բաժիններ չկան։"}</p>
            <button type="button" className="mt-3 min-h-11 rounded-lg border px-4 text-sm font-semibold" onClick={() => { setSectionQuery(""); setSectionFilter("all"); }}>
              {lang === "en" ? "Show all sections" : lang === "ru" ? "Показать все разделы" : "Ցույց տալ բոլոր բաժինները"}
            </button>
          </div>}
        </div>
      )}
    </div>
  );
}

