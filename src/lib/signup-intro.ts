
/** Learning preferences from the short intro. Stored only on this device. */
export const INTRO_KEY = "shtemarm-intro-v1";
export type IntroPrefs = { subjects: string[]; minutes: number; goal: string };

export const INTRO_SUBJECTS = [
  { key: "math", names: { hy: "Մաթեմատիկա", en: "Mathematics", ru: "Математика" } },
  { key: "armenian", names: { hy: "Հայոց լեզու", en: "Armenian", ru: "Армянский язык" } },
  { key: "english", names: { hy: "Անգլերեն", en: "English", ru: "Английский" } },
  { key: "history", names: { hy: "Հայոց պատմություն", en: "History of Armenia", ru: "История Армении" } },
  { key: "biology", names: { hy: "Կենսաբանություն", en: "Biology", ru: "Биология" } },
  { key: "physics", names: { hy: "Ֆիզիկա", en: "Physics", ru: "Физика" } },
] as const;

export const INTRO_MINUTES = [5, 10, 15, 20] as const;
export const INTRO_GOALS = ["exam", "grades", "habit"] as const;

export const INTRO_COPY = {
  hy: {
    welcomeTitle: "Բարի գալուստ Shtemarm",
    welcomeText: "Մի քանի պարզ հարց, և կկազմենք քո անձնական ուսումնական պլանը։ Դա կտևի մոտ 30 վայրկյան։",
    start: "Սկսել", haveAccount: "Արդեն ունե՞ս հաշիվ։ Մուտք գործել", skip: "Բաց թողնել",
    back: "Հետ", next: "Շարունակել", step: "Քայլ {n} / {total}",
    subjectsQ: "Ի՞նչ առարկաներով ես պատրաստվում", subjectsHint: "Կարող ես ընտրել մի քանիսը",
    minutesQ: "Օրական քանի րոպե կարող ես պարապել", minutesUnit: "րոպե",
    goalQ: "Ո՞րն է քո նպատակը",
    goals: { exam: "Պատրաստվել քննությանը", grades: "Բարելավել առաջադրանքների արդյունքները", habit: "Ամեն օր պարապել առանց բացթողման" },
    resultTitle: "Քո պլանը պատրաստ է", resultSubjects: "Առարկաներ", resultMinutes: "Օրական",
    saveCta: "Ստեղծել հաշիվ և պահել պլանը",
  },
  en: {
    welcomeTitle: "Welcome to Shtemarm",
    welcomeText: "Answer a few quick questions and we will build your personal study plan. It takes about 30 seconds.",
    start: "Start", haveAccount: "Already have an account? Sign in", skip: "Skip",
    back: "Back", next: "Continue", step: "Step {n} of {total}",
    subjectsQ: "Which subjects are you preparing for", subjectsHint: "You can choose several",
    minutesQ: "How many minutes a day can you study", minutesUnit: "min",
    goalQ: "What is your goal",
    goals: { exam: "Prepare for an exam", grades: "Improve my task results", habit: "Study every day without missing" },
    resultTitle: "Your plan is ready", resultSubjects: "Subjects", resultMinutes: "Daily",
    saveCta: "Create an account and save my plan",
  },
  ru: {
    welcomeTitle: "Добро пожаловать в Shtemarm",
    welcomeText: "Ответь на несколько коротких вопросов, и мы составим твой личный план занятий. Это займёт около 30 секунд.",
    start: "Начать", haveAccount: "Уже есть аккаунт? Войти", skip: "Пропустить",
    back: "Назад", next: "Продолжить", step: "Шаг {n} из {total}",
    subjectsQ: "К каким предметам ты готовишься", subjectsHint: "Можно выбрать несколько",
    minutesQ: "Сколько минут в день можешь заниматься", minutesUnit: "мин",
    goalQ: "Какая у тебя цель",
    goals: { exam: "Подготовиться к экзамену", grades: "Улучшить результаты заданий", habit: "Заниматься каждый день без пропусков" },
    resultTitle: "Твой план готов", resultSubjects: "Предметы", resultMinutes: "В день",
    saveCta: "Создать аккаунт и сохранить план",
  },
} as const;

export function readIntroPrefs(): IntroPrefs | null {
  try {
    const raw = window.localStorage.getItem(INTRO_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<IntroPrefs>;
    if (!Array.isArray(value.subjects) || typeof value.minutes !== "number" || typeof value.goal !== "string") return null;
    return { subjects: value.subjects.filter((s): s is string => typeof s === "string").slice(0, 6), minutes: value.minutes, goal: value.goal };
  } catch {
    return null;
  }
}

/** True once the intro was finished or skipped on this device. */
export function introSeen(): boolean {
  try {
    return window.localStorage.getItem(INTRO_KEY) !== null;
  } catch {
    return true;
  }
}

export function saveIntro(prefs: IntroPrefs) {
  try {
    window.localStorage.setItem(INTRO_KEY, JSON.stringify(prefs));
  } catch {
    /* Private mode: the intro simply will not be remembered. */
  }
}

