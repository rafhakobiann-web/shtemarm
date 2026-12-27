"""Original Manim scenes used by the Shtemarm math-video library."""
from manim import Axes, Create, Dot, FadeIn, MathTex, Scene, Text, TransformMatchingTex, Write, BLUE, DOWN, UP, YELLOW


class QuadraticEquationLesson(Scene):
    """A short visual lesson connecting roots to a parabola's x-intercepts."""

    def construct(self):
        title = Text("Roots of a quadratic equation", font_size=34)
        title.to_edge(UP)
        equation = MathTex(r"x^2 - 4 = 0", font_size=52)
        equation.next_to(title, DOWN, buff=0.45)

        self.play(Write(title), Write(equation))
        self.wait(0.6)

        axes = Axes(
            x_range=[-3, 3, 1],
            y_range=[-5, 5, 1],
            x_length=8,
            y_length=4.2,
            axis_config={"include_numbers": True, "font_size": 22},
            tips=False,
        )
        axes.shift(DOWN * 0.65)
        curve = axes.plot(lambda x: x**2 - 4, x_range=[-2.5, 2.5], color=BLUE, stroke_width=5)
        roots = [Dot(axes.c2p(-2, 0), color=YELLOW, radius=0.09), Dot(axes.c2p(2, 0), color=YELLOW, radius=0.09)]
        root_labels = [
            MathTex("x_1=-2", font_size=30).next_to(roots[0], DOWN, buff=0.22),
            MathTex("x_2=2", font_size=30).next_to(roots[1], DOWN, buff=0.22),
        ]

        self.play(FadeIn(axes), Create(curve))
        self.play(*[FadeIn(root) for root in roots])
        self.play(*[Write(label) for label in root_labels])
        self.wait(0.8)

        factored = MathTex("(x-2)(x+2)=0", font_size=48)
        factored.move_to(equation)
        self.play(TransformMatchingTex(equation, factored))
        self.wait(0.8)

        answer = MathTex(r"x=\pm 2", font_size=54, color=YELLOW)
        answer.next_to(factored, DOWN, buff=0.3)
        self.play(Write(answer))
        self.wait(1.5)
