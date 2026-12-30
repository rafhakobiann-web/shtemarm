"""Shared helpers for Shtemarm math-video lesson definitions."""


def t(hy: str, en: str, ru: str) -> dict:
    return {"hy": hy, "en": en, "ru": ru}


def s(head: dict, math: list, say: dict) -> dict:
    return {"head": head, "math": math, "say": say}


def lesson(
    lesson_id: str,
    area: str,
    level: str,
    tags: list,
    topic: dict,
    title: dict,
    intro: dict,
    steps: list,
    summary: dict,
    summary_math: str,
    graph: str | None = None,
    graph_step: int = 1,
) -> dict:
    return {
        "id": lesson_id,
        "area": area,
        "level": level,
        "tags": tags,
        "topic": topic,
        "title": title,
        "intro": intro,
        "steps": steps,
        "summary": summary,
        "summary_math": summary_math,
        "graph": graph,
        "graph_step": graph_step,
    }
