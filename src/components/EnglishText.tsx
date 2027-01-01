import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useServerFn } from "@tanstack/react-start";
import { Languages, Loader2, X, BookmarkPlus, Check } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useTx } from "@/lib/lang";
import { translateEnglish } from "@/lib/translate.functions";
import {
  englishTokens,
  TRANSLATION_LANGUAGES,
  type TranslationInput,
  type TranslationLanguage,
} from "@/lib/translation";
import { addVocabularyEntry } from "@/lib/vocabulary";

const TranslationContext = createContext<((word: string, context: string) => void) | null>(null);
const CACHE_PREFIX = "shtemarm-word-translation-v2:";
const memoryCache = new Map<string, string>();

function cacheKey(word: string, language: TranslationLanguage) {
  return `${language}:${word.trim().toLocaleLowerCase("en")}`;
}
function readCached(word: string, language: TranslationLanguage) {
  const key = cacheKey(word, language);
  const memory = memoryCache.get(key);
  if (memory) return memory;
  try {
    const value = window.localStorage.getItem(CACHE_PREFIX + key);
    if (value) {
      memoryCache.set(key, value);
      return value;
    }
  } catch {
    /* Private browsing or disabled storage: session cache still works. */
  }
  return null;
}
function saveCached(word: string, language: TranslationLanguage, value: string) {
  const key = cacheKey(word, language);
  memoryCache.set(key, value);
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, value);
  } catch {
    /* Keep memory cache. */
  }
}

export function TranslationProvider({ children }: { children: ReactNode }) {
  const tx = useTx();
  const translate = useServerFn(translateEnglish);
  const [language, setLanguage] = useState<TranslationLanguage>("hy");
  const [result, setResult] = useState<{
    word: string;
    text: string;
    loading: boolean;
    error: boolean;
    context: string;
  } | null>(null);
  const [saved, setSaved] = useState(false);
  const request = useRef(0);
  const languageRef = useRef(language);
  const translateRef = useRef(translate);
  useEffect(() => {
    languageRef.current = language;
    translateRef.current = translate;
  }, [language, translate]);
  // Keep the lookup callback stable so opening the popup does not reconcile
  // hundreds of memoized words in the current reading passage.
  const open = useCallback(async (word: string, context: string) => {
    const id = ++request.current;
    const selectedLanguage = languageRef.current;
    setSaved(false);
    // The server checks the large dictionary first, so the client never loads it.
    const cached = readCached(word, selectedLanguage);
    setResult({ word, context, text: cached ?? "", loading: !cached, error: false });
    if (cached) return;
    const data: TranslationInput = {
      text: word,
      kind: "word",
      context: context.slice(0, 2000),
      language: selectedLanguage,
    };
    try {
      const response = await translateRef.current({ data });
      if (!response.error) saveCached(word, selectedLanguage, response.text);
      if (id === request.current) setResult({ word, context, ...response, loading: false });
    } catch {
      if (id === request.current)
        setResult({ word, context, text: "Չհաջողվեց թարգմանել։", loading: false, error: true });
    }
  }, []);
  const changeLanguage = async (next: TranslationLanguage) => {
    setLanguage(next);
    if (!result) return;
    const id = ++request.current;
    setSaved(false);
    const cached = readCached(result.word, next);
    if (cached) {
      setResult({ ...result, text: cached, loading: false, error: false });
      return;
    }
    setResult({ ...result, text: "", loading: true, error: false });
    try {
      const data: TranslationInput = {
        text: result.word,
        kind: "word",
        context: result.context.slice(0, 2000),
        language: next,
      };
      const response = await translate({ data });
      if (!response.error) saveCached(result.word, next, response.text);
      if (id === request.current) setResult({ ...result, ...response, loading: false });
    } catch {
      if (id === request.current)
        setResult({ ...result, text: "Չհաջողվեց թարգմանել։", loading: false, error: true });
    }
  };
  return (
    <TranslationContext.Provider value={open}>
      {children}
      {result && (
        <aside
          aria-label={tx("Բառի թարգմանություն")}
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-lg border bg-popover p-4 text-popover-foreground shadow-card"
        >
          <div className="flex items-center justify-between gap-3">
            <strong lang="en">{result.word}</strong>
            <Button
              variant="ghost"
              size="icon"
              aria-label={tx("Փակել թարգմանությունը")}
              onClick={() => {
                request.current++;
                setResult(null);
              }}
            >
              <X />
            </Button>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <Languages className="size-4 shrink-0" />
            <span className="sr-only">{tx("Թարգմանության լեզու")}</span>
            <select
              aria-label={tx("Թարգմանության լեզու")}
              value={language}
              onChange={(event) => changeLanguage(event.target.value as TranslationLanguage)}
              className="w-full rounded-md border bg-background px-3 py-2 text-foreground"
            >
              {TRANSLATION_LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <div role="status" className="mt-3 break-words text-sm leading-relaxed">
            {result.loading ? (
              <Loader2 className="size-5 animate-spin" aria-label={tx("Թարգմանվում է")} />
            ) : result.error ? (
              tx(result.text)
            ) : (
              result.text
            )}
          </div>
          {result.error && (
            <Button
              variant="outline"
              className="mt-2"
              onClick={() => open(result.word, result.context)}
            >
              {tx("Կրկին փորձել")}
            </Button>
          )}
          {!result.loading && !result.error && result.text && (
            <Button
              variant={saved ? "secondary" : "outline"}
              className="mt-3 w-full"
              onClick={() => {
                const ok = addVocabularyEntry({
                  word: result.word,
                  meaning: result.text,
                  context: result.context,
                });
                if (ok) setSaved(true);
              }}
              disabled={saved}
            >
              {saved ? <Check className="mr-2 size-4" /> : <BookmarkPlus className="mr-2 size-4" />}
              {saved ? tx("Ավելացված է բառապաշարում") : tx("Ավելացնել բառապաշարում")}
            </Button>
          )}
        </aside>
      )}
    </TranslationContext.Provider>
  );
}

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

export const EnglishText = memo(function EnglishText({
  text,
  context = text,
  interactive = true,
}: {
  text: string;
  context?: string;
  /** Set to false in no-help exams to remove word lookup and translation. */
  interactive?: boolean;
}) {
  const tx = useTx();
  const open = useContext(TranslationContext);
  if (!interactive || !open) return <span>{text}</span>;
  // One delegated handler replaces hundreds of React button components in long
  // passages. Words remain keyboard-accessible buttons and every value is escaped.
  const html = englishTokens(text)
    .map((token) => {
      if (!/^[A-Za-z]/.test(token)) return escapeHtml(token);
      const label = tx("Թարգմանել {token}", { token });
      return `<span role="button" tabindex="0" data-english-word="${escapeHtml(token)}" title="${escapeHtml(`${token} · ${tx("Թարգմանել")}`)}" aria-label="${escapeHtml(label)}" class="inline cursor-pointer rounded-sm hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">${escapeHtml(token)}</span>`;
    })
    .join("");
  const activate = (element: HTMLElement, currentTarget: HTMLElement) => {
    const wordElement = element.closest("[data-english-word]");
    if (!(wordElement instanceof HTMLElement) || !currentTarget.contains(wordElement)) return null;
    return wordElement.dataset["englishWord"] ?? null;
  };
  return (
    <span
      onClick={(event) => {
        if (!(event.target instanceof HTMLElement)) return;
        const word = activate(event.target, event.currentTarget);
        if (!word) return;
        event.stopPropagation();
        open(word, context);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (!(event.target instanceof HTMLElement)) return;
        const word = activate(event.target, event.currentTarget);
        if (!word) return;
        event.preventDefault();
        event.stopPropagation();
        open(word, context);
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

export function PassageTranslation({ text }: { text: string }) {
  const tx = useTx();
  const translate = useServerFn(translateEnglish);
  const [visible, setVisible] = useState(false);
  const [result, setResult] = useState<{ text: string; error: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  if (!text.trim()) return null;
  const load = async () => {
    setVisible(true);
    setLoading(true);
    try {
      setResult(await translate({ data: { text, kind: "passage", context: "", language: "hy" } }));
    } catch {
      setResult({ text: "Չհաջողվեց թարգմանել։", error: true });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mt-3 space-y-3">
      <Button
        variant="outline"
        disabled={loading}
        className="h-auto min-h-10 whitespace-normal text-left"
        onClick={() => {
          if (!result || result.error) void load();
          else setVisible(!visible);
        }}
      >
        {loading ? <Loader2 className="animate-spin" /> : <Languages />}
        {loading
          ? tx("Թարգմանվում է…")
          : result?.error
            ? tx("Կրկին թարգմանել")
            : visible
              ? tx("Թաքցնել հայերենը")
              : tx("Ցուցադրել հայերեն թարգմանությունը")}
      </Button>
      {visible && result && (
        <div
          role={result.error ? "alert" : "status"}
          lang={result.error ? undefined : "hy"}
          className="whitespace-pre-line rounded-lg border-l-4 border-primary bg-secondary/50 p-4 text-sm leading-relaxed"
        >
          {result.error ? tx(result.text) : result.text}
        </div>
      )}
    </div>
  );
}
