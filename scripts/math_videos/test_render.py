"""Behavior tests for Azure Speech narration generation."""
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
import urllib.error

import render


class AzureNarrationTests(unittest.TestCase):
    def setUp(self):
        self.environment = patch.dict(
            os.environ,
            {"AZURE_SPEECH_KEY": "test-key", "AZURE_SPEECH_REGION": "eastus"},
        )
        self.environment.start()
        self.addCleanup(self.environment.stop)

    def test_builds_language_specific_ssml_and_saves_audio(self):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = b"x" * 2048
        with tempfile.TemporaryDirectory() as directory:
            destination = Path(directory) / "narration.mp3"
            with patch.object(render.urllib.request, "urlopen", return_value=response) as urlopen:
                selected = render.synthesize_narration("Բարև & ողջույն։ Երկրորդ նախադասություն։", "hy", destination)

            self.assertEqual(selected, "hy-AM-AnahitNeural")
            self.assertEqual(destination.stat().st_size, 2048)
            request = urlopen.call_args.args[0]
            self.assertIn(b'xml:lang="hy-AM"', request.data)
            self.assertIn(b'name="hy-AM-AnahitNeural"', request.data)
            self.assertIn(b'<prosody rate="-8%">', request.data)
            self.assertIn("Բարև &amp; ողջույն".encode("utf-8"), request.data)
            self.assertIn(render.SENTENCE_BREAK.encode("utf-8"), request.data)
            self.assertEqual(request.get_header("Ocp-apim-subscription-key"), "test-key")
            self.assertEqual(request.get_header("X-microsoft-outputformat"), render.AZURE_OUTPUT_FORMAT)

    def test_retries_transient_service_error(self):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = b"y" * 2048
        with tempfile.TemporaryDirectory() as directory:
            destination = Path(directory) / "narration.mp3"
            with patch.object(
                render.urllib.request,
                "urlopen",
                side_effect=[urllib.error.URLError("temporary outage"), response],
            ) as urlopen, patch.object(render.time, "sleep"):
                render.synthesize_narration("Welcome", "en", destination)
            self.assertEqual(urlopen.call_count, 2)
            self.assertEqual(destination.stat().st_size, 2048)

    def test_reports_missing_secret_without_network_call(self):
        with patch.dict(os.environ, {}, clear=True), patch.object(
            render.urllib.request, "urlopen"
        ) as urlopen:
            with self.assertRaisesRegex(render.RenderError, "AZURE_SPEECH_KEY"):
                render.synthesize_narration("Բարև", "hy", Path("unused.mp3"))
            urlopen.assert_not_called()

    def test_does_not_retry_authentication_errors(self):
        error = urllib.error.HTTPError(
            "https://example.invalid", 401, "Unauthorized", {}, None
        )
        with tempfile.TemporaryDirectory() as directory:
            destination = Path(directory) / "narration.mp3"
            with patch.object(render.urllib.request, "urlopen", side_effect=error) as urlopen:
                with self.assertRaisesRegex(render.RenderError, "HTTP 401"):
                    render.synthesize_narration("Hello", "en", destination)
            self.assertEqual(urlopen.call_count, 1)
            self.assertFalse(destination.exists())


if __name__ == "__main__":
    unittest.main()


class LessonRegistryTests(unittest.TestCase):
    def test_every_lesson_has_narration_in_all_languages_and_uses_the_shared_scene(self):
        scenes_source = (Path(__file__).with_name("scenes.py")).read_text(encoding="utf-8")
        self.assertIn("class MathLessonScene(Scene)", scenes_source)
        self.assertEqual(len(render.LESSONS), 30)
        self.assertTrue({"quadratic-equation", "linear-equation", "pythagorean-theorem"} <= set(render.LESSONS_BY_ID))
        for lesson_id, lesson in render.LESSONS_BY_ID.items():
            with self.subTest(lesson=lesson_id):
                for language in ("hy", "en", "ru"):
                    text = render.narration(lesson, language)
                    self.assertGreater(len(text.split()), 40)

    def test_render_rejects_unknown_lesson_before_any_network_call(self):
        with tempfile.TemporaryDirectory() as directory, patch("render.synthesize_narration") as synth:
            with self.assertRaisesRegex(render.RenderError, "Unknown math lesson"):
                render.render_lesson(Path(directory), "not-a-lesson", "hy")
            synth.assert_not_called()
