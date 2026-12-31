import lessonData from "./geography-videos-data.json";

export type GeoVideoLanguage = "hy" | "en" | "ru";

export type GeoVideoLesson = {
  id: string;
  area: string;
  title: Record<GeoVideoLanguage, string>;
  description: Record<GeoVideoLanguage, string>;
  topic: Record<GeoVideoLanguage, string>;
  duration: Record<GeoVideoLanguage, string>;
  level: "basic" | "intermediate" | "advanced";
  tags: string[];
  files: Record<GeoVideoLanguage, string>;
};

type LessonSeed = {
  id: string;
  area: string;
  level: "basic" | "intermediate" | "advanced";
  tags: string[];
  topic: Record<GeoVideoLanguage, string>;
  title: Record<GeoVideoLanguage, string>;
  description: Record<GeoVideoLanguage, string>;
};

const DURATION: Record<LessonSeed["level"], Record<GeoVideoLanguage, string>> = {
  basic: { hy: "Կարճ դաս", en: "Short lesson", ru: "Краткий урок" },
  intermediate: { hy: "Հիմնական դաս", en: "Core lesson", ru: "Основной урок" },
  advanced: { hy: "Խորացված դաս", en: "Advanced lesson", ru: "Углублённый урок" },
};

const SEEDS = lessonData as unknown as LessonSeed[];

export const GEO_VIDEO_LESSONS: GeoVideoLesson[] = SEEDS.map((seed) => ({
  ...seed,
  duration: DURATION[seed.level],
  files: {
    hy: `${seed.id}-hy.mp4`,
    en: `${seed.id}-en.mp4`,
    ru: `${seed.id}-ru.mp4`,
  },
}));

const GEO_VIDEO_RELEASE_BASE =
  "https://github.com/rafhakobiann-web/shtemarm/releases/download/geo-video-assets";

export function getGeoVideoUrl(file: string): string {
  return `/geo-videos/${encodeURIComponent(file)}`;
}

export function getGeoVideoFallbackUrl(file: string): string {
  return `${GEO_VIDEO_RELEASE_BASE}/${encodeURIComponent(file)}`;
}

export function getGeoVideoPosterUrl(file: string): string {
  return `/geo-videos-posters/${encodeURIComponent(file.replace(/\.mp4$/, ".jpg"))}`;
}