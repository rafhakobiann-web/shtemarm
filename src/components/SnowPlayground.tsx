import { useState } from "react";
import { useLang } from "@/lib/lang";

const SNOWBALL_LIMIT = 3;

export function SnowPlayground() {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [snowballs, setSnowballs] = useState(0);
  const [snowmanBuilt, setSnowmanBuilt] = useState(false);

  const copy = lang === "en" ? {
    open: "Open snow playground",
    close: "Close snow playground",
    title: "Snow playground",
    hint: "Roll three snowballs to build a snowman.",
    roll: "Roll a snowball",
    build: "Build a snowman",
    reset: "Start again",
    count: (n: number) => `${n} of 3 snowballs`,
    built: "Your snowman is ready!",
    snowman: "A snowman made from three snowballs",
  } : lang === "ru" ? {
    open: "Открыть снежную площадку",
    close: "Закрыть снежную площадку",
    title: "Снежная площадка",
    hint: "Скатай три снежка, чтобы слепить снеговика.",
    roll: "Скатать снежок",
    build: "Слепить снеговика",
    reset: "Начать заново",
    count: (n: number) => `Снежков: ${n} из 3`,
    built: "Снеговик готов!",
    snowman: "Снеговик из трёх снежных комков",
  } : {
    open: "Բացել ձյան խաղահրապարակը",
    close: "Փակել ձյան խաղահրապարակը",
    title: "Ձյան խաղահրապարակ",
    hint: "Ձնեմարդ պատրաստելու համար գլորիր երեք ձնագունդ։",
    roll: "Գլորել ձնագունդ",
    build: "Պատրաստել ձնեմարդ",
    reset: "Սկսել նորից",
    count: (n: number) => `Ձնագնդեր՝ ${n}/3`,
    built: "Ձնեմարդը պատրաստ է։",
    snowman: "Երեք ձնագնդից պատրաստված ձնեմարդ",
  };

  return (
    <div className="snow-playground">
      <button
        type="button"
        className="snow-playground-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? copy.close : copy.open}
        title={open ? copy.close : copy.open}
      >
        <span aria-hidden="true">☃</span>
      </button>
      {open && (
        <section className="snow-playground-panel" aria-label={copy.title}>
          <div className="snow-playground-heading">
            <strong>{copy.title}</strong>
            <button type="button" className="snow-playground-close" onClick={() => setOpen(false)} aria-label={copy.close}>×</button>
          </div>
          <p className="snow-playground-hint">{copy.hint}</p>
          {snowmanBuilt ? (
            <div className="snowman-result" role="img" aria-label={copy.snowman}>
              <span className="snowman-hat" />
              <span className="snowman-head"><i /></span>
              <span className="snowman-middle" />
              <span className="snowman-base" />
              <span className="snowman-arm snowman-arm-left" />
              <span className="snowman-arm snowman-arm-right" />
            </div>
          ) : (
            <div className="snowball-tray" aria-label={copy.count(snowballs)}>
              {Array.from({ length: SNOWBALL_LIMIT }, (_, index) => (
                <span key={index} className={index < snowballs ? "snowball snowball-filled" : "snowball"} />
              ))}
            </div>
          )}
          <p className="snow-playground-status" aria-live="polite">
            {snowmanBuilt ? copy.built : copy.count(snowballs)}
          </p>
          {snowmanBuilt ? (
            <button type="button" className="snow-playground-action" onClick={() => { setSnowmanBuilt(false); setSnowballs(0); }}>
              {copy.reset}
            </button>
          ) : (
            <div className="snow-playground-actions">
              <button type="button" className="snow-playground-action snow-playground-secondary" onClick={() => setSnowballs((count) => Math.min(SNOWBALL_LIMIT, count + 1))} disabled={snowballs >= SNOWBALL_LIMIT}>
                {copy.roll}
              </button>
              <button type="button" className="snow-playground-action" onClick={() => { setSnowmanBuilt(true); setSnowballs(0); }} disabled={snowballs < SNOWBALL_LIMIT}>
                {copy.build}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
