# Shtemarm math-video renderer

This folder contains the source scenes for original mathematical explainer videos.

## Render locally

Use Python 3.11 or 3.12, install the system dependencies required by Manim (FFmpeg and a LaTeX distribution), then run:

```bash
python -m pip install -r scripts/math_videos/requirements.txt
python scripts/math_videos/render.py --output-dir public/math-videos
```

The first lesson renders to `public/math-videos/quadratic-equation.mp4`.

## Automated rendering and publishing

The `Render math video lessons` GitHub Actions workflow renders the lesson, validates the MP4, and saves it as a workflow artifact. When run manually with **Run workflow**, a separate write-scoped job publishes the MP4 to the public GitHub Release tagged `math-video-assets`.

The app reads videos from:

`https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets/{filename}`

No Supabase project, storage migration, service-role key, or third-party storage credentials are required. The publishing job receives write permission only on manual runs; pull-request rendering remains read-only.

## Adding a lesson

1. Add a deterministic Manim `Scene` in `scenes.py`.
2. Add its metadata and exact output filename to `src/lib/math-videos.ts`.
3. Extend `render.py` to render the scene to that filename.
4. Add a test/example that checks the mathematical result and have a teacher review the explanation before publishing.
