import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

// Check cross-file product wiring here. Renderer behavior is covered by
// Python unit tests, not by matching implementation source text.
const catalog = readFileSync("src/lib/math-videos.ts", "utf8");
const catalogData = JSON.parse(readFileSync("src/lib/math-videos-data.json", "utf8"));
const scene = readFileSync("scripts/math_videos/scenes.py", "utf8");
const workflow = readFileSync(".github/workflows/render-math-videos.yml", "utf8");
const page = readFileSync("src/routes/math-videos.tsx", "utf8");

const exported = JSON.parse(
  execFileSync("python3", ["scripts/math_videos/export_manifest.py"], { encoding: "utf8" }),
);
assert.deepEqual(
  catalogData,
  exported,
  "src/lib/math-videos-data.json is out of date. Run python3 scripts/math_videos/export_manifest.py --output src/lib/math-videos-data.json",
);

assert.equal(catalogData.length, 30, "The video library must contain all 30 roadmap lessons");
const ids = new Set(catalogData.map((lesson) => lesson.id));
assert.equal(ids.size, 30, "Lesson ids must be unique");

for (const lesson of catalogData) {
  assert.ok(lesson.id && lesson.area && lesson.tags.length, `Incomplete lesson ${lesson.id}`);
  for (const language of ["hy", "en", "ru"]) {
    assert.ok(lesson.title[language], `Missing ${language} title for ${lesson.id}`);
    assert.ok(lesson.description[language], `Missing ${language} description for ${lesson.id}`);
    assert.ok(lesson.topic[language], `Missing ${language} topic for ${lesson.id}`);
  }
}
assert.ok(ids.has("quadratic-equation"), "Keep the published quadratic-equation asset id");

for (const language of ["hy", "en", "ru"]) {
  assert.ok(catalog.includes("`${seed.id}-" + language + ".mp4`"),
    `Missing ${language} video filename rule in lesson catalog`);
}
assert.ok(catalog.includes("/releases/download/math-video-assets"));
assert.ok(catalog.includes("/math-videos/"));
assert.ok(catalog.includes("/math-videos-posters/"));
for (const lesson of catalogData) {
  for (const language of ["hy", "en", "ru"]) {
    const stem = `${lesson.id}-${language}`;
    assert.ok(existsSync(`public/math-videos/${stem}.mp4`), `Missing public video ${stem}.mp4`);
    assert.ok(existsSync(`public/math-videos-posters/${stem}.jpg`), `Missing poster ${stem}.jpg`);
  }
}
assert.ok(scene.includes("class MathLessonScene"));
assert.ok(scene.includes("MATH_VIDEO_LESSON_ID"));
assert.ok(scene.includes("LESSONS_BY_ID"));
assert.ok(scene.includes("MathTex"));
assert.ok(page.includes("lesson.files[lang]"));
assert.ok(page.includes("onLoadedMetadata"));
assert.ok(page.includes("poster={posterUrl}"));
assert.ok(page.includes("getMathVideoFallbackUrl"));
assert.ok(workflow.includes("fonts-noto-core"));
assert.ok(workflow.includes("select_streams a:0"));
assert.ok(workflow.includes("actions/upload-artifact@v4"));
assert.ok(workflow.includes("gh release upload"));
assert.ok(workflow.includes("contents: write"));
assert.ok(workflow.includes("python -m unittest discover"));
assert.ok(workflow.includes("scripts/math_videos/render.py --list"));
assert.ok(workflow.includes("for lesson in ${{ matrix.lessons }}"));
assert.ok(workflow.includes("pattern: shtemarm-math-videos-*"));
assert.ok(workflow.includes("public/math-videos/*.mp4"));
assert.ok(workflow.includes("fail-fast: false"));
assert.ok(!/SUPABASE/i.test(workflow));
assert.ok(!/service_role|SERVICE_ROLE_KEY|SUPABASE/i.test(catalog));

assert.ok(workflow.includes("AZURE_SPEECH_KEY"));
assert.ok(workflow.includes("AZURE_SPEECH_REGION"));
assert.ok(workflow.includes("steps.render_videos.outputs.rendered"));

console.log("Math video catalog, 30-lesson manifest, localized scenes, player wiring, and workflow checks passed.");
