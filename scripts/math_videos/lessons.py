"""Manifest of all 30 Shtemarm math-video lessons in Armenian, English, and Russian."""
from __future__ import annotations

import importlib.util
import re
import sys
from pathlib import Path

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import lessons_core  # noqa: E402
import lessons_algebra  # noqa: E402
import lessons_advanced  # noqa: E402

LANGUAGES = ("hy", "en", "ru")

# Mathematical symbols and lone Latin letters in the Armenian scripts must be read
# as Armenian words, otherwise the Armenian neural voice spells or skips them.
_ARMENIAN_PHRASES = (
    ("π/2", "պի բաժանած երկուսի"),
    ("π/6", "պի բաժանած վեցի"),
    ("π/4", "պի բաժանած չորսի"),
    ("|x|", "իքսի մոդուլ"),
    ("π", "պի"),
    ("±", "պլյուս մինուս"),
    ("√", "արմատ"),
    ("%", "տոկոս"),
)
_ARMENIAN_LETTERS = {
    "x": "իքս", "y": "իգրեկ", "z": "զետ",
    "a": "ա", "b": "բե", "c": "ցե", "d": "դե",
    "f": "էֆ", "p": "պե",
    "n": "էն", "k": "կա", "q": "քյու", "m": "էմ", "r": "էր", "h": "հաշ",
    "P": "պե", "S": "էս", "V": "վե", "A": "ա", "C": "ցե", "T": "տե",
}


def armenian_spoken(text: str) -> str:
    for symbol, spoken in _ARMENIAN_PHRASES:
        text = text.replace(symbol, spoken)
    return re.sub(
        r"(?<![A-Za-z])([A-Za-z])(?![A-Za-z])",
        lambda match: _ARMENIAN_LETTERS.get(match.group(1), match.group(1)),
        text,
    )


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
    text = " ".join(part.strip() for part in parts if part.strip())
    return armenian_spoken(text) if language == "hy" else text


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
