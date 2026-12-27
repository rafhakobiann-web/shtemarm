export type MathVideoLesson = {
  id: string;
  title: { hy: string; en: string; ru: string };
  description: { hy: string; en: string; ru: string };
  topic: { hy: string; en: string; ru: string };
  duration: string;
  level: "basic" | "intermediate" | "advanced";
  file: string;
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
      hy: "Պարաբոլի անիմացիա և հայերեն ձայնային բացատրություն՝ x² − 4 = 0 հավասարման արմատների մասին։",
      en: "Explore the parabola, its x-intercepts, and the solutions of x² − 4 = 0.",
      ru: "Изучи параболу, точки пересечения с осью и решения уравнения x² − 4 = 0.",
    },
    topic: { hy: "Հավասարումներ", en: "Equations", ru: "Уравнения" },
    duration: "≈ 15 sec",
    level: "basic",
    file: "quadratic-equation.mp4",
    tags: ["equations", "functions", "parabola"],
  },
];

const MATH_VIDEO_RELEASE_BASE =
  "https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets";

export function getMathVideoUrl(file: string): string {
  return `${MATH_VIDEO_RELEASE_BASE}/${encodeURIComponent(file)}`;
}
