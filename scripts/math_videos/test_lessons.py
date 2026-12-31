"""Manifest tests for the complete Shtemarm math-video library."""
import re
import unittest

from lessons import LANGUAGES, LESSONS, LESSONS_BY_ID, armenian_spoken, lesson_filename, narration


class MathLessonLibraryTests(unittest.TestCase):
    def test_library_has_thirty_unique_lessons_and_ninety_assets(self):
        self.assertEqual(len(LESSONS), 30)
        self.assertEqual(len(LESSONS_BY_ID), 30)
        filenames = {
            lesson_filename(lesson["id"], language)
            for lesson in LESSONS
            for language in LANGUAGES
        }
        self.assertEqual(len(filenames), 90)

    def test_every_lesson_is_complete_in_all_languages(self):
        for lesson in LESSONS:
            self.assertTrue(lesson["steps"], lesson["id"])
            self.assertTrue(lesson["summary_math"], lesson["id"])
            for language in LANGUAGES:
                spoken = narration(lesson, language)
                self.assertGreater(len(spoken), 120, f"{lesson['id']} {language}")
                for step in lesson["steps"]:
                    self.assertTrue(step["math"], lesson["id"])
                    self.assertTrue(step["head"][language], lesson["id"])
                    self.assertTrue(step["say"][language], lesson["id"])

    def test_every_lesson_contains_a_worked_example_step(self):
        markers = {"hy": "օրինակ", "en": "example", "ru": "пример"}
        for lesson in LESSONS:
            for language in LANGUAGES:
                self.assertTrue(
                    any(markers[language] in step["head"][language].lower() for step in lesson["steps"]),
                    f"{lesson['id']} has no example step in {language}",
                )

    def test_armenian_narration_has_no_unread_latin_or_math_symbols(self):
        self.assertEqual(armenian_spoken("x-ը և π/2"), "իքս-ը և պի բաժանած երկուսի")
        for lesson in LESSONS:
            spoken = narration(lesson, "hy")
            self.assertIsNone(re.search(r"[A-Za-zπ±√%]", spoken), lesson["id"])

    def test_quadratic_lesson_keeps_its_published_asset_id(self):
        self.assertIn("quadratic-equation", LESSONS_BY_ID)
        self.assertEqual(lesson_filename("quadratic-equation", "hy"), "quadratic-equation-hy.mp4")


if __name__ == "__main__":
    unittest.main()
