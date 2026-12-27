"""Original Manim scenes used by the Shtemarm math-video library."""
import os

from manim import (
    Axes, Create, Dot, FadeIn, FadeOut, MathTex, Scene, Text,
    TransformMatchingTex, Write, BLUE, DOWN, UP, YELLOW,
)

COPY = {
    "hy": {
        "title": "Քառակուսային հավասարման արմատները",
        "opening": "Գտնենք հավասարման արմատները",
        "caption": "Արմատները x առանցքի հետ հատման կետերն են",
        "factor": "Վերլուծենք արտադրիչների",
    },
    "en": {
        "title": "Roots of a quadratic equation",
        "opening": "Let's find the roots of the equation",
        "caption": "Roots are the x-intercepts of the graph",
        "factor": "Factor the expression",
    },
    "ru": {
        "title": "Корни квадратного уравнения",
        "opening": "Найдём корни уравнения",
        "caption": "Корни — точки пересечения с осью x",
        "factor": "Разложим выражение на множители",
    },
}


class QuadraticEquationLesson(Scene):
    """A localized visual lesson connecting roots to a parabola's x-intercepts."""

    def construct(self):
        language = os.environ.get("MATH_VIDEO_LANGUAGE", "hy")
        if language not in COPY:
            raise ValueError(f"Unsupported math video language: {language}")
        copy = COPY[language]
        font = "Noto Sans Armenian" if language == "hy" else "Noto Sans"

        title = Text(copy["title"], font=font, font_size=32).scale_to_fit_width(11.5)
        title.to_edge(UP)
        equation = MathTex(r"x^2 - 4 = 0", font_size=52)
        equation.next_to(title, DOWN, buff=0.4)

        opening = Text(copy["opening"], font=font, font_size=25)
        opening.next_to(equation, DOWN, buff=0.28)
        self.play(Write(title), Write(equation), FadeIn(opening))
        self.wait(1.5)
        self.play(FadeOut(opening))

        axes = Axes(
            x_range=[-3, 3, 1], y_range=[-5, 5, 1],
            x_length=8, y_length=4.2,
            axis_config={"include_numbers": True, "font_size": 22},
            tips=False,
        )
        axes.shift(DOWN * 0.65)
        curve = axes.plot(lambda x: x**2 - 4, x_range=[-2.5, 2.5], color=BLUE, stroke_width=5)
        roots = [
            Dot(axes.c2p(-2, 0), color=YELLOW, radius=0.09),
            Dot(axes.c2p(2, 0), color=YELLOW, radius=0.09),
        ]
        root_labels = [
            MathTex("x_1=-2", font_size=30).next_to(roots[0], DOWN, buff=0.22),
            MathTex("x_2=2", font_size=30).next_to(roots[1], DOWN, buff=0.22),
        ]
        graph_caption = Text(copy["caption"], font=font, font_size=22).scale_to_fit_width(11.5)
        graph_caption.to_edge(DOWN)
        self.play(FadeIn(axes), Create(curve))
        self.play(*[FadeIn(root) for root in roots])
        self.play(*[Write(label) for label in root_labels], FadeIn(graph_caption))
        self.wait(2)
        self.play(FadeOut(graph_caption))

        factored = MathTex("(x-2)(x+2)=0", font_size=46)
        factored.move_to(equation)
        factor_caption = Text(copy["factor"], font=font, font_size=25)
        factor_caption.next_to(factored, DOWN, buff=0.28)
        self.play(TransformMatchingTex(equation, factored), FadeIn(factor_caption))
        self.wait(2)

        answer = MathTex(r"x=\pm 2", font_size=54, color=YELLOW)
        answer.next_to(factored, DOWN, buff=0.75)
        self.play(FadeOut(factor_caption), Write(answer))
        self.wait(2)
