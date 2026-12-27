"""Behavior tests for localized math-video narration generation."""
import tempfile
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch

import render


class NarrationRetryTests(unittest.IsolatedAsyncioTestCase):
    async def test_retries_primary_voice_then_uses_same_language_fallback(self):
        calls = []

        def communicate(*, text, voice):
            calls.append(voice)

            class FakeCommunication:
                async def save(self, destination):
                    if voice == render.TTS_VOICE["hy"]:
                        raise ConnectionError("simulated transient TTS disconnect")
                    Path(destination).write_bytes(b"x" * 2048)

            return FakeCommunication()

        with tempfile.TemporaryDirectory() as directory:
            destination = Path(directory) / "narration.mp3"
            with patch.object(render.edge_tts, "Communicate", side_effect=communicate), patch.object(
                render.asyncio, "sleep", new=AsyncMock()
            ):
                selected = await render.synthesize_narration(
                    render.NARRATION["hy"], "hy", destination
                )
                self.assertGreaterEqual(destination.stat().st_size, 1024)

        self.assertEqual(selected, "hy-AM-HaykNeural")
        self.assertEqual(calls, [render.TTS_VOICE["hy"]] * 3 + ["hy-AM-HaykNeural"])

    async def test_fails_clearly_after_all_voices_and_retries_fail(self):
        calls = []

        def communicate(*, text, voice):
            calls.append(voice)

            class FakeCommunication:
                async def save(self, destination):
                    raise ConnectionError("simulated service outage")

            return FakeCommunication()

        with tempfile.TemporaryDirectory() as directory:
            destination = Path(directory) / "narration.mp3"
            with patch.object(render.edge_tts, "Communicate", side_effect=communicate), patch.object(
                render.asyncio, "sleep", new=AsyncMock()
            ):
                with self.assertRaisesRegex(render.RenderError, "Could not generate hy narration"):
                    await render.synthesize_narration(
                        render.NARRATION["hy"], "hy", destination
                    )

        self.assertEqual(len(calls), 6)
        self.assertFalse(destination.exists())


if __name__ == "__main__":
    unittest.main()
