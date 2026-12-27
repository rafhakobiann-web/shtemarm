import { useEffect, useState } from "react";
import { useLang } from "@/lib/lang";
import { isChristmasSeason } from "@/lib/seasonal";

const COPY = {
  hy: {
    label: "Shtemarm-ի մասին",
    message: "Shtemarm՝ քո ուսումնական տարածքը։ Սովորիր, փորձիր, առաջադիմիր։",
  },
  en: {
    label: "About Shtemarm",
    message: "Shtemarm — your study space. Learn, practise and make progress.",
  },
  ru: {
    label: "О Shtemarm",
    message: "Shtemarm — твоё учебное пространство. Учись, практикуйся и развивайся.",
  },
} as const;

export function WinterBanner() {
  const lang = useLang();
  const copy = COPY[lang];
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (!isChristmasSeason()) return null;
  return (
    <div
      role="region"
      aria-label={copy.label}
      className="winter-banner relative isolate grid min-h-10 place-items-center overflow-hidden px-4 py-2 text-center text-xs font-medium leading-relaxed text-white sm:min-h-11 sm:text-sm"
    >
      {motionAllowed && (
        <div aria-hidden="true" className="winter-snow pointer-events-none absolute inset-0">
          {[16, 37, 63, 84].map((left, index) => (
            <span
              key={left}
              style={{
                left: `${left}%`,
                animationDelay: `${index * 2.1}s`,
                animationDuration: `${11 + (index % 2) * 2}s`,
              }}
            />
          ))}
        </div>
      )}
      <p className="relative z-10 max-w-3xl">
        <span aria-hidden="true" className="mr-2 opacity-75">❄</span>
        {copy.message}
        <span aria-hidden="true" className="ml-2 opacity-75">❄</span>
      </p>
    </div>
  );
}
