"""Render curated Shtemarm math lessons with Manim Community Edition."""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


class RenderError(RuntimeError):
    pass


def render(output_dir: Path, quality: str = "m") -> Path:
    """Render the first curated lesson and copy the MP4 to the public asset folder."""
    output_dir.mkdir(parents=True, exist_ok=True)
    media_dir = output_dir / ".manim"
    command = [
        sys.executable, "-m", "manim", f"-q{quality}", "-r", "1280,720",
        "--format", "mp4", "--media_dir", str(media_dir),
        str(Path(__file__).with_name("scenes.py")), "QuadraticEquationLesson",
        "-o", "quadratic-equation",
    ]
    subprocess.run(command, check=True)
    matches = list(media_dir.rglob("quadratic-equation.mp4"))
    if not matches:
        raise RenderError("Manim completed but did not produce quadratic-equation.mp4")
    destination = output_dir / "quadratic-equation.mp4"
    shutil.copy2(matches[0], destination)
    shutil.rmtree(media_dir, ignore_errors=True)
    return destination


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("public/math-videos"))
    parser.add_argument("--quality", choices=("l", "m", "h"), default="m")
    args = parser.parse_args()
    result = render(args.output_dir, args.quality)
    print(f"Rendered lesson: {result} ({result.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
