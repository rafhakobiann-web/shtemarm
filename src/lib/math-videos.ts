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
      hy: "Տեսողականորեն ուսումնասիրիր պարաբոլը, հատման կետերը և x² − 4 = 0 հավասարման լուծումները։",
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

export function getMathVideoUrl(file: string): string | null {
  const configuredBase = import.meta.env.VITE_MATH_VIDEO_BASE_URL?.replace(/\/$/, "");
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
  const base = configuredBase || (supabaseUrl ? `${supabaseUrl}/storage/v1/object/public/math-videos` : "");
  return base ? `${base}/${encodeURIComponent(file)}` : null;
}
