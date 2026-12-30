import { useEffect, useState } from "react";
import { useLang } from "@/lib/lang";

// Armenia has no daylight saving time, so Yerevan is always UTC+4.
const YEREVAN_OFFSET_MS = 4 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Midnight at the start of a Yerevan calendar day, as an epoch time. */
function yerevanMidnight(year: number, month: number, day: number) {
  return Date.UTC(year, month, day) - YEREVAN_OFFSET_MS;
}

/**
 * New Year is counted down only in December. From 1 to 5 January the countdown
 * switches to Armenian Christmas (6 January). From 6 January until December
 * there is no countdown, so the target is null.
 */
export function holidayTarget(now: number) {
  const local = new Date(now + YEREVAN_OFFSET_MS);
  const year = local.getUTCFullYear();
  const christmas = yerevanMidnight(year, 0, 6);
  if (now < christmas) return { kind: "christmas" as const, year, at: christmas };
  if (local.getUTCMonth() === 11) return { kind: "newYear" as const, year: year + 1, at: yerevanMidnight(year + 1, 0, 1) };
  return null;
}

const COPY = {
  hy: {
    newYear: "Մինչև Նոր տարին", christmas: "Մինչև Սուրբ Ծնունդը",
    days: "օր", hours: "ժամ", minutes: "րոպե", seconds: "վայրկյան",
  },
  en: {
    newYear: "Until New Year", christmas: "Until Merry Christmas",
    days: "days", hours: "hours", minutes: "minutes", seconds: "seconds",
  },
  ru: {
    newYear: "До Нового года", christmas: "До Рождества",
    days: "дней", hours: "часов", minutes: "минут", seconds: "секунд",
  },
} as const;

export function HolidayCountdown() {
  const lang = useLang();
  const copy = COPY[lang];
  // Start empty so the server and first client render match; then tick each second.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;

  const target = holidayTarget(now);
  if (!target) return null;
  const remaining = Math.max(0, target.at - now);
  const parts = [
    ["days", Math.floor(remaining / DAY_MS)],
    ["hours", Math.floor(remaining / 3_600_000) % 24],
    ["minutes", Math.floor(remaining / 60_000) % 60],
    ["seconds", Math.floor(remaining / 1000) % 60],
  ] as const;
  const title = target.kind === "newYear" ? `${copy.newYear} ${target.year}` : copy.christmas;

  return (
    <section aria-label={title} className="rounded-2xl border bg-card p-4 sm:p-5">
      <p className="text-sm font-bold">{title}</p>
      <dl className="mt-3 grid grid-cols-4 gap-2 text-center">
        {parts.map(([key, value]) => (
          <div key={key} className="rounded-xl bg-muted/50 px-1 py-2">
            <dd className="text-2xl font-black tabular-nums sm:text-3xl">{String(value).padStart(2, "0")}</dd>
            <dt className="text-[11px] text-muted-foreground sm:text-xs">{copy[key]}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
