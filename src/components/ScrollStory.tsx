import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "@/components/icons";
import "./scroll-story.css";

type Lang = "hy" | "en" | "ru";
type Localized = Record<Lang, string>;
type Beat = { word: Localized; title: Localized; body: Localized };

const BEATS: Beat[] = [
  {
    word: { hy: "ՔՆՆՈՒԹՅՈՒՆ", en: "EXAM", ru: "ЭКЗАМЕН" },
    title: {
      hy: "Յուրաքանչյուր հարց՝ պաշտոնական պատասխանով",
      en: "Every question, with its official answer",
      ru: "Каждый вопрос с официальным ответом",
    },
    body: {
      hy: "Հարցերի շտեմարաններ՝ բոլոր հասանելի առարկաների համար, պաշտոնական պատասխանների բանալիներով։",
      en: "Question banks for every available subject, with official answer keys.",
      ru: "Банки вопросов по всем доступным предметам с официальными ключами ответов.",
    },
  },
  {
    word: { hy: "ԻՆՉՈՒ", en: "WHY", ru: "ПОЧЕМУ" },
    title: {
      hy: "AI ուսուցիչը բացատրում է քո պատասխանները",
      en: "An AI teacher explains your answers",
      ru: "ИИ-учитель объясняет ваши ответы",
    },
    body: {
      hy: "Հարցրու, թե ինչու է պատասխանդ սխալ, և ստացիր պարզ, քայլ առ քայլ բացատրություն։",
      en: "Ask why your answer was wrong and get a clear, step-by-step explanation.",
      ru: "Спросите, почему ответ неверный, и получите понятное пошаговое объяснение.",
    },
  },
  {
    word: { hy: "ԲԱՌ", en: "WORD", ru: "СЛОВО" },
    title: {
      hy: "Թարգմանիր անգլերեն բառերը՝ առանց պատասխանները փոխելու",
      en: "Translate English words without changing your answers",
      ru: "Переводите английские слова, не меняя ответов",
    },
    body: {
      hy: "Թարգմանությունը երբեք չի փոխում թեստի պատասխանները և բնագրի անգլերենը։",
      en: "Translation never changes your test answers or the original English text.",
      ru: "Перевод никогда не меняет ваши ответы в тесте и исходный английский текст.",
    },
  },
  {
    word: { hy: "ՈՒՍՈՒՄ", en: "STUDY", ru: "УЧЁБА" },
    title: {
      hy: "Շարունակիր այնտեղից, որտեղ թողել ես",
      en: "Pick up exactly where you left off",
      ru: "Продолжайте с того места, где остановились",
    },
    body: {
      hy: "Առաջընթացը պահվում է սարքի վրա՝ նույնիսկ առանց ինտերնետի, և համաժամեցվում է մուտք գործելիս։",
      en: "Progress is saved on your device, even offline, and synced when you sign in.",
      ru: "Прогресс сохраняется на устройстве, даже без интернета, и синхронизируется при входе.",
    },
  },
];

const COPY: Record<Lang, { cta: string; label: string }> = {
  hy: { cta: "Սկսել ուսումը", label: "Ինչու Shtemarm" },
  en: { cta: "Start studying", label: "Why Shtemarm" },
  ru: { cta: "Начать учёбу", label: "Почему Shtemarm" },
};

export function ScrollStory({ lang, entryTo = "/auth" }: { lang: Lang; entryTo?: "/auth" | "/dashboard" }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  const copy = COPY[lang];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const value = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
      setProgress(value);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  // The full list is always in the DOM for screen readers. Visually, the static list
  // (reduced motion) or the pinned card (motion) is shown.
  const list = (
    <ol className={reduced ? "ss-static-list" : "ss-sr-only"}>
      {BEATS.map((beat) => (
        <li key={beat.word.en} className={reduced ? "ss-static-item" : undefined}>
          <span className="ss-word">{beat.word[lang]}</span>
          <h2>{beat.title[lang]}</h2>
          <p>{beat.body[lang]}</p>
        </li>
      ))}
    </ol>
  );

  if (reduced) {
    return (
      <section className="ss-static" aria-label={copy.label}>
        {list}
        <Link to={entryTo} className="ss-cta">
          {copy.cta}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const count = BEATS.length;
  const activeIndex = Math.min(count - 1, Math.floor(progress * count));
  const beat = BEATS[activeIndex];
  // Tilt the whole card as you scroll: it turns toward the viewer, then away.
  const tiltX = (0.5 - progress) * 16;
  const tiltY = Math.sin(progress * Math.PI) * -20;

  return (
    <section ref={sectionRef} className="ss-root" aria-label={copy.label}>
      {list}
      <div className="ss-stage">
        <div className="ss-layer ss-layer-a" aria-hidden="true" style={{ transform: `translate3d(0, ${progress * -160}px, -120px)` }} />
        <div className="ss-layer ss-layer-b" aria-hidden="true" style={{ transform: `translate3d(0, ${progress * 120}px, -60px)` }} />

        <div className="ss-scene" aria-hidden="true" style={{ transform: `perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)` }}>
          <article className="ss-card">
            <span key={activeIndex} className="ss-word ss-word-animated">
              {beat.word[lang]}
            </span>
            <span key={`t${activeIndex}`} className="ss-title">
              {beat.title[lang]}
            </span>
            <span className="ss-body">{beat.body[lang]}</span>
            <div className="ss-progress" aria-hidden="true">
              {BEATS.map((item, index) => (
                <span key={item.word.en} className={index === activeIndex ? "ss-dot ss-dot-active" : "ss-dot"} />
              ))}
            </div>
          </article>
        </div>

        <div className="ss-footer">
          <Link to={entryTo} className="ss-cta">
            {copy.cta}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
