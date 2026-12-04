import { useEffect, useState } from "react";

const MESSAGE = "Ուշադրություն․ կայքում շուտով տեխնիկական աշխատանքներ են իրականացվելու, որոշ ժամանակ հնարավոր են ընդհատումներ։ Շնորհակալություն համբերության համար։ Շնորհավոր Նոր տարի և Սուրբ Ծնունդ։";

export function WinterBanner() {
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const animate = motionEnabled && !reducedMotion;

  return (
    <div
      role="region"
      aria-label="Տեխնիկական աշխատանքների մասին"
      className={`winter-banner relative isolate grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 overflow-hidden px-3 py-2 text-sm font-medium text-white sm:px-5 ${animate ? "winter-banner--moving" : ""}`}
    >
      {animate && (
        <div aria-hidden="true" className="winter-snow pointer-events-none absolute inset-0">
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${12 + i * 15}%`,
                animationDelay: `${i * 1.4}s`,
                animationDuration: `${7 + (i % 3) * 2}s`,
              }}
            />
          ))}
        </div>
      )}
      <p className="relative z-10 min-w-0 text-center leading-relaxed">
        <span aria-hidden="true" className="mr-2">❄</span>
        {MESSAGE}
        <span aria-hidden="true" className="ml-2">❄</span>
      </p>
      <button
        type="button"
        disabled={reducedMotion}
        aria-pressed={animate}
        onClick={() => setMotionEnabled((enabled) => !enabled)}
        className="relative z-10 shrink-0 rounded-md border border-white/35 px-2.5 py-1 text-xs transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {reducedMotion ? "Շարժումն անջատված է" : animate ? "Անջատել շարժումը" : "Թեթև շարժում"}
      </button>
    </div>
  );
}
