import { useEffect, useState } from "react";

const MESSAGE = "❄️ Ուշադրություն․ կայքում շուտով տեխնիկական աշխատանքներ են իրականացվելու, որոշ ժամանակ հնարավոր են ընդհատումներ։ Շնորհակալություն համբերության համար 🎄 Շնորհավոր Նոր տարի և Սուրբ Ծնունդ ✨";

export function WinterBanner() {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return (
    <>
      <div role="region" aria-label="Տեխնիկական աշխատանքների մասին" className="winter-banner relative z-40 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 bg-[#0f2a4a] px-3 py-2 text-sm font-medium text-white">
        <div className="min-w-0 overflow-hidden">
          <div className={`winter-marquee flex w-max gap-16 whitespace-nowrap ${playing ? "" : "is-paused"}`}>
            <span>{MESSAGE}</span>
            <span aria-hidden="true">{MESSAGE}</span>
          </div>
        </div>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="shrink-0 rounded-full border border-white/40 px-3 py-0.5 text-xs hover:bg-white/10">
          {playing ? "Կանգնեցնել" : "Շարժել"}
        </button>
      </div>
      {playing && (
        <div aria-hidden="true" className="winter-snow pointer-events-none fixed inset-0 z-30 overflow-hidden">
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.7) % 9}s`, animationDuration: `${8 + (i % 5) * 2}s`, fontSize: `${10 + (i % 4) * 4}px` }}>❄</span>
          ))}
        </div>
      )}
    </>
  );
}
