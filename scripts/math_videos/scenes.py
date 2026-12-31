"""Original Manim scene that renders every Shtemarm math lesson from the manifest."""
import os

from manim import (
    Axes, BLUE, Create, Dot, FadeIn, FadeOut, GREEN, MathTex, Scene, Text, VGroup,
    Write, YELLOW, DOWN, LEFT, RIGHT, UP, UR, config,
)

from lessons import LESSONS_BY_ID, LANGUAGES

config.background_color = "#101b26"

EXAMPLE_WORDS = ("օրինակ", "example", "пример")


def _font(language: str) -> str:
    return "Noto Sans Armenian" if language == "hy" else "Noto Sans"


def _fit(text, width: float, max_height: float | None = None):
    text.scale_to_fit_width(width)
    if max_height is not None and text.height > max_height:
        text.scale_to_fit_height(max_height)
    return text


def _wrap(text: str, limit: int = 64) -> str:
    """Split long narration into readable lines so the caption keeps a clear size."""
    lines: list[str] = []
    current = ""
    for word in text.split():
        if current and len(current) + 1 + len(word) > limit:
            lines.append(current)
            current = word
        else:
            current = word if not current else f"{current} {word}"
    if current:
        lines.append(current)
    return "\n".join(lines[:4])


def _is_example(head: str) -> bool:
    lowered = head.lower()
    return any(word in lowered for word in EXAMPLE_WORDS)


def _graph_preset(axes: Axes, name: str):
    if name == "parabola":
        return axes.plot(lambda x: x**2 - 4, x_range=[-2.6, 2.6], color=BLUE, stroke_width=4)
    if name == "line":
        return axes.plot(lambda x: 2 * x + 1, x_range=[-2.8, 2.8], color=BLUE, stroke_width=4)
    if name == "absolute":
        return axes.plot(lambda x: abs(x) - 2, x_range=[-3.4, 3.4], color=BLUE, stroke_width=4)
    if name == "exp":
        return axes.plot(lambda x: 2**x, x_range=[-3, 3], color=BLUE, stroke_width=4)
    if name == "log":
        return axes.plot(lambda x: __import__("math").log(x), x_range=[0.08, 5], color=BLUE, stroke_width=4)
    if name == "sin":
        return axes.plot(lambda x: __import__("math").sin(x), x_range=[-6.5, 6.5], color=BLUE, stroke_width=4)
    if name == "sqrt":
        return axes.plot(lambda x: __import__("math").sqrt(x), x_range=[0, 6], color=BLUE, stroke_width=4)
    return None


class MathLessonScene(Scene):
    """Renders one localized lesson: title, animated steps, summary."""

    def construct(self):
        lesson_id = os.environ.get("MATH_VIDEO_LESSON_ID", "quadratic-equation")
        language = os.environ.get("MATH_VIDEO_LANGUAGE", "hy")
        if lesson_id not in LESSONS_BY_ID:
            raise ValueError(f"Unknown math lesson id: {lesson_id}")
        if language not in LANGUAGES:
            raise ValueError(f"Unsupported math video language: {language}")
        lesson = LESSONS_BY_ID[lesson_id]
        font = _font(language)
        target = float(os.environ.get("MATH_VIDEO_TARGET_DURATION", "60"))
        steps = lesson["steps"]
        # Animation time is roughly 2.5s for the title, 2.6s per step and 2.5s for
        # the summary. Spread the remaining narration time across the scene pauses.
        animations = 5.5 + 2.6 * len(steps)
        pause = max(2.0, (target * 1.03 - animations) / (len(steps) + 2))

        topic = _fit(Text(lesson["topic"][language], font=font, font_size=26, color=YELLOW), 10.0)
        title = _fit(Text(lesson["title"][language], font=font, font_size=46), 11.8, 2.4)
        brand = Text("Shtemarm", font="Noto Sans", font_size=22, color=BLUE)
        group = VGroup(topic, title, brand).arrange(DOWN, buff=0.45).move_to(UP * 0.1)
        self.play(FadeIn(topic), Write(title), FadeIn(brand))
        self.wait(pause)
        self.play(FadeOut(group))

        header = Text(lesson["title"][language], font=font, font_size=20, color="#9fb3c8")
        _fit(header, 10.6)
        header.to_edge(UP, buff=0.3)

        for index, step in enumerate(steps):
            example = _is_example(step["head"][language])
            heading = Text(step["head"][language], font=font, font_size=32, color=GREEN if example else YELLOW)
            _fit(heading, 11.0, 1.0)
            heading.next_to(header, DOWN, buff=0.35)

            counter = Text(f"{index + 1} / {len(steps)}", font="Noto Sans", font_size=20, color="#9fb3c8")
            counter.to_corner(UR, buff=0.3)

            formulas = VGroup(*[MathTex(tex, font_size=44) for tex in step["math"]])
            formulas.arrange(DOWN, buff=0.3, aligned_edge=LEFT)
            has_graph = lesson["graph"] and index == lesson["graph_step"] - 1
            if has_graph:
                formulas.move_to(LEFT * 2.9 + DOWN * 0.15)
                formulas.scale_to_fit_width(5.6)
                if formulas.height > 2.9:
                    formulas.scale_to_fit_height(2.9)
            else:
                formulas.move_to(DOWN * 0.2)
                formulas.scale_to_fit_width(10.6)
                if formulas.height > 2.9:
                    formulas.scale_to_fit_height(2.9)

            caption = Text(_wrap(step["say"][language]), font=font, font_size=26, line_spacing=1.15)
            _fit(caption, 11.8, 2.1)
            caption.to_edge(DOWN, buff=0.4)

            elements = VGroup(header, heading, counter, formulas, caption)
            self.play(FadeIn(header), FadeIn(counter), FadeIn(heading))

            if has_graph:
                preset = lesson["graph"]
                ranges = {
                    "parabola": ([-3, 3, 1], [-5, 5, 1], True),
                    "line": ([-4, 4, 1], [-6, 9, 3], True),
                    "absolute": ([-4, 4, 1], [-3, 3, 1], True),
                    "exp": ([-3, 3, 1], [-1, 8, 2], True),
                    "log": ([0, 5, 1], [-3, 3, 1], True),
                    "sin": ([-7, 7, 1], [-2, 2, 1], False),
                    "sqrt": ([0, 6, 1], [-1, 4, 1], True),
                }
                x_range, y_range, show_numbers = ranges.get(preset, ([-4, 4, 1], [-4, 4, 1], False))
                axes = Axes(x_range=x_range, y_range=y_range, x_length=4.8, y_length=3.2,
                            axis_config={"include_numbers": show_numbers, "font_size": 16}, tips=False)
                curve = _graph_preset(axes, preset)
                marks = []
                if preset == "parabola":
                    marks = [Dot(axes.c2p(-2, 0), color=YELLOW), Dot(axes.c2p(2, 0), color=YELLOW)]
                graph_group = VGroup(axes, curve, *marks).move_to(RIGHT * 3.5 + DOWN * 0.1)
                self.play(FadeIn(axes), Create(curve))
                if marks:
                    self.play(*[FadeIn(mark) for mark in marks])
                self.play(Write(formulas), FadeIn(caption))
                self.wait(pause)
                self.play(FadeOut(elements), FadeOut(graph_group))
            else:
                self.play(Write(formulas), FadeIn(caption))
                self.wait(pause)
                self.play(FadeOut(elements))

        answer = MathTex(lesson["summary_math"], font_size=52, color=YELLOW)
        _fit(answer, 10.5)
        answer.move_to(UP * 0.8)
        summary = Text(_wrap(lesson["summary"][language]), font=font, font_size=28, line_spacing=1.15)
        _fit(summary, 11.6, 2.2)
        summary.next_to(answer, DOWN, buff=0.5)
        self.play(Write(answer), FadeIn(summary))
        self.wait(pause)
        self.play(FadeOut(answer), FadeOut(summary))
