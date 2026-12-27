# Shtemarm math-video renderer

This folder contains original Manim scenes for Shtemarm's mathematical explainer videos. Armenian is the primary language for the first lesson.

## Render locally

Use Python 3.11 or 3.12, install the system dependencies required by Manim (FFmpeg, Noto fonts, and a LaTeX distribution), then run:

```bash
python -m pip install -r scripts/math_videos/requirements.txt
python scripts/math_videos/render.py --output-dir public/math-videos
```

The first lesson renders to `public/math-videos/quadratic-equation.mp4`. It includes Armenian on-screen text and synthesized Armenian narration. The renderer uses gTTS and therefore needs internet access while generating speech.

## Automated rendering and publishing

The `Render math video lessons` GitHub Actions workflow builds the website, renders the lesson, verifies that the MP4 contains both video and audio streams, and saves it as a workflow artifact. A separate write-scoped job publishes the MP4 to the public GitHub Release tagged `math-video-assets`.

The app reads videos from:

`https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets/{filename}`

No Supabase project, storage migration, service-role key, or third-party storage credentials are required.

## Adding a lesson

1. Write and review the Armenian explanation before rendering.
2. Add a deterministic Manim `Scene` in `scenes.py`, using the installed Noto Sans Armenian font for Armenian text.
3. Add its Armenian, English, and Russian metadata and exact output filename to `src/lib/math-videos.ts`.
4. Add the narration text and render/mux logic for the lesson.
5. Check the mathematics and have a teacher review the language and spoken explanation before publishing.
