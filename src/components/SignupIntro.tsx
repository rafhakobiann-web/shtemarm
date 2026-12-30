import { useState } from "react";
import { ArrowRight, Check, Gift } from "@/components/icons";
import type { Lang } from "@/lib/lang";
import { INTRO_COPY, INTRO_GOALS, INTRO_MINUTES, INTRO_SUBJECTS, type IntroPrefs, saveIntro } from "@/lib/signup-intro";
import { WELCOME_OFFER_COPY } from "@/lib/welcome-offer";

type Props = {
  lang: Lang;
  /** Called with the answers (or empty answers when skipped). */
  onFinish: (choice: "signup" | "signin") => void;
};

export function SignupIntro({ lang, onFinish }: Props) {
  const c = INTRO_COPY[lang];
  const offer = WELCOME_OFFER_COPY[lang];
  const [step, setStep] = useState(0);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<number>(10);
  const [goal, setGoal] = useState<string>("");
  const total = 4;

  const finish = (choice: "signup" | "signin", prefs: IntroPrefs) => {
    saveIntro(prefs);
    onFinish(choice);
  };
  const skip = () => finish("signup", { subjects: [], minutes: 0, goal: "" });
  const toggleSubject = (key: string) =>
    setSubjects((list) => (list.includes(key) ? list.filter((s) => s !== key) : [...list, key]));
  const canContinue = step === 1 ? subjects.length > 0 : step === 3 ? goal !== "" : true;
  const goalLabel = goal ? c.goals[goal as keyof typeof c.goals] : "";
  const subjectNames = INTRO_SUBJECTS.filter((s) => subjects.includes(s.key)).map((s) => s.names[lang]);

  return (
    <section className="sht-intro mx-auto flex w-full max-w-xl flex-col gap-6 p-4 sm:p-8" aria-labelledby="sht-intro-title">
      <header className="flex items-center justify-between gap-3">
        {step > 0 && step < 4 ? (
          <button type="button" onClick={() => setStep((s) => s - 1)} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:text-foreground">
            ← {c.back}
          </button>
        ) : <span />}
        <button type="button" onClick={skip} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:text-foreground">
          {c.skip}
        </button>
      </header>

      <div role="progressbar" aria-label={c.step.replace("{n}", String(step + 1)).replace("{total}", String(total))}
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(step / total) * 100}%` }} />
      </div>

      <div key={step} className="sht-intro-step space-y-5">
        {step === 0 && <>
          <h1 id="sht-intro-title" className="text-3xl font-black leading-tight sm:text-4xl">{c.welcomeTitle}</h1>
          <p className="text-base leading-7 text-muted-foreground">{c.welcomeText}</p>
          <div className="welcome-offer welcome-offer-compact">
            <span className="welcome-offer-icon" aria-hidden="true"><Gift className="size-5" /></span>
            <div className="welcome-offer-copy">
              <p className="welcome-offer-eyebrow">{offer.eyebrow}</p>
              <strong className="welcome-offer-title">{offer.title}</strong>
              <p>{offer.body}</p>
            </div>
          </div>
          <button type="button" onClick={() => setStep(1)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 font-bold text-primary-foreground">
            {c.start}<ArrowRight className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => finish("signin", { subjects: [], minutes: 0, goal: "" })} className="min-h-11 w-full text-sm font-semibold text-primary underline underline-offset-4">
            {c.haveAccount}
          </button>
        </>}

        {step === 1 && <>
          <h2 id="sht-intro-title" className="text-2xl font-black">{c.subjectsQ}</h2>
          <p className="text-sm text-muted-foreground">{c.subjectsHint}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {INTRO_SUBJECTS.map(({ key, names }) => {
              const on = subjects.includes(key);
              return <button key={key} type="button" aria-pressed={on} onClick={() => toggleSubject(key)}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 px-4 text-left font-bold transition-colors ${on ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"}`}>
                {names[lang]}{on && <Check className="size-5 text-primary" aria-hidden="true" />}
              </button>;
            })}
          </div>
        </>}

        {step === 2 && <>
          <h2 id="sht-intro-title" className="text-2xl font-black">{c.minutesQ}</h2>
          <div className="grid grid-cols-2 gap-3">
            {INTRO_MINUTES.map((m) => {
              const on = minutes === m;
              return <button key={m} type="button" aria-pressed={on} onClick={() => setMinutes(m)}
                className={`min-h-16 rounded-2xl border-2 text-lg font-black transition-colors ${on ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"}`}>
                {m} {c.minutesUnit}
              </button>;
            })}
          </div>
        </>}

        {step === 3 && <>
          <h2 id="sht-intro-title" className="text-2xl font-black">{c.goalQ}</h2>
          <div className="grid gap-3">
            {INTRO_GOALS.map((g) => {
              const on = goal === g;
              return <button key={g} type="button" aria-pressed={on} onClick={() => setGoal(g)}
                className={`min-h-14 rounded-2xl border-2 px-4 text-left font-bold transition-colors ${on ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"}`}>
                {c.goals[g]}
              </button>;
            })}
          </div>
        </>}

        {step === 4 && <>
          <h2 id="sht-intro-title" className="text-3xl font-black">{c.resultTitle}</h2>
          <dl className="grid gap-3 rounded-2xl border bg-card p-5">
            <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.resultSubjects}</dt><dd className="font-semibold">{subjectNames.join(", ")}</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.resultMinutes}</dt><dd className="font-semibold">{minutes} {c.minutesUnit}</dd></div>
            <div><dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.goalQ}</dt><dd className="font-semibold">{goalLabel}</dd></div>
          </dl>
          <button type="button" onClick={() => finish("signup", { subjects, minutes, goal })}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 font-bold text-primary-foreground">
            {c.saveCta}<ArrowRight className="size-5" aria-hidden="true" />
          </button>
        </>}
      </div>

      {step >= 1 && step <= 3 && (
        <button type="button" disabled={!canContinue}
          onClick={() => setStep((s) => s + 1)}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-40">
          {c.next}<ArrowRight className="size-5" aria-hidden="true" />
        </button>
      )}
      <span className="sr-only" aria-live="polite">{c.step.replace("{n}", String(step + 1)).replace("{total}", String(total))}</span>
    </section>
  );
}
