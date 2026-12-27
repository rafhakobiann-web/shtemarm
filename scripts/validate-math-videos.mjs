import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const catalog = readFileSync("src/lib/math-videos.ts", "utf8");
const scene = readFileSync("scripts/math_videos/scenes.py", "utf8");
const renderer = readFileSync("scripts/math_videos/render.py", "utf8");
const workflow = readFileSync(".github/workflows/render-math-videos.yml", "utf8");
const migration = readFileSync("supabase/migrations/20261227090000_math_video_storage.sql", "utf8");

assert.match(catalog, /quadratic-equation/);
assert.match(catalog, /Roots of a quadratic equation/);
assert.match(scene, /class QuadraticEquationLesson/);
assert.match(scene, /x\^2 - 4 = 0/);
assert.match(scene, /x_1=-2/);
assert.match(scene, /x_2=2/);
assert.match(renderer, /quadratic-equation\.mp4/);
assert.match(workflow, /actions\/upload-artifact@v4/);
assert.match(workflow, /SUPABASE_SERVICE_ROLE_KEY/);
assert.match(migration, /Public can read math lesson videos/);
assert.doesNotMatch(catalog, /service_role|SERVICE_ROLE_KEY/);

console.log("Math video catalog, Manim scene, renderer, workflow, and storage policy checks passed.");
