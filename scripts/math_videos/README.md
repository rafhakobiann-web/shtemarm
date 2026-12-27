# Shtemarm math-video renderer

This folder contains the source scenes for original mathematical explainer videos.

## Render locally

Use Python 3.11 or 3.12, install the system dependencies required by Manim (FFmpeg and a LaTeX distribution), then run:

```bash
python -m pip install -r scripts/math_videos/requirements.txt
python scripts/math_videos/render.py --output-dir public/math-videos
```

The first lesson renders to `public/math-videos/quadratic-equation.mp4`. The React library reads that lesson from the public Supabase Storage bucket when `VITE_MATH_VIDEO_BASE_URL` or `VITE_SUPABASE_URL` is configured.

## Automated rendering

The `Render math video lessons` GitHub Actions workflow renders the lesson and uploads it as a build artifact. If the repository has the `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` Actions secrets and the `math-videos` bucket migration has been applied, the workflow also uploads the MP4 to the public bucket.

Never expose the service-role key in a `VITE_*` variable or browser code. The browser only reads from the public bucket.

## Adding a lesson

1. Add a deterministic Manim `Scene` in `scenes.py`.
2. Add its metadata and exact output filename to `src/lib/math-videos.ts`.
3. Extend `render.py` to render the scene to that filename.
4. Add a test/example that checks the mathematical result and have a teacher review the explanation before publishing.
