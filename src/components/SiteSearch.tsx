import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "@/components/icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useLang } from "@/lib/lang";
import { normalizeSearch, searchBookCatalog, searchVocabulary, suggestSpelling } from "@/lib/smartSearch";

/** Quick search over the book catalog. It never loads question banks, so it stays instant. */
export function SiteSearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const lang = useLang();
  const tr = (hy: string, en: string, ru: string) => (lang === "en" ? en : lang === "ru" ? ru : hy);
  const [query, setQuery] = useState("");
  const normalized = normalizeSearch(query).slice(0, 100);
  const hits = useMemo(() => (normalized ? searchBookCatalog(normalized) : []), [normalized]);
  const suggestion = useMemo(
    () => (normalized && hits.length === 0 ? suggestSpelling(normalized, searchVocabulary()) : null),
    [normalized, hits.length],
  );

  const close = () => onOpenChange(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setQuery("");
        onOpenChange(next);
      }}
    >
      <DialogContent
        overlayClassName="z-[9500] bg-background/60 backdrop-blur-md duration-300 ease-out"
        className="z-[9500] top-[14%] w-[calc(100%-1.5rem)] max-w-xl translate-y-0 gap-4 rounded-3xl border-border/80 p-4 shadow-2xl duration-300 ease-out data-[state=open]:slide-in-from-top-3 sm:w-full sm:rounded-3xl sm:p-5"
      >
        <DialogTitle className="sr-only">{tr("Որոնում", "Search", "Поиск")}</DialogTitle>
        <DialogDescription className="sr-only">
          {tr("Գրիր բառը՝ գիրք կամ բաժին գտնելու համար", "Type a word to find a book or section", "Введите слово, чтобы найти сборник или раздел")}
        </DialogDescription>

        <label className="flex items-center gap-3 rounded-2xl border bg-background px-4 focus-within:border-primary/60">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr("Գրիր բառը կամ հարցը", "Type a word or question", "Введите слово или вопрос")}
            aria-label={tr("Որոնման բառեր", "Search terms", "Поисковый запрос")}
            className="min-h-12 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </label>

        {suggestion && (
          <p className="px-1 text-sm text-muted-foreground">
            {tr("Միգուցե նկատի ունեիք՞", "Did you mean?", "Вы имели в виду?")}{" "}
            <button
              type="button"
              onClick={() => setQuery(suggestion)}
              className="min-h-11 font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
            >
              {suggestion}
            </button>
          </p>
        )}

        {!normalized && (
          <p className="px-1 text-sm text-muted-foreground">
            {tr("Սկսիր գրել՝ գիրք կամ բաժին գտնելու համար։", "Start typing to find a book or section.", "Начните печатать, чтобы найти сборник или раздел.")}
          </p>
        )}

        {normalized && hits.length > 0 && (
          <ul className="max-h-[50vh] space-y-2 overflow-y-auto pr-1">
            {hits.map((hit) => (
              <li key={hit.key}>
                <Link
                  to="/book/$bookId"
                  params={{ bookId: String(hit.bookId) }}
                  onClick={close}
                  className="block rounded-xl border bg-card p-3 transition-colors hover:border-primary/40 hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="block text-sm font-bold">{hit.title}</span>
                  <span className="block text-xs text-muted-foreground">{hit.snippet}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {normalized && hits.length === 0 && !suggestion && (
          <p className="px-1 text-sm text-muted-foreground">
            {tr("Արդյունք չկա։ Փորձիր այլ բառ։", "No results. Try another word.", "Ничего не найдено. Попробуйте другое слово.")}
          </p>
        )}

        <div className="flex justify-end border-t pt-3">
          <Link to="/search" onClick={close} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary">
            {tr("Բացել ամբողջական որոնումը", "Open full search", "Открыть полный поиск")}
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
