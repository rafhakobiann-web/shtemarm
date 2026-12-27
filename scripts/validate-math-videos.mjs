import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

// This script checks cross-file product wiring only. Renderer behavior belongs
// in Python unit tests; matching implementation source text here is brittle.
const catalog = readFileSync("src/lib/math-videos.ts", "utf8");
const scene = readFileSync("scripts/math_videos/scenes.py", "utf8");
const workflow = readFileSync(".github/workflows/render-math-videos.yml", "utf8");
const page = readFileSync("src/routes/math-videos.tsx", "utf8");

for (const language of ["hy", "en", "ru"]) {
  assert.match(catalog, new RegExp(language + ': "quadratic-equation-' + language + '\\.mp4"'),
    `Missing ${language} video asset in lesson catalog`);
  assert.match(scene, new RegExp('"' + language + '":'),
    `Missing ${language} scene localization`);
  assert.match(workflow, /quadratic-equation-\\$\\{language\\}\\.mp4/,
    "Workflow must validate every localized MP4");
}

assert.match(catalog, /Roots of a quadratic equation/);
assert.match(catalog, /releases\\/download\\/math-video-assets/);
assert.match(scene, /class QuadraticEquationLesson/);
assert.match(scene, /x\\^2 - 4 = 0/);
assert.match(scene, /x_1=-2/);
assert.match(scene, /x_2=2/);
assert.match(page, /lesson\\.files\\[lang\\]/);
assert.match(page, /onLoadedMetadata/);
assert.match(workflow, /fonts-noto-core/);
assert.match(workflow, /select_streams a:0/);
assert.match(workflow, /actions\\/upload-artifact@v4/);
assert.match(workflow, /gh release upload/);
assert.match(workflow, /contents: write/);
assert.match(workflow, /python -m unittest discover/);
assert.doesNotMatch(workflow, /SUPABASE|supabase/i);
assert.doesNotMatch(catalog, /service_role|SERVICE_ROLE_KEY|SUPABASE/i);

console.log("Math video catalog, localized scenes, player wiring, and workflow checks passed.");
