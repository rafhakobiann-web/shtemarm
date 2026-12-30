export type MathVideoLanguage = "hy" | "en" | "ru";

export type MathVideoLesson = {
  id: string;
  title: Record<MathVideoLanguage, string>;
  description: Record<MathVideoLanguage, string>;
  topic: Record<MathVideoLanguage, string>;
  duration: Record<MathVideoLanguage, string>;
  level: "basic" | "intermediate" | "advanced";
  files: Record<MathVideoLanguage, string>;
  tags: string[];
};

export const MATH_VIDEO_LESSONS: MathVideoLesson[] = [
  {
    id: "quadratic-equation",
    title: {
      hy: "Քառակուսային հավասարման արմատները",
      en: "Roots of a quadratic equation",
      ru: "Корни квадратного уравнения",
    },
    description: {
      hy: "Տեսողական բացատրություն՝ պարաբոլի, x առանցքի հետ հատման կետերի և x² − 4 = 0 հավասարման լուծումների մասին։",
      en: "A visual explanation of the parabola, its x-intercepts, and the solutions of x² − 4 = 0.",
      ru: "Наглядное объяснение параболы, точек пересечения с осью x и решений уравнения x² − 4 = 0.",
    },
    topic: { hy: "Հավասարումներ", en: "Equations", ru: "Уравнения" },
    duration: { hy: "Կարճ դաս", en: "Short lesson", ru: "Краткий урок" },
    level: "basic",
    files: {
      hy: "quadratic-equation-hy.mp4",
      en: "quadratic-equation-en.mp4",
      ru: "quadratic-equation-ru.mp4",
    },
    tags: ["equations", "functions", "parabola"],
  },
  {
    id: "linear-equation",
    title: {
      hy: "Գծային հավասարում մեկ անհայտով",
      en: "Linear equation in one unknown",
      ru: "Линейное уравнение с одним неизвестным",
    },
    description: {
      hy: "Քայլ առ քայլ լուծում՝ 2x + 6 = 10 հավասարման օրինակով, և պատասխանի ստուգում։",
      en: "A step-by-step solution of 2x + 6 = 10, followed by checking the answer.",
      ru: "Пошаговое решение уравнения 2x + 6 = 10 и проверка ответа.",
    },
    topic: { hy: "Հավասարումներ", en: "Equations", ru: "Уравнения" },
    duration: { hy: "Կարճ դաս", en: "Short lesson", ru: "Краткий урок" },
    level: "basic",
    files: {
      hy: "linear-equation-hy.mp4",
      en: "linear-equation-en.mp4",
      ru: "linear-equation-ru.mp4",
    },
    tags: ["equations", "inverse operations", "verification"],
  },
  {
    id: "pythagorean-theorem",
    title: {
      hy: "Պյութագորասի թեորեմ",
      en: "Pythagorean theorem",
      ru: "Теорема Пифагора",
    },
    description: {
      hy: "Ուղղանկյուն եռանկյան կողմերի կապը՝ 3-4-5 օրինակով, քառակուսիների միջոցով։",
      en: "The relation between the sides of a right triangle, shown with squares on a 3-4-5 example.",
      ru: "Связь сторон прямоугольного треугольника на примере 3-4-5 с помощью квадратов.",
    },
    topic: { hy: "Երկրաչափություն", en: "Geometry", ru: "Геометрия" },
    duration: { hy: "Կարճ դաս", en: "Short lesson", ru: "Краткий урок" },
    level: "basic",
    files: {
      hy: "pythagorean-theorem-hy.mp4",
      en: "pythagorean-theorem-en.mp4",
      ru: "pythagorean-theorem-ru.mp4",
    },
    tags: ["geometry", "right triangle", "area"],
  },
];

const MATH_VIDEO_RELEASE_BASE =
  "https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets";

export function getMathVideoUrl(file: string): string {
  return `${MATH_VIDEO_RELEASE_BASE}/${encodeURIComponent(file)}`;
}
