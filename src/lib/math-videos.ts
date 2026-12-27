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
];

const MATH_VIDEO_RELEASE_BASE =
  "https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets";

export function getMathVideoUrl(file: string): string {
  return `${MATH_VIDEO_RELEASE_BASE}/${encodeURIComponent(file)}`;
}
