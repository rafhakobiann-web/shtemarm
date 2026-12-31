import { useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpenText, CheckCircle2, Clapperboard, Play, Search, Video } from "@/components/icons";
import { useLang } from "@/lib/lang";
import {
  MATH_VIDEO_LESSONS,
  getMathVideoFallbackUrl,
  getMathVideoPosterUrl,
  getMathVideoUrl,
} from "@/lib/math-videos";

export const Route = createFileRoute("/math-videos")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Մաթեմատիկայի տեսադասեր · Shtemarm" },
      { name: "description", content: "Մաթեմատիկայի թեմաները՝ անիմացիոն բացատրություններով և քայլ առ քայլ տեսադասերով։" },
    ],
  }),
  component: MathVideosPage,
});

const COPY = {
  hy: {
    back: "Մաթեմատիկա", eyebrow: "Տեսողական ուսուցում", title: "Մաթեմատիկան՝ շարժման մեջ",
    intro: "Բարդ գաղափարները հասկացի՛ր գրաֆիկների, անիմացիաների և հստակ բացատրությունների միջոցով։",
    search: "Փնտրել թեմա…", all: "Բոլորը", equations: "Հավասարումներ", functions: "Ֆունկցիաներ",
    geometry: "Երկրաչափություն", basics: "Հիմնական", intermediate: "Միջին", advanced: "Բարձր",
    duration: "Տևողություն", play: "Դիտել տեսադասը", unavailable: "Տեսանյութը դեռ հասանելի չէ",
    pipeline: "Տեսադասը կհրապարակվի այստեղ, երբ GitHub Actions-ը ստեղծի MP4 ֆայլը։",
    noResults: "Այս որոնմամբ տեսադաս չգտնվեց։", handbook: "Բացել բանաձևերի ձեռնարկը",
    featured: "Ընտրված թեմա", available: "Տեսադասերի գրադարան", planned: "Բոլոր 30 դասերը ներառում են տեսանյութ և ձայն հայերեն, անգլերեն և ռուսերեն։",
  },
  en: {
    back: "Mathematics", eyebrow: "Visual learning", title: "See mathematics in motion",
    intro: "Understand difficult ideas through graphs, animation, and clear step-by-step explanations.",
    search: "Search a topic…", all: "All", equations: "Equations", functions: "Functions",
    geometry: "Geometry", basics: "Basic", intermediate: "Intermediate", advanced: "Advanced",
    duration: "Duration", play: "Watch lesson", unavailable: "Video not available yet",
    pipeline: "This lesson will appear here after GitHub Actions creates and publishes its MP4 video.",
    noResults: "No lessons match this search.", handbook: "Open the formula handbook",
    featured: "Featured lesson", available: "Lesson library", planned: "All 30 lessons include video and narration in Armenian, English, and Russian.",
  },
  ru: {
    back: "Математика", eyebrow: "Наглядное обучение", title: "Математика в движении",
    intro: "Разбирай сложные идеи с помощью графиков, анимации и понятных пошаговых объяснений.",
    search: "Поиск темы…", all: "Все", equations: "Уравнения", functions: "Функции",
    geometry: "Геометрия", basics: "Базовый", intermediate: "Средний", advanced: "Продвинутый",
    duration: "Длительность", play: "Смотреть урок", unavailable: "Видео пока недоступно",
    pipeline: "Урок появится здесь после создания и публикации MP4 через GitHub Actions.",
    noResults: "По этому запросу уроков не найдено.", handbook: "Открыть справочник формул",
    featured: "Избранный урок", available: "Библиотека уроков", planned: "Все 30 уроков включают видео и озвучку на армянском, английском и русском языках.",
  },
} as const;

type Filter = "all" | "equations" | "functions" | "geometry";

function MathVideosPage() {
  const lang = useLang();
  const t = COPY[lang];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const playbackTime = useRef(0);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const playLesson = (lessonId: string) => {
    const video = videoRefs.current[lessonId];
    if (!video) return;
    video.scrollIntoView({ behavior: "smooth", block: "center" });
    void video.play().catch(() => {});
  };
  const lessons = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return MATH_VIDEO_LESSONS.filter((lesson) => {
      const matchesFilter = filter === "all" || lesson.tags.includes(filter);
      const matchesQuery = !q || [
        lesson.title[lang], lesson.description[lang], lesson.topic[lang], ...lesson.tags,
      ].some((value) => value.toLocaleLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [filter, lang, query]);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 pb-28 pt-5 sm:px-6">
      <Link to="/math" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />{t.back}
      </Link>
      <header className="relative isolate overflow-hidden rounded-3xl border bg-card p-6 sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 -z-10 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <Clapperboard className="size-4" />{t.eyebrow}
        </div>
        <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:items-center">
          <div className="space-y-4">
            <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">{t.title}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t.intro}</p>
            <Link to="/math-handbook" search={{ book: "matem-1", chapter: 1, section: 1, topic: undefined }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-background px-4 py-2 text-sm font-bold transition-colors hover:bg-muted">
              <BookOpenText className="size-4" />{t.handbook}
            </Link>
          </div>
          <div className="rounded-2xl border bg-background p-4">
            <svg viewBox="0 0 300 190" role="img" aria-label={lang==="en"?"Parabola graph with two x-axis intersections":lang==="ru"?"График параболы с двумя точками пересечения оси x":"Պարաբոլի գրաֆիկ՝ x-ի առանցքի երկու հատման կետով"} className="w-full">
              <path d="M20 95H280 M150 12V178" stroke="currentColor" opacity=".35" strokeWidth="1.5" />
              <path d="M54 22 Q150 210 246 22" fill="none" stroke="hsl(var(--primary))" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="87" cy="95" r="5" fill="hsl(var(--primary))" /><circle cx="213" cy="95" r="5" fill="hsl(var(--primary))" />
              <text x="80" y="116" fontSize="11" fill="currentColor">−2</text><text x="210" y="116" fontSize="11" fill="currentColor">2</text>
              <text x="259" y="88" fontSize="11" fill="currentColor">x</text><text x="159" y="18" fontSize="11" fill="currentColor">y</text>
            </svg>
            <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">x² − 4 = 0</p>
          </div>
        </div>
      </header>
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-wider text-primary">{t.featured}</p><h2 className="mt-1 text-xl font-black">{t.available}</h2></div>
          <p className="text-xs text-muted-foreground">{MATH_VIDEO_LESSONS.length} {lang === "hy" ? "թեմա" : lang === "ru" ? "тема" : "lesson"}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search}
              className="min-h-11 w-full rounded-xl border bg-card pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.all}>
            {(["all", "equations", "functions", "geometry"] as const).map((key) => (
              <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key}
                className={"min-h-11 rounded-xl border px-3 text-xs font-bold transition-colors " + (filter === key ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
                {t[key]}
              </button>
            ))}
          </div>
        </div>
        {lessons.length ? <div className="grid gap-4 md:grid-cols-2">
          {lessons.map((lesson) => {
            const videoUrl = getMathVideoUrl(lesson.files[lang]);
            const posterUrl = getMathVideoPosterUrl(lesson.files[lang]);
            return <article key={lesson.id} className="overflow-hidden rounded-2xl border bg-card">
              <button type="button" onClick={() => playLesson(lesson.id)} aria-label={t.play}
                className="relative grid aspect-video w-full cursor-pointer place-items-center overflow-hidden bg-muted/70">
                <img src={posterUrl} alt={lesson.title[lang]} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                <span className="relative grid size-14 place-items-center rounded-full border bg-background/90 text-primary shadow-lg"><Play className="ml-1 size-6" fill="currentColor" /></span>
                <span className="pointer-events-none absolute left-3 top-3 rounded-full border bg-background/90 px-2.5 py-1 text-[11px] font-bold">{t[lesson.level === "basic" ? "basics" : lesson.level]}</span>
                <span className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-background/90 px-2 py-1 text-[11px] font-semibold">{lesson.duration[lang]}</span>
              </button>
              <div className="space-y-3 p-4">
                <div><p className="text-xs font-bold text-primary">{lesson.topic[lang]}</p><h3 className="mt-1 text-lg font-black">{lesson.title[lang]}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{lesson.description[lang]}</p></div>
                <video ref={(element) => { videoRefs.current[lesson.id] = element; }} key={videoUrl} controls preload="metadata" playsInline poster={posterUrl} className="w-full rounded-xl bg-black" aria-label={lesson.title[lang]} onTimeUpdate={(event) => { playbackTime.current = event.currentTarget.currentTime; }} onLoadedMetadata={(event) => { const video = event.currentTarget; if (playbackTime.current > 0 && Number.isFinite(video.duration)) video.currentTime = Math.min(playbackTime.current, Math.max(0, video.duration - 0.25)); }}>
                  <source src={videoUrl} type="video/mp4" />
                  <source src={getMathVideoFallbackUrl(lesson.files[lang])} type="video/mp4" />
                </video>
                <a href={videoUrl} onClick={(event) => { event.preventDefault(); playLesson(lesson.id); }} className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-primary hover:underline"><Play className="size-4" />{t.play}</a>
                <noscript><p>{t.pipeline}</p></noscript>
              </div>
            </article>;
          })}
        </div> : <p role="status" className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">{t.noResults}</p>}
      </section>
      <footer className="flex items-start gap-3 rounded-2xl border bg-muted/30 p-4 text-sm text-muted-foreground">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" /><p>{t.planned}</p>
      </footer>
    </main>
  );
}
