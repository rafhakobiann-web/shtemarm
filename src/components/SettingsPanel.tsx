import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Bot, Moon, Settings, Sun, UserRound } from "@/components/icons";
import { useLang } from "@/lib/lang";
import { useAppearance, setAppearance, type ColorMode } from "@/lib/theme";
import { DEFAULT_DAILY_GOAL, getDailyGoal, setDailyGoal, type DailyGoalSettings } from "@/lib/dailyStudyGoal";

const COPY = {
  hy: {
    heading: "Կարգավորումներ",
    intro: "Թեմա, ուսումնական նպատակ և հաշիվ՝ մեկ տեղում։",
    appearance: "Տեսք և թեմա", mode: "Գունային ռեժիմ",
    system: "Համակարգային", light: "Բաց", dark: "Մուգ",
    study: "Ուսումնական նպատակ", answers: "Օրական պատասխաններ", reviews: "Օրական կրկնություններ",
    studyHint: "Այս թվերը օգտագործվում են օրվա առաջադրանքների ամփոփման համար։",
    studyPrefs: "Ընթերցանության և շարժման կարգավորումներ",
    account: "Հաշիվ և տվյալներ", accountHint: "Մուտք, դուրս գալ և հաշվի տվյալներ։", accountLink: "Բացել հաշիվը",
    ai: "AI ուսուցիչ", aiHint: "Հարցրու և ստացիր բացատրություն ցանկացած թեմայով։", aiLink: "Բացել AI ուսուցչին",
  },
  en: {
    heading: "Settings",
    intro: "Theme, study goal and account in one place.",
    appearance: "Appearance", mode: "Color mode",
    system: "System", light: "Light", dark: "Dark",
    study: "Study goal", answers: "Answers per day", reviews: "Reviews per day",
    studyHint: "These numbers are used for the daily and weekly summaries.",
    studyPrefs: "Reading and motion settings",
    account: "Account and data", accountHint: "Sign in, sign out and account details.", accountLink: "Open account",
    ai: "AI teacher", aiHint: "Ask anything and get an explanation.", aiLink: "Open AI teacher",
  },
  ru: {
    heading: "Настройки",
    intro: "Тема, учебная цель и аккаунт в одном месте.",
    appearance: "Оформление и тема", mode: "Цветовой режим",
    system: "Системный", light: "Светлая", dark: "Тёмная",
    study: "Учебная цель", answers: "Ответов в день", reviews: "Повторений в день",
    studyHint: "Эти числа используются для ежедневной и недельной сводки.",
    studyPrefs: "Настройки чтения и движения",
    account: "Аккаунт и данные", accountHint: "Вход, выход и данные аккаунта.", accountLink: "Открыть аккаунт",
    ai: "AI-учитель", aiHint: "Задавайте вопросы и получайте объяснения.", aiLink: "Открыть AI-учителя",
  },
} as const;

const MODES: readonly ColorMode[] = ["system", "light", "dark"];
const linkClass = "inline-flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 text-sm font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary";
const inputClass = "min-h-11 w-full rounded-xl border bg-background px-3 text-base font-bold tabular-nums text-foreground focus-visible:outline-2 focus-visible:outline-primary";

export function SettingsPanel() {
  const t = COPY[useLang()];
  const appearance = useAppearance();
  const [goal, setGoal] = useState<DailyGoalSettings>(DEFAULT_DAILY_GOAL);

  useEffect(() => {
    setGoal(getDailyGoal());
  }, []);

  const changeGoal = (key: keyof DailyGoalSettings, raw: string) => {
    const value = Math.min(200, Math.max(1, Math.round(Number(raw) || 1)));
    setGoal(setDailyGoal({ ...goal, [key]: value }));
  };

  const modeLabel: Record<ColorMode, string> = { system: t.system, light: t.light, dark: t.dark };
  const modeIcon = { system: Settings, light: Sun, dark: Moon } as const;

  return (
    <section id="settings" aria-labelledby="settings-heading" className="scroll-mt-24 space-y-4">
      <div className="space-y-1">
        <h2 id="settings-heading" className="text-xl font-black sm:text-2xl">{t.heading}</h2>
        <p className="text-sm text-muted-foreground">{t.intro}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
          <h3 className="text-base font-black">{t.appearance}</h3>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold text-muted-foreground">{t.mode}</legend>
            <div className="grid grid-cols-3 gap-2">
              {MODES.map((mode) => {
                const Icon = modeIcon[mode];
                const pressed = appearance.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setAppearance({ mode })}
                    className={
                      "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary " +
                      (pressed ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")
                    }
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {modeLabel[mode]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
          <h3 className="text-base font-black">{t.study}</h3>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5 text-sm font-semibold">
              <span className="block text-muted-foreground">{t.answers}</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                value={goal.answers}
                onChange={(event) => changeGoal("answers", event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="space-y-1.5 text-sm font-semibold">
              <span className="block text-muted-foreground">{t.reviews}</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                value={goal.reviews}
                onChange={(event) => changeGoal("reviews", event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{t.studyHint}</p>
          <Link to="/study-preferences" className={linkClass}>
            {t.studyPrefs}
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-base font-black">
            <UserRound className="size-4 text-primary" aria-hidden="true" />{t.account}
          </h3>
          <p className="text-sm text-muted-foreground">{t.accountHint}</p>
          <Link to="/auth" className={linkClass}>
            {t.accountLink}
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-base font-black">
            <Bot className="size-4 text-primary" aria-hidden="true" />{t.ai}
          </h3>
          <p className="text-sm text-muted-foreground">{t.aiHint}</p>
          <Link to="/chat" className={linkClass}>
            {t.aiLink}
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
