import { useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronUp, ChevronDown, Clapperboard, Heart, MessageCircle, Play, Search, ExternalLink as Share2, Volume2 } from "@/components/icons";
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
      { property: "og:title", content: "Մաթեմատիկայի տեսադասեր · Shtemarm" },
      { property: "og:description", content: "Մաթեմատիկայի թեմաները՝ անիմացիոն բացատրություններով և քայլ առ քայլ տեսադասերով։" },
    ],
  }),
  component: MathVideosPage,
});

const COPY = {
  hy: { back: "Մաթեմատիկա", eyebrow: "Տեսողական ուսուցում", title: "Մաթեմատիկան՝ շարժման մեջ", intro: "Բարդ գաղափարները հասկացի՛ր գրաֆիկների, անիմացիաների և հստակ բացատրությունների միջոցով։", search: "Փնտրել թեմա…", all: "Բոլորը", equations: "Հավասարումներ", functions: "Ֆունկցիաներ", geometry: "Երկրաչափություն", basics: "Հիմնական", intermediate: "Միջին", advanced: "Բարձր", duration: "Տևողություն", play: "Դիտել տեսադասը", unavailable: "Տեսանյութը դեռ հասանելի չէ", pipeline: "Տեսադասը կհրապարակվի այստեղ, երբ GitHub Actions-ը ստեղծի MP4 ֆայլը։", noResults: "Այս որոնմամբ տեսադաս չգտնվեց։", handbook: "Բացել բանաձևերի ձեռնարկը", featured: "Ընտրված թեմա", available: "Տեսադասերի գրադարան", planned: "Բոլոր 30 դասերը ներառում են տեսանյութ և ձայն հայերեն, անգլերեն և ռուսերեն։" },
  en: { back: "Mathematics", eyebrow: "Visual learning", title: "See mathematics in motion", intro: "Understand difficult ideas through graphs, animation, and clear step-by-step explanations.", search: "Search a topic…", all: "All", equations: "Equations", functions: "Functions", geometry: "Geometry", basics: "Basic", intermediate: "Intermediate", advanced: "Advanced", duration: "Duration", play: "Watch lesson", unavailable: "Video not available yet", pipeline: "This lesson will appear here after GitHub Actions creates and publishes its MP4 video.", noResults: "No lessons match this search.", handbook: "Open the formula handbook", featured: "Featured lesson", available: "Lesson library", planned: "All 30 lessons include video and narration in Armenian, English, and Russian." },
  ru: { back: "Математика", eyebrow: "Наглядное обучение", title: "Математика в движении", intro: "Разбирай сложные идеи с помощью графиков, анимации и понятных пошаговых объяснений.", search: "Поиск темы…", all: "Все", equations: "Уравнения", functions: "Функции", geometry: "Геометрия", basics: "Базовый", intermediate: "Средний", advanced: "Продвинутый", duration: "Длительность", play: "Смотреть урок", unavailable: "Видео пока недоступно", pipeline: "Урок появится здесь после создания и публикации MP4 через GitHub Actions.", noResults: "По этому запросу уроков не найдено.", handbook: "Открыть справочник формул", featured: "Избранный урок", available: "Библиотека уроков", planned: "Все 30 уроков включают видео и озвучку на армянском, английском и русском языках." },
} as const;

type Filter = "all" | "equations" | "functions" | "geometry";

function MathVideosPage() {
  const lang = useLang();
  const t = COPY[lang];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [showComments, setShowComments] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const lessons = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return MATH_VIDEO_LESSONS.filter((lesson) => {
      const matchesFilter = filter === "all" || lesson.tags.includes(filter);
      const matchesQuery = !q || [lesson.title[lang], lesson.description[lang], lesson.topic[lang], ...lesson.tags].some((value) => value.toLocaleLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [filter, lang, query]);

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(lessons.length - 1, index));
    setActiveIndex(clamped);
    const el = containerRef.current?.children[clamped] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-black text-white">
      <div className="absolute left-4 top-4 z-20 flex items-center gap-3">
        <Link to="/math" className="inline-flex items-center gap-2 rounded-full bg-black/50 px-3 py-2 text-sm font-semibold text-white backdrop-blur hover:bg-black/70"><ArrowLeft className="size-4" />{t.back}</Link>
      </div>
      <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/70" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="h-10 w-44 rounded-full bg-black/50 pl-10 pr-4 text-sm text-white placeholder:text-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-white/40" />
        </div>
      </div>
      <div className="absolute left-4 right-4 top-16 z-20 flex flex-wrap gap-2">
        {(["all", "equations", "functions", "geometry"] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur ${filter === f ? "bg-primary text-primary-foreground" : "bg-black/50 text-white hover:bg-black/70"}`}>{f === "all" ? t.all : f === "equations" ? t.equations : f === "functions" ? t.functions : t.geometry}</button>
          <button key={f} onClick={() => setFilter(f)} className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur ${filter === f ? "bg-white text-black" : "bg-black/50 text-white hover:bg-black/70"}`}>{f === "all" ? t.all : f === "equations" ? t.equations : f === "functions" ? t.functions : t.geometry}</button>
        ))}
      </div>
      {lessons.length === 0 ? (
        <div className="grid h-full place-items-center text-center"><p className="text-white/70">{t.noResults}</p></div>
      ) : (
        <div ref={containerRef} className="h-full w-full snap-y snap-mandatory overflow-y-scroll scroll-smooth">
          {lessons.map((lesson, idx) => {
            const videoUrl = getMathVideoUrl(lesson.files[lang]);
            const posterUrl = getMathVideoPosterUrl(lesson.files[lang]);
            const isActive = idx === activeIndex;
            return (
              <section key={lesson.id} className="relative flex h-full w-full snap-start snap-always items-center justify-center bg-black">
                <div className="relative aspect-[9/16] h-full max-h-full w-auto max-w-full bg-black">
                  <video
                    ref={(el) => { videoRefs.current[lesson.id] = el; }}
                    src={videoUrl}
                    poster={posterUrl}
                    muted={muted}
                    loop
                    playsInline
                    autoPlay={isActive}
                    className="h-full w-full object-contain"
                    onClick={(e) => { const v = e.currentTarget; if (v.paused) v.play(); else v.pause(); }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
                  <div className="absolute left-4 top-36 rounded-full bg-black/50 px-3 py-1 text-xs font-bold backdrop-blur">{lesson.topic[lang]}</div>
                  <div className="absolute bottom-20 left-4 right-20 space-y-2">
                    <h3 className="text-xl font-black drop-shadow">{lesson.title[lang]}</h3>
                    <p className="text-sm leading-relaxed text-white/90 drop-shadow">{lesson.description[lang]}</p>
                    <span className="inline-block rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur">{t[lesson.level === "basic" ? "basics" : lesson.level === "intermediate" ? "intermediate" : "advanced"]}</span>
                  </div>
                  <div className="absolute bottom-20 right-4 flex flex-col items-center gap-5">
                    <button type="button" onClick={() => setMuted((m) => !m)} className="grid size-11 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70" aria-label={muted ? "Unmute" : "Mute"}>{<Volume2 className="size-5" />}</button>
                    <button type="button" onClick={() => setLiked((l) => ({ ...l, [lesson.id]: !l[lesson.id] }))} className="grid size-11 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70" aria-label="Like"><Heart className={`size-5 ${liked[lesson.id] ? "fill-red-500 text-red-500" : ""}`} /></button>
                    <button type="button" onClick={() => setShowComments(showComments === lesson.id ? null : lesson.id)} className="grid size-11 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70" aria-label="Comment"><MessageCircle className="size-5" /></button>
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); }} className="grid size-11 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70" aria-label="Share"><Share2 className="size-5" /></button>
                  </div>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                    <button type="button" onClick={() => goTo(idx - 1)} disabled={idx === 0} className="grid size-9 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70 disabled:opacity-30" aria-label="Previous"><ChevronUp className="size-5" /></button>
                    <button type="button" onClick={() => goTo(idx + 1)} disabled={idx === lessons.length - 1} className="grid size-9 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70 disabled:opacity-30" aria-label="Next"><ChevronDown className="size-5" /></button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
      <div className="pointer-events-none absolute bottom-4 right-4 z-20 text-xs text-white/70">{activeIndex + 1} / {lessons.length}</div>
    </main>
  );
}