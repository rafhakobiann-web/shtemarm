import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Flame, RotateCcw, Target, Trophy, UserRound } from "@/components/icons";
import { useEffect, useState } from "react";
import { SettingsPanel } from "@/components/SettingsPanel";
import { supabase, hasSupabaseConfig } from "@/integrations/supabase/client";
import { useLang } from "@/lib/lang";
import { progressSummary } from "@/lib/dashboard-summary";
import { achievements } from "@/lib/gamification";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/profile")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "My Profile | Shtemarm" },
      { name: "description", content: "Your Shtemarm account, progress, and achievements." },
      { property: "og:title", content: "My Profile | Shtemarm" },
      { property: "og:description", content: "Your Shtemarm account, progress, and achievements." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: MyProfile,
});

const COPY = {
  hy: {
    title: "Իմ հաշիվը", guest: "Մուտք չես գործել", signIn: "Մուտք գործել", signOut: "Դուրս գալ",
    signedOut: "Դուրս եկար հաշվից։", continueStudy: "Շարունակել ուսուցումը", review: "Կրկնել սխալները",
    progress: "Առաջընթաց", answered: "Պատասխաններ", correct: "Ճիշտ", toReview: "Կրկնելու",
    accuracy: "Ճշտություն", xp: "Միավոր", streak: "Օրեր անընդմեջ", achievements: "Նվաճումներ",
    unlocked: "բացված", none: "Դեռ նվաճումներ չկան։ Սկսիր պատասխանել հարցերին։",
    empty: "Դեռ ոչինչ չես լուծել։ Սկսիր առաջին թեստից։", start: "Սկսել ուսուցումը",
    back: "Դեպի գլխավոր", secAccount: "Հաշիվ",
  },
  en: {
    title: "My account", guest: "You are not signed in", signIn: "Sign in", signOut: "Sign out",
    signedOut: "You have signed out.", continueStudy: "Continue studying", review: "Review mistakes",
    progress: "Progress", answered: "Answered", correct: "Correct", toReview: "To review",
    accuracy: "Accuracy", xp: "XP", streak: "Day streak", achievements: "Achievements",
    unlocked: "unlocked", none: "No achievements yet. Start answering questions.",
    empty: "You have not answered anything yet. Start with your first test.", start: "Start studying",
    back: "Back to dashboard", secAccount: "Account",
  },
  ru: {
    title: "Мой аккаунт", guest: "Вы не вошли в аккаунт", signIn: "Войти", signOut: "Выйти",
    signedOut: "Вы вышли из аккаунта.", continueStudy: "Продолжить обучение", review: "Повторить ошибки",
    progress: "Прогресс", answered: "Ответов", correct: "Верно", toReview: "К повторению",
    accuracy: "Точность", xp: "XP", streak: "Дней подряд", achievements: "Достижения",
    unlocked: "открыто", none: "Пока нет достижений. Начните отвечать на вопросы.",
    empty: "Вы ещё ничего не решали. Начните с первого теста.", start: "Начать обучение",
    back: "В кабинет", secAccount: "Аккаунт",
  },
} as const;

const ACHIEVEMENT_NAMES = {
  "first-steps": { hy: "Առաջին քայլերը", en: "First steps", ru: "Первые шаги" },
  "fifty-questions": { hy: "50 հարց", en: "50 questions", ru: "50 вопросов" },
  "hundred-questions": { hy: "100 հարց", en: "100 questions", ru: "100 вопросов" },
  "five-hundred-xp": { hy: "500 միավոր", en: "500 XP", ru: "500 XP" },
  "week-streak": { hy: "Շաբաթ անընդմեջ", en: "Week streak", ru: "Неделя подряд" },
} as const;

function MyProfile() {
  const lang = useLang();
  const t = COPY[lang];
  const progress = useProgress();
  const summary = progressSummary(progress);
  const unlocked = achievements(progress);
  const unlockedCount = unlocked.filter(item => item.unlocked).length;
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!hasSupabaseConfig()) return;
    let active = true;
    void supabase.auth.getUser()
      .then(({ data, error }) => {
        if (!active || error || !data.user) return;
        const value = data.user.user_metadata?.username;
        setName(typeof value === "string" ? value.slice(0, 40) : null);
        setEmail(data.user.email ?? null);
      })
      .catch(() => { /* Account details are optional on this page. */ });
    return () => { active = false; };
  }, []);

  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setName(null);
      setEmail(null);
      setNotice(t.signedOut);
    } catch {
      setNotice("");
    } finally {
      setBusy(false);
    }
  };

  const initial = (name ?? email ?? "?").trim().charAt(0).toUpperCase();
  const stats = [
    { label: t.answered, value: String(summary.answered), Icon: BookOpen },
    { label: t.correct, value: String(summary.correct), Icon: CheckCircle2 },
    { label: t.toReview, value: String(summary.review), Icon: RotateCcw },
    { label: t.accuracy, value: summary.accuracy === null ? "—" : `${summary.accuracy}%`, Icon: Trophy },
  ];
  const hasActivity = summary.answered > 0;

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 py-2 sm:py-5">
      <Link to="/dashboard"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />{t.back}
      </Link>

      <section aria-labelledby="account-heading" className="flex min-w-0 items-center gap-4 rounded-2xl border bg-card p-5 sm:p-6">
        <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary text-2xl font-black text-primary-foreground">
          {email || name ? initial : <UserRound className="size-7" />}
        </span>
        <div className="min-w-0 space-y-1">
          <h1 id="account-heading" className="break-words text-xl font-black sm:text-2xl">
            {name ?? (email ? t.title : t.guest)}
          </h1>
          {email
            ? <p className="break-all text-sm text-muted-foreground">{email}</p>
            : <p className="text-sm text-muted-foreground">{t.guest}</p>}
        </div>
      </section>

      <section aria-labelledby="progress-heading" className="space-y-3">
        <h2 id="progress-heading" className="px-1 text-sm font-black text-muted-foreground">{t.progress}</h2>
        {hasActivity ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map(({ label, value, Icon }) => (
              <div key={label} className="min-w-0 rounded-2xl border bg-card p-4">
                <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><Icon className="size-4 text-primary" aria-hidden="true" />{label}</p>
                <p className="mt-2 text-2xl font-black tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed bg-card p-5 text-sm text-muted-foreground">{t.empty}</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border bg-card p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><Trophy className="size-4 text-primary" aria-hidden="true" />{t.xp}</p>
            <p className="mt-2 text-2xl font-black tabular-nums">{progress.xp}</p>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><Flame className="size-4 text-primary" aria-hidden="true" />{t.streak}</p>
            <p className="mt-2 text-2xl font-black tabular-nums">{progress.streak}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="actions-heading" className="space-y-3">
        <h2 id="actions-heading" className="px-1 text-sm font-black text-muted-foreground">{t.secAccount}</h2>
        <div className="flex flex-wrap gap-2">
          <Link to="/study-plan"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-extrabold text-primary-foreground">
            <Target className="size-4" aria-hidden="true" />{hasActivity ? t.continueStudy : t.start}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {summary.review > 0 && (
            <Link to="/mistakes"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-bold text-foreground hover:bg-muted">
              <RotateCcw className="size-4" aria-hidden="true" />{t.review}
            </Link>
          )}
          {email
            ? <button type="button" disabled={busy} onClick={() => { void signOut(); }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-bold text-foreground hover:bg-muted disabled:opacity-60">
                {t.signOut}
              </button>
            : <Link to="/auth"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-bold text-foreground hover:bg-muted">
                {t.signIn}<ArrowRight className="size-4" aria-hidden="true" />
              </Link>}
        </div>
        {notice && <p role="status" className="text-sm font-semibold text-primary">{notice}</p>}
      </section>

      <section aria-labelledby="achievements-heading" className="space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 id="achievements-heading" className="text-sm font-black text-muted-foreground">{t.achievements}</h2>
          <span className="text-xs font-bold text-muted-foreground">{unlockedCount}/{unlocked.length} {t.unlocked}</span>
        </div>
        {unlockedCount === 0
          ? <p className="rounded-2xl border border-dashed bg-card p-5 text-sm text-muted-foreground">{t.none}</p>
          : <ul className="grid gap-2 sm:grid-cols-2">
              {unlocked.filter(item => item.unlocked).map(item => (
                <li key={item.id} className="flex items-center gap-3 rounded-2xl border bg-card p-4">
                  <Trophy className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0 text-sm font-bold">{ACHIEVEMENT_NAMES[item.id][lang]}</span>
                </li>
              ))}
            </ul>}
      </section>

      <SettingsPanel />
    </div>
  );
}
