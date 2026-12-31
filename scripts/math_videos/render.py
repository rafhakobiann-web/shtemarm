"""Render all reviewed Shtemarm math lessons with localized narration."""
from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from xml.sax.saxutils import escape

from lessons import LANGUAGES, LESSONS, LESSONS_BY_ID, lesson_filename, narration

# Dedicated neural voices per language. The multilingual voice mispronounces some
# Armenian mathematical words, so Armenian uses its own hy-AM voice.
TTS_VOICE = {
    "hy": ("hy-AM", "hy-AM-AnahitNeural"),
    "en": ("en-US", "en-US-JennyNeural"),
    "ru": ("ru-RU", "ru-RU-SvetlanaNeural"),
}
# Slightly slower speech with short pauses between sentences keeps every word clear.
SPEECH_RATE = "-8%"
SENTENCE_BREAK = '<break time="320ms"/>'
AZURE_OUTPUT_FORMAT = "audio-24khz-160kbitrate-mono-mp3"


class RenderError(RuntimeError):
    pass


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(result.stdout.strip())


def build_ssml(text: str, language: str) -> str:
    locale, voice = TTS_VOICE[language]
    sentences = [part.strip() for part in re.split(r"(?<=[.!?։])\s+", text.strip()) if part.strip()]
    body = SENTENCE_BREAK.join(escape(part) for part in sentences) or escape(text)
    return (
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
        f'xml:lang="{locale}">'
        f'<voice name="{voice}">'
        f'<prosody rate="{SPEECH_RATE}">{body}</prosody>'
        '</voice></speak>'
    )


def synthesize_narration(text: str, language: str, destination: Path) -> str:
    """Synthesize localized narration with Azure Speech and bounded retries."""
    key = os.environ.get("AZURE_SPEECH_KEY", "").strip()
    region = os.environ.get("AZURE_SPEECH_REGION", "").strip()
    if not key or not region:
        raise RenderError(
            "Azure Speech is not configured. Add AZURE_SPEECH_KEY and "
            "AZURE_SPEECH_REGION as GitHub Actions secrets."
        )
    if language not in TTS_VOICE:
        raise RenderError(f"Unsupported narration language: {language}")

    locale, voice = TTS_VOICE[language]
    ssml = build_ssml(text, language)
    endpoint = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    request = urllib.request.Request(
        endpoint,
        data=ssml.encode("utf-8"),
        headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": AZURE_OUTPUT_FORMAT,
            "User-Agent": "Shtemarm-Math-Video-Renderer",
        },
        method="POST",
    )

    failures = []
    for attempt in range(1, 4):
        destination.unlink(missing_ok=True)
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                audio = response.read()
            if len(audio) < 1024:
                raise RenderError("Azure Speech returned an empty or invalid audio file")
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(audio)
            print(
                f"Generated {language} narration with Azure Speech "
                f"({voice} {locale}, attempt {attempt})",
                flush=True,
            )
            return voice
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:1000]
            failures.append(f"HTTP {error.code}: {detail}")
            # Authentication and configuration errors will not improve on retry.
            if error.code in (400, 401, 403, 404):
                break
        except (urllib.error.URLError, TimeoutError, OSError, RenderError) as error:
            failures.append(f"{type(error).__name__}: {error}")
        if attempt < 3:
            time.sleep(2**attempt)

    raise RenderError(
        f"Azure Speech could not generate {language} narration. "
        + " | ".join(failures)
    )


def render_lesson(output_dir: Path, lesson_id: str, language: str, quality: str = "m") -> Path:
    if lesson_id not in LESSONS_BY_ID:
        raise RenderError(f"Unknown math lesson id: {lesson_id}")
    if language not in LANGUAGES:
        raise RenderError(f"Unsupported math video language: {language}")
    lesson = LESSONS_BY_ID[lesson_id]
    output_dir.mkdir(parents=True, exist_ok=True)
    stem = lesson_filename(lesson_id, language).removesuffix(".mp4")
    work_dir = output_dir / f".manim-{lesson_id}-{language}"
    work_dir.mkdir(parents=True, exist_ok=True)
    narration_path = work_dir / f"{stem}.mp3"
    destination = output_dir / f"{stem}.mp4"
    silent_stem = f"{stem}-silent"

    synthesize_narration(narration(lesson, language), language, narration_path)
    audio_duration = probe_duration(narration_path)

    environment = os.environ.copy()
    environment["MATH_VIDEO_LESSON_ID"] = lesson_id
    environment["MATH_VIDEO_LANGUAGE"] = language
    environment["MATH_VIDEO_TARGET_DURATION"] = str(audio_duration)
    command = [
        sys.executable, "-m", "manim", f"-q{quality}", "-r", "1280,720",
        "--format", "mp4", "--media_dir", str(work_dir),
        str(Path(__file__).with_name("scenes.py")), "MathLessonScene",
        "-o", silent_stem,
    ]
    subprocess.run(command, check=True, env=environment)
    matches = list(work_dir.rglob(f"{silent_stem}.mp4"))
    if not matches:
        raise RenderError(f"Manim did not produce the {language} video for {lesson_id}")
    rendered_video = matches[0]
    video_duration = probe_duration(rendered_video)
    if video_duration < audio_duration * 0.94:
        raise RenderError(
            f"{lesson_id} {language} animation is too short ({video_duration:.1f}s) for "
            f"its narration ({audio_duration:.1f}s); refusing to freeze-frame pad it"
        )

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(rendered_video), "-i", str(narration_path),
            "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264",
            "-preset", "medium", "-crf", "21", "-c:a", "aac", "-b:a", "128k",
            "-shortest", "-movflags", "+faststart", str(destination),
        ],
        check=True,
    )
    shutil.rmtree(work_dir, ignore_errors=True)
    return destination


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("public/math-videos"))
    parser.add_argument("--quality", choices=("l", "m", "h"), default="m")
    parser.add_argument("--language", choices=LANGUAGES, default=None)
    parser.add_argument(
        "--lesson", action="append", default=None,
        help="Lesson id to render. Repeat the flag for several lessons. Default: all lessons.",
    )
    parser.add_argument("--list", action="store_true", help="Print all lesson ids and exit.")
    args = parser.parse_args()
    if args.list:
        for lesson in LESSONS:
            print(lesson["id"])
        return
    lesson_ids = args.lesson or [lesson["id"] for lesson in LESSONS]
    unknown = [lesson_id for lesson_id in lesson_ids if lesson_id not in LESSONS_BY_ID]
    if unknown:
        parser.error(f"Unknown lesson id(s): {', '.join(unknown)}")
    languages = [args.language] if args.language else list(LANGUAGES)
    for lesson_id in lesson_ids:
        for language in languages:
            result = render_lesson(args.output_dir, lesson_id, language, args.quality)
            print(f"Rendered {lesson_id} ({language}): {result} ({result.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    main()
