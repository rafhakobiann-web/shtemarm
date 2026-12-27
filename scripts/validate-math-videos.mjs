import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

// Check cross-file product wiring here. Renderer behavior is covered by
// Python unit tests, not by matching implementation source text.
const catalog = readFileSync("src/lib/math-videos.ts", "utf8");
const scene = readFileSync("scripts/math_videos/scenes.py", "utf8");
const workflow = readFileSync(".github/workflows/render-math-videos.yml", "utf8");
const page = readFileSync("src/routes/math-videos.tsx", "utf8");

for (const language of ["hy", "en", "ru"]) {
  assert.ok(catalog.includes(`${language}: "quadratic-equation-${language}.mp4"`),
    `Missing ${language} video asset in lesson catalog`);
  assert.ok(scene.includes(`"${language}":`),
    `Missing ${language} scene localization`);
}
assert.ok(workflow.includes('quadratic-equation-${language}.mp4'),
  "Workflow must validate every localized MP4");
assert.ok(catalog.includes("Roots of a quadratic equation"));
assert.ok(catalog.includes("/releases/download/math-video-assets"));
assert.ok(scene.includes("class QuadraticEquationLesson"));
assert.ok(scene.includes("x^2 - 4 = 0"));
assert.ok(scene.includes("x_1=-2"));
assert.ok(scene.includes("x_2=2"));
assert.ok(page.includes("lesson.files[lang]"));
assert.ok(page.includes("onLoadedMetadata"));
assert.ok(workflow.includes("fonts-noto-core"));
assert.ok(workflow.includes("select_streams a:0"));
assert.ok(workflow.includes("actions/upload-artifact@v4"));
assert.ok(workflow.includes("gh release upload"));
assert.ok(workflow.includes("contents: write"));
assert.ok(workflow.includes("python -m unittest discover"));
assert.ok(!/SUPABASE/i.test(workflow));
assert.ok(!/service_role|SERVICE_ROLE_KEY|SUPABASE/i.test(catalog));

console.log("Math video catalog, localized scenes, player wiring, and workflow checks passed.");

assert.ok(workflow.includes("AZURE_SPEECH_KEY"));
assert.ok(workflow.includes("AZURE_SPEECH_REGION"));
assert.ok(workflow.includes("steps.render_videos.outputs.rendered"));
