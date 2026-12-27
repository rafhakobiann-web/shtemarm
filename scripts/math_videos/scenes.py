"""Original animated Manim scenes for Shtemarm math lessons."""
import os

from manim import (
    Axes, Create, Dot, FadeIn, FadeOut, MathTex, Scene, Text,
    TransformMatchingTex, Write, BLUE, DOWN, LEFT, RIGHT, UP, YELLOW,
)

COPY = {
    "hy": {
        "title": "Քառակուսային հավասարման արմատները",
        "opening": "Գտնենք հավասարման արմատները",
        "caption": "Արմատները x առանցքի հետ հատման կետերն են",
        "factor": "Քառակուսիների տարբերություն",
        "rule": "Արտադրյալը զրո է, եթե գործոններից մեկը զրո է",
        "check": "Ստուգում ենք երկու արժեքներն էլ",
        "summary": "Պատասխան՝ x = ±2",
    },
    "en": {
        "title": "Roots of a quadratic equation",
        "opening": "Let's find the roots",
        "caption": "Roots are the x-intercepts",
        "factor": "Difference of squares",
        "rule": "A product is zero if one factor is zero",
        "check": "Check both values",
        "summary": "Answer: x = ±2",
    },
    "ru": {
        "title": "Корни квадратного уравнения",
        "opening": "Найдём корни уравнения",
        "caption": "Корни — точки пересечения с осью x",
        "factor": "Разность квадратов",
        "rule": "Произведение равно нулю, если множитель равен нулю",
        "check": "Проверим оба значения",
        "summary": "Ответ: x = ±2",
    },
}


class QuadraticEquationLesson(Scene):
    """A full lesson: definition, graph, factorization, zero-product rule, and check."""

    def construct(self):
        language = os.environ.get("MATH_VIDEO_LANGUAGE", "hy")
        if language not in COPY:
            raise ValueError(f"Unsupported math video language: {language}")
        copy = COPY[language]
        font = "Noto Sans Armenian" if language == "hy" else "Noto Sans"
        target = float(os.environ.get("MATH_VIDEO_TARGET_DURATION", "110"))
        # Keep the visuals active throughout the narration instead of extending
        # a short clip with a frozen final frame.
        # The eight waits account for the lesson pauses; the rendered transitions
        # and scene animations take about 19 seconds in total at medium quality.
        # Keep enough active screen time for the full narration in every language.
        pause = max(3.0, (target - 19.0) / 8.0)

        title = Text(copy["title"], font=font, font_size=31).scale_to_fit_width(11.5)
        title.to_edge(UP)
        equation = MathTex(r"x^2 - 4 = 0", font_size=52)
        equation.next_to(title, DOWN, buff=0.35)
        opening = Text(copy["opening"], font=font, font_size=25)
        opening.next_to(equation, DOWN, buff=0.25)
        self.play(Write(title), Write(equation), FadeIn(opening))
        self.wait(pause)
        self.play(FadeOut(opening))

        definition = MathTex(r"f(x)=0", r"\Longleftrightarrow", r"x\text{ is a root}", font_size=34)
        definition.next_to(equation, DOWN, buff=0.45)
        self.play(Write(definition))
        self.wait(pause)
        self.play(FadeOut(definition))

        axes = Axes(
            x_range=[-3, 3, 1], y_range=[-5, 5, 1],
            x_length=8, y_length=4.1,
            axis_config={"include_numbers": True, "font_size": 22},
            tips=False,
        ).shift(DOWN * 0.6)
        curve = axes.plot(lambda x: x**2 - 4, x_range=[-2.5, 2.5], color=BLUE, stroke_width=5)
        roots = [Dot(axes.c2p(-2, 0), color=YELLOW), Dot(axes.c2p(2, 0), color=YELLOW)]
        labels = [
            MathTex("x_1=-2", font_size=30).next_to(roots[0], DOWN, buff=0.18),
            MathTex("x_2=2", font_size=30).next_to(roots[1], DOWN, buff=0.18),
        ]
        caption = Text(copy["caption"], font=font, font_size=22).scale_to_fit_width(11.5)
        caption.to_edge(DOWN)
        self.play(FadeIn(axes), Create(curve))
        self.wait(pause)
        self.play(*[FadeIn(point) for point in roots], *[Write(label) for label in labels], FadeIn(caption))
        self.wait(pause)
        self.play(FadeOut(axes), FadeOut(curve), *[FadeOut(m) for m in roots + labels], FadeOut(caption))

        factored = MathTex("(x-2)(x+2)=0", font_size=46)
        factored.move_to(equation)
        factor_caption = Text(copy["factor"], font=font, font_size=25).next_to(factored, DOWN, buff=0.3)
        identity = MathTex(r"a^2-b^2=(a-b)(a+b)", font_size=36).next_to(factor_caption, DOWN, buff=0.45)
        self.play(TransformMatchingTex(equation, factored), FadeIn(factor_caption), Write(identity))
        self.wait(pause)
        self.play(FadeOut(identity), FadeOut(factor_caption))

        zero_rule = MathTex(r"(x-2)(x+2)=0", r"\Rightarrow", r"x-2=0\;\text{or}\;x+2=0", font_size=34)
        zero_rule.next_to(factored, DOWN, buff=0.55)
        rule_caption = Text(copy["rule"], font=font, font_size=21).next_to(zero_rule, DOWN, buff=0.35)
        self.play(Write(zero_rule), FadeIn(rule_caption))
        self.wait(pause)
        self.play(FadeOut(zero_rule), FadeOut(rule_caption))

        check_title = Text(copy["check"], font=font, font_size=25).next_to(factored, DOWN, buff=0.45)
        checks = MathTex(r"2^2-4=0", r"\qquad", r"(-2)^2-4=0", font_size=34)
        checks.next_to(check_title, DOWN, buff=0.4)
        self.play(FadeIn(check_title), Write(checks))
        self.wait(pause)
        self.play(FadeOut(check_title), FadeOut(checks))

        answer = MathTex(r"x=\pm 2", font_size=58, color=YELLOW)
        answer.move_to(factored)
        summary = Text(copy["summary"], font=font, font_size=25).next_to(answer, DOWN, buff=0.45)
        self.play(TransformMatchingTex(factored, answer), FadeIn(summary))
        self.wait(pause)
