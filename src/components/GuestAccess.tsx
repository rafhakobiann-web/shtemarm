import { Link } from "@tanstack/react-router";
import { setGuestMode, useGuestMode } from "@/lib/guest-mode";
import { useLang } from "@/lib/lang";

export function GuestAccess() {
  const lang = useLang();
  const label = lang === "en" ? "Continue without an account" : lang === "ru" ? "Продолжить без аккаунта" : "Շարունակել առանց հաշվի";
  const description = lang === "en" ? "Practice without saving progress." : lang === "ru" ? "Практикуйся без сохранения прогресса." : "Պարապիր՝ առանց առաջընթացը պահպանելու։";
  return <div className="space-y-1">
    <Link to="/explore" onClick={() => setGuestMode(true)} className="inline-flex min-h-11 items-center rounded-xl border border-primary/25 bg-card px-4 py-2 text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary">{label}</Link>
    <p className="text-xs text-muted-foreground">{description}</p>
  </div>;
}

export function GuestModeNotice() {
  const guest = useGuestMode();
  const lang = useLang();
  if (!guest) return null;
  const text = lang === "en" ? "Guest mode · Progress is not saved. Refreshing clears this page's answers." : lang === "ru" ? "Гостевой режим · Прогресс не сохраняется. При обновлении ответы сбрасываются." : "Հյուրի ռեժիմ · Առաջընթացը չի պահպանվում։ Էջը թարմացնելիս պատասխանները մաքրվում են։";
  const signIn = lang === "en" ? "Sign in to save progress" : lang === "ru" ? "Войти для сохранения прогресса" : "Մուտք գործել՝ առաջընթացը պահպանելու համար";
  return <aside aria-label={lang === "en" ? "Guest mode" : lang === "ru" ? "Гостевой режим" : "Հյուրի ռեժիմ"} className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
    <p>{text}</p>
    <Link to="/auth" onClick={() => setGuestMode(false)} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{signIn}</Link>
  </aside>;
}