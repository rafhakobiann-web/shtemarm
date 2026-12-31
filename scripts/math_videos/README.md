# Shtemarm math-video renderer

This folder contains original Manim scenes and the complete 30-lesson math curriculum. Every lesson has Armenian, English, and Russian on-screen text and narration, so the full library is 90 MP4 files.

## Lesson library

The 30 lessons follow `docs/MATH_VIDEO_LIBRARY_ROADMAP.md`. Each lesson has:

- a localized title, topic, intro, animated steps with a worked example, and a summary;
- Manim LaTeX formulas, plus a graph on selected lessons;
- localized narration generated with Azure Speech using a dedicated neural voice per language (`hy-AM-AnahitNeural` for Armenian), a slower rate, and short pauses between sentences;
- Armenian narration writes every math symbol and Latin variable as an Armenian word (for example `x` becomes «իքս», `π` becomes «պի»), so the voice reads it clearly.

Lesson definitions live in `lessons_core.py` (lessons 1–10), `lessons_algebra.py` (lessons 11–20), and `lessons_advanced.py` (lessons 21–30). `lessons.py` collects them, builds the narration text, and exports the website catalogue manifest. `scenes.py` contains the shared `MathLessonScene`, which renders any lesson from the manifest.

## Render locally

Use Python 3.11 or 3.12 and install the Manim system dependencies (FFmpeg, Noto fonts, and a LaTeX distribution). Then run:

```bash
python -m pip install -r scripts/math_videos/requirements.txt
export AZURE_SPEECH_KEY="..."
export AZURE_SPEECH_REGION="..."
python scripts/math_videos/render.py --output-dir public/math-videos
```

Useful options:

```bash
python scripts/math_videos/render.py --list
python scripts/math_videos/render.py --lesson quadratic-equation --language hy
python scripts/math_videos/render.py --quality l --lesson linear-equations --language en
```

Each lesson renders to `public/math-videos/<lesson-id>-<language>.mp4`. `render.py` generates the narration, renders the Manim scene for the narration duration, checks that the animation is not shorter than the voice track, and muxes the final MP4 with FFmpeg.

## Automated rendering and publishing

The `Render math video lessons` GitHub Actions workflow validates the catalogue and manifest, runs the Python tests, renders all 30 lessons in all three languages, verifies all 90 MP4 files contain video and audio streams, and uploads them as a workflow artifact. A separate write-scoped job publishes every MP4 to the public GitHub Release tagged `math-video-assets`. Rendering requires the `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` repository secrets.

The app reads videos from:

`https://github.com/rafhakobiann-web/shtemarm/releases/download/math-video-assets/{filename}`

No Supabase project, storage migration, service-role key, or third-party storage credentials are required.

## Changing lessons or adding new ones

1. Edit the lesson definitions in the three `lessons_*.py` files. Keep all three languages complete.
2. Run `python3 scripts/math_videos/export_manifest.py --output src/lib/math-videos-data.json` to update the website catalogue data.
3. Run `python3 -m unittest discover -s scripts/math_videos -p "test_*.py" -v` and `bun run validate:math-videos`.
4. Review the mathematics and the Armenian, English, and Russian narration before publishing new videos.
