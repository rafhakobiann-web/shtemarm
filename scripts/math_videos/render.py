"""Render curated Shtemarm math lessons with Manim and Armenian narration."""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

from gtts import gTTS


NARRATION_HY = (
    "Այսօր կուսումնասիրենք քառակուսային հավասարման արմատները։ "
    "Դիտարկենք x քառակուսի մինուս չորսը հավասար է զրոյի։ "
    "Գրաֆիկը պարաբոլ է։ Արմատները գրաֆիկի և x առանցքի հատման կետերի "
    "աբսցիսներն են։ Վերլուծելով ձախ մասը արտադրիչների՝ ստանում ենք "
    "x մինուս երկու՝ բազմապատկած x գումարած երկու, հավասար է զրոյի։ "
    "Ուրեմն լուծումներն են մինուս երկու և երկու։"
)


class RenderError(RuntimeError):
    pass


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(result.stdout.strip())


def render(output_dir: Path, quality: str = "m") -> Path:
    """Render the lesson, synthesize Armenian speech, and mux both into an MP4."""
    output_dir.mkdir(parents=True, exist_ok=True)
    work_dir = output_dir / ".manim"
    work_dir.mkdir(parents=True, exist_ok=True)
    silent_video = work_dir / "quadratic-equation-silent.mp4"
    narration = work_dir / "quadratic-equation-hy.mp3"
    destination = output_dir / "quadratic-equation.mp4"

    gTTS(text=NARRATION_HY, lang="hy", slow=False).save(str(narration))

    command = [
        sys.executable, "-m", "manim", f"-q{quality}", "-r", "1280,720",
        "--format", "mp4", "--media_dir", str(work_dir),
        str(Path(__file__).with_name("scenes.py")), "QuadraticEquationLesson",
        "-o", "quadratic-equation-silent",
    ]
    subprocess.run(command, check=True)
    matches = list(work_dir.rglob("quadratic-equation-silent.mp4"))
    if not matches:
        raise RenderError("Manim completed but did not produce the lesson MP4")
    rendered_video = matches[0]

    video_duration = probe_duration(rendered_video)
    audio_duration = probe_duration(narration)
    video_pad = max(0.0, audio_duration - video_duration) + 0.15
    audio_pad = max(0.0, video_duration - audio_duration) + 0.15

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(rendered_video), "-i", str(narration),
            "-vf", f"tpad=stop_mode=clone:stop_duration={video_pad:.3f}",
            "-af", f"apad=pad_dur={audio_pad:.3f}",
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "libx264", "-preset", "medium", "-crf", "21",
            "-c:a", "aac", "-b:a", "128k", "-shortest",
            "-movflags", "+faststart", str(destination),
        ],
        check=True,
    )
    shutil.rmtree(work_dir, ignore_errors=True)
    return destination


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("public/math-videos"))
    parser.add_argument("--quality", choices=("l", "m", "h"), default="m")
    args = parser.parse_args()
    result = render(args.output_dir, args.quality)
    print(f"Rendered Armenian lesson with narration: {result} ({result.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
