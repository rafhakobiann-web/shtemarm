"""Manifest of all 30 Shtemarm math-video lessons in Armenian, English, and Russian."""
from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import lessons_core  # noqa: E402
import lessons_algebra  # noqa: E402
import lessons_advanced  # noqa: E402

LANGUAGES = ("hy", "en", "ru")


def _build() -> list[dict]:
    lessons = lessons_core.build() + lessons_algebra.build() + lessons_advanced.build()
    ids = [lesson["id"] for lesson in lessons]
    if len(ids) != 30:
        raise ValueError(f"Expected 30 math lessons, found {len(ids)}")
    if len(set(ids)) != len(ids):
        raise ValueError("Math lesson ids must be unique")
    for lesson in lessons:
        for lang in LANGUAGES:
            for key in ("topic", "title", "intro", "summary"):
                if not lesson[key].get(lang):
                    raise ValueError(f"{lesson['id']} is missing {key}.{lang}")
            for index, step in enumerate(lesson["steps"], start=1):
                if not step["math"]:
                    raise ValueError(f"{lesson['id']} step {index} has no formula")
                if not step["head"].get(lang) or not step["say"].get(lang):
                    raise ValueError(f"{lesson['id']} step {index} is missing {lang} text")
    return lessons


LESSONS = _build()
LESSONS_BY_ID = {lesson["id"]: lesson for lesson in LESSONS}


def lesson_filename(lesson_id: str, language: str) -> str:
    return f"{lesson_id}-{language}.mp4"


def narration(lesson: dict, language: str) -> str:
    if language not in LANGUAGES:
        raise ValueError(f"Unsupported language: {language}")
    parts = [lesson["title"][language], lesson["intro"][language]]
    parts.extend(step["say"][language] for step in lesson["steps"])
    parts.append(lesson["summary"][language])
    return " ".join(part.strip() for part in parts if part.strip())


def catalog_manifest() -> list[dict]:
    return [
        {
            "id": lesson["id"],
            "area": lesson["area"],
            "level": lesson["level"],
            "tags": lesson["tags"],
            "topic": lesson["topic"],
            "title": lesson["title"],
            "description": lesson["intro"],
        }
        for lesson in LESSONS
    ]
