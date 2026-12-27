"""Render curated Shtemarm math lessons with localized narration."""
from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

from gtts import gTTS

NARRATION = {
    "hy": (
        "Այսօր կուսումնասիրենք քառակուսային հավասարման արմատները։ "
        "Դիտարկենք x քառակուսի մինուս չորսը հավասար է զրոյի։ "
        "Գրաֆիկը պարաբոլ է։ Արմատները գրաֆիկի և x առանցքի հատման կետերի "
        "աբսցիսներն են։ Վերլուծելով ձախ մասը արտադրիչների՝ ստանում ենք "
        "x մինուս երկու՝ բազմապատկած x գումարած երկու, հավասար է զրոյի։ "
        "Ուրեմն լուծումներն են մինուս երկու և երկու։"
    ),
    "en": (
        "In this lesson, we will find the roots of a quadratic equation. "
        "Consider x squared minus four equals zero. The graph of y equals "
        "x squared minus four is a parabola. Its roots are the points where "
        "the graph crosses the x axis. We can also factor the expression: "
        "x minus two, multiplied by x plus two, equals zero. A product is "
        "zero when at least one factor is zero. Therefore x equals two or "
        "x equals minus two. The two solutions are minus two and two."
    ),
    "ru": (
        "Сегодня мы изучим корни квадратного уравнения. Рассмотрим уравнение "
        "икс в квадрате минус четыре равно нулю. График функции игрек равно "
        "икс в квадрате минус четыре — парабола. Корни — это абсциссы точек "
        "пересечения графика с осью икс. Разложим выражение на множители: "
        "икс минус два умножить на икс плюс два равно нулю. Произведение "
        "равно нулю, если хотя бы один множитель равен нулю. Значит, икс "
        "равен двум или минус двум. Ответ: минус два и два."
    ),
}

GTTS_LANGUAGE = {"hy": "hy", "en": "en", "ru": "ru"}


class RenderError(RuntimeError):
    pass


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        check=True, capture_output=True, text=True,
    )
    return float(result.stdout.strip())


def render(output_dir: Path, language: str, quality: str = "m") -> Path:
    """Render one locale variant with matching on-screen text and narration."""
    output_dir.mkdir(parents=True, exist_ok=True)
    work_dir = output_dir / f".manim-{language}"
    work_dir.mkdir(parents=True, exist_ok=True)
    stem = f"quadratic-equation-{language}"
    silent_video = work_dir / f"{stem}-silent.mp4"
    narration = work_dir / f"{stem}.mp3"
    destination = output_dir / f"{stem}.mp4"

    gTTS(text=NARRATION[language], lang=GTTS_LANGUAGE[language], slow=False).save(str(narration))

    environment = os.environ.copy()
    environment["MATH_VIDEO_LANGUAGE"] = language
    command = [
        sys.executable, "-m", "manim", f"-q{quality}", "-r", "1280,720",
        "--format", "mp4", "--media_dir", str(work_dir),
        str(Path(__file__).with_name("scenes.py")), "QuadraticEquationLesson",
        "-o", f"{stem}-silent",
    ]
    subprocess.run(command, check=True, env=environment)
    matches = list(work_dir.rglob(f"{stem}-silent.mp4"))
    if not matches:
        raise RenderError(f"Manim did not produce the {language} lesson video")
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
    parser.add_argument("--language", choices=("hy", "en", "ru"), default=None)
    args = parser.parse_args()
    languages = [args.language] if args.language else ["hy", "en", "ru"]
    for language in languages:
        result = render(args.output_dir, language, args.quality)
        print(f"Rendered {language} lesson: {result} ({result.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
