import lessonData from "./math-videos-data.json";

export type MathVideoLanguage = "hy" | "en" | "ru";

export type MathVideoLesson = {
  id: string;
  area: string;
  title: Record<MathVideoLanguage, string>;
  description: Record<MathVideoLanguage, string>;
  topic: Record<MathVideoLanguage, string>;
  duration: Record<MathVideoLanguage, string>;
  level: "basic" | "intermediate" | "advanced";
  files: Record<MathVideoLanguage, string>;
  tags: string[];
};

type LessonSeed = {
  id: string;
  area: string;
  level: "basic" | "intermediate" | "advanced";
  tags: string[];
  topic: Record<MathVideoLanguage, string>;
  title: Record<MathVideoLanguage, string>;
  description: Record<MathVideoLanguage, string>;
};

const DURATION: Record<LessonSeed["level"], Record<MathVideoLanguage, string>> = {
  basic: { hy: "Կարճ դաս", en: "Short lesson", ru: "Краткий урок" },
  intermediate: { hy: "Հիմնական դաս", en: "Core lesson", ru: "Основной урок" },
  advanced: { hy: "Խորացված դաս", en: "Advanced lesson", ru: "Углублённый урок" },
};

const SEEDS = lessonData as unknown as LessonSeed[];

export const MATH_VIDEO_LESSONS: MathVideoLesson[] = SEEDS.map((seed) => ({
  ...seed,
  duration: DURATION[seed.level],
  files: {
    hy: `${seed.id}-hy.mp4`,
    en: `${seed.id}-en.mp4`,
    ru: `${seed.id}-ru.mp4`,
  },
}));

const MATH_VIDEO_RELEASE_BASE =
  "https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets";

// Videos are served from the site's own /math-videos folder so every browser can
// stream them inline. The GitHub release stays as a fallback source.
export function getMathVideoUrl(file: string): string {
  return `/math-videos/${encodeURIComponent(file)}`;
}

export function getMathVideoFallbackUrl(file: string): string {
  return `${MATH_VIDEO_RELEASE_BASE}/${encodeURIComponent(file)}`;
}

export function getMathVideoPosterUrl(file: string): string {
  return `/math-videos-posters/${encodeURIComponent(file.replace(/\.mp4$/, ".jpg"))}`;
}
