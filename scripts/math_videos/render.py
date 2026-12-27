"""Render reviewed Shtemarm math lessons with localized narration."""
from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from xml.sax.saxutils import escape

NARRATION = {
    "hy": (
        "Բարի գալուստ։ Այս դասում կուսումնասիրենք, թե ինչ են քառակուսային հավասարման արմատները, "
        "ինչպես գտնել դրանք գրաֆիկի միջոցով և ինչպես ստուգել պատասխանը հանրահաշվական եղանակով։ "
        "Քառակուսային հավասարումն ունի այսպիսի ընդհանուր տեսք՝ a x քառակուսի գումարած b x գումարած c հավասար է զրոյի, "
        "որտեղ a-ն զրո չէ։ Մեր օրինակում ունենք x քառակուսի մինուս չորս հավասար է զրոյի։ "
        "Սկզբում հիշենք, որ հավասարման արմատ է կոչվում այն թիվը, որը փոփոխականի փոխարեն տեղադրելիս հավասարությունը դառնում է ճիշտ։ "
        "Դիտարկենք y հավասար է x քառակուսի մինուս չորս ֆունկցիայի գրաֆիկը։ Այն պարաբոլ է, որի ճյուղերն ուղղված են վերև։ "
        "Գրաֆիկը հատում է հորիզոնական x առանցքը երկու կետում։ Այդ կետերի աբսցիսներն են մինուս երկուսը և երկուսը։ "
        "Հետևաբար հավասարման արմատներն են մինուս երկուսը և երկուսը։ "
        "Ինչո՞ւ հենց առանցքի հատման կետերը։ x առանցքի յուրաքանչյուր կետում y-ի արժեքը զրո է։ "
        "Ուստի երբ գրաֆիկը հատում է այդ առանցքը, ֆունկցիայի արժեքը զրո է, և ստանում ենք սկզբնական հավասարումը։ "
        "Այժմ լուծենք նույն հավասարումը առանց գրաֆիկի։ x քառակուսի մինուս չորս արտահայտությունը քառակուսիների տարբերություն է։ "
        "Օգտագործում ենք a քառակուսի մինուս b քառակուսի հավասար է a մինուս b-ի և a գումարած b-ի արտադրյալին։ "
        "Այսպիսով ստանում ենք x մինուս երկու՝ բազմապատկած x գումարած երկու, հավասար է զրոյի։ "
        "Արտադրյալը զրո է այն և միայն այն դեպքում, երբ առնվազն մեկ արտադրիչը զրո է։ "
        "Առաջին հնարավորությունից ստանում ենք x հավասար է երկու, իսկ երկրորդից՝ x հավասար է մինուս երկու։ "
        "Վերջում ստուգենք։ Երկուսի քառակուսին չորս է, իսկ չորսից չորս հանելով ստանում ենք զրո։ "
        "Մինուս երկուսի քառակուսին նույնպես չորս է, հետևաբար այն ևս բավարարում է հավասարմանը։ "
        "Հիշիր երեք հիմնական միտք. արմատը հավասարումը բավարարող թիվն է, գրաֆիկի արմատները x առանցքի հատման կետերն են, "
        "իսկ քառակուսիների տարբերությունը կարելի է վերլուծել արտադրիչների։ Այս օրինակի պատասխանը՝ x-ը հավասար է գումարած կամ մինուս երկուսի։"
    ),
    "en": (
        "Welcome. In this lesson, we will learn what the roots of a quadratic equation are, "
        "how to find them from a graph, and how to verify them algebraically. "
        "A quadratic equation has the general form a x squared plus b x plus c equals zero, "
        "where a is not zero. Our example is x squared minus four equals zero. "
        "A root is a value that makes an equation true when substituted for the variable. "
        "Consider the graph of y equals x squared minus four. It is a parabola opening upward. "
        "The graph crosses the horizontal x axis at two points. Their x coordinates are minus two and two. "
        "Therefore, the roots of the equation are minus two and two. "
        "Why do we use the intercepts? At every point on the x axis, y equals zero. "
        "So when the graph meets that axis, the function value is zero and the original equation is satisfied. "
        "Now solve the same equation without a graph. The expression x squared minus four is a difference of squares. "
        "Recall the identity: a squared minus b squared equals a minus b multiplied by a plus b. "
        "We obtain x minus two multiplied by x plus two equals zero. "
        "A product equals zero if and only if at least one factor equals zero. "
        "The first factor gives x equals two. The second gives x equals minus two. "
        "Finally, check both values. Two squared is four, and four minus four is zero. "
        "Minus two squared is also four, so it satisfies the equation as well. "
        "Remember three ideas: a root makes the equation true; graphically, roots are x intercepts; "
        "and a difference of squares can be factored. The answer is x equals plus or minus two."
    ),
    "ru": (
        "Добро пожаловать. На этом уроке мы узнаем, что такое корни квадратного уравнения, "
        "как находить их по графику и как проверять ответ алгебраически. "
        "Квадратное уравнение имеет общий вид: а икс в квадрате плюс б икс плюс с равно нулю, "
        "где а не равно нулю. Рассмотрим пример: икс в квадрате минус четыре равно нулю. "
        "Корень уравнения — это значение переменной, при подстановке которого равенство становится верным. "
        "Рассмотрим график функции игрек равно икс в квадрате минус четыре. Это парабола, ветви которой направлены вверх. "
        "График пересекает горизонтальную ось икс в двух точках. Их абсциссы равны минус двум и двум. "
        "Следовательно, корни уравнения — минус два и два. "
        "Почему именно точки пересечения с осью? В каждой точке оси икс значение игрек равно нулю. "
        "Поэтому в точках пересечения графика с этой осью функция равна нулю, и исходное уравнение выполняется. "
        "Теперь решим уравнение без графика. Выражение икс в квадрате минус четыре является разностью квадратов. "
        "Вспомним формулу: а в квадрате минус б в квадрате равно произведению а минус б и а плюс б. "
        "Получаем: икс минус два умножить на икс плюс два равно нулю. "
        "Произведение равно нулю тогда и только тогда, когда хотя бы один множитель равен нулю. "
        "Из первого множителя получаем икс равно двум. Из второго — икс равно минус двум. "
        "Проверим оба значения. Два в квадрате равно четырём, а четыре минус четыре равно нулю. "
        "Квадрат минус двух также равен четырём, значит, это значение тоже подходит. "
        "Запомните три идеи: корень обращает уравнение в верное равенство; на графике корни — это пересечения с осью икс; "
        "разность квадратов можно разложить на множители. Ответ: икс равен плюс или минус двум."
    ),
}

# Azure's multilingual neural voice supports Armenian (hy-AM), English, and Russian.
# The <lang> SSML element selects the actual language for each narration.
TTS_VOICE = {
    "hy": "hy-AM",
    "en": "en-US",
    "ru": "ru-RU",
}
AZURE_MULTILINGUAL_VOICE = "en-US-AvaMultilingualNeural"
AZURE_OUTPUT_FORMAT = "audio-24khz-160kbitrate-mono-mp3"


class RenderError(RuntimeError):
    pass


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(result.stdout.strip())



def synthesize_narration(text: str, language: str, destination: Path) -> str:
    """Synthesize localized narration with Azure Speech and bounded retries."""
    key = os.environ.get("AZURE_SPEECH_KEY", "").strip()
    region = os.environ.get("AZURE_SPEECH_REGION", "").strip()
    if not key or not region:
        raise RenderError(
            "Azure Speech is not configured. Add AZURE_SPEECH_KEY and "
            "AZURE_SPEECH_REGION as GitHub Actions secrets."
        )
    if language not in TTS_VOICE:
        raise RenderError(f"Unsupported narration language: {language}")

    locale = TTS_VOICE[language]
    ssml = (
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
        'xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US">'
        f'<voice name="{AZURE_MULTILINGUAL_VOICE}">'
        f'<lang xml:lang="{locale}">{escape(text)}</lang>'
        '</voice></speak>'
    )
    endpoint = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    request = urllib.request.Request(
        endpoint,
        data=ssml.encode("utf-8"),
        headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": AZURE_OUTPUT_FORMAT,
            "User-Agent": "Shtemarm-Math-Video-Renderer",
        },
        method="POST",
    )

    failures = []
    for attempt in range(1, 4):
        destination.unlink(missing_ok=True)
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                audio = response.read()
            if len(audio) < 1024:
                raise RenderError("Azure Speech returned an empty or invalid audio file")
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(audio)
            print(
                f"Generated {language} narration with Azure Speech "
                f"({AZURE_MULTILINGUAL_VOICE}, attempt {attempt})",
                flush=True,
            )
            return AZURE_MULTILINGUAL_VOICE
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:1000]
            failures.append(f"HTTP {error.code}: {detail}")
            # Authentication and configuration errors will not improve on retry.
            if error.code in (400, 401, 403, 404):
                break
        except (urllib.error.URLError, TimeoutError, OSError, RenderError) as error:
            failures.append(f"{type(error).__name__}: {error}")
        if attempt < 3:
            time.sleep(2 ** attempt)

    raise RenderError(
        f"Azure Speech could not generate {language} narration. "
        + " | ".join(failures)
    )

def render(output_dir: Path, language: str, quality: str = "m") -> Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    work_dir = output_dir / f".manim-{language}"
    work_dir.mkdir(parents=True, exist_ok=True)
    stem = f"quadratic-equation-{language}"
    narration = work_dir / f"{stem}.mp3"
    destination = output_dir / f"{stem}.mp4"

    synthesize_narration(NARRATION[language], language, narration)
    audio_duration = probe_duration(narration)

    environment = os.environ.copy()
    environment["MATH_VIDEO_LANGUAGE"] = language
    environment["MATH_VIDEO_TARGET_DURATION"] = str(audio_duration)
    command = [
        sys.executable, "-m", "manim", f"-q{quality}", "-r", "1280,720",
        "--format", "mp4", "--media_dir", str(work_dir),
        str(Path(__file__).with_name("scenes.py")), "QuadraticEquationLesson",
        "-o", f"{stem}-silent",
    ]
    subprocess.run(command, check=True, env=environment)
    matches = list(work_dir.rglob(f"{stem}-silent.mp4"))
    if not matches:
        raise RenderError(f"Manim did not produce the {language} lesson video")
    rendered_video = matches[0]
    video_duration = probe_duration(rendered_video)
    if video_duration < audio_duration * 0.94:
        raise RenderError(
            f"{language} animation is too short ({video_duration:.1f}s) for "
            f"its narration ({audio_duration:.1f}s); refusing to freeze-frame pad it"
        )

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(rendered_video), "-i", str(narration),
            "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264",
            "-preset", "medium", "-crf", "21", "-c:a", "aac", "-b:a", "128k",
            "-shortest", "-movflags", "+faststart", str(destination),
        ],
        check=True,
    )
    shutil.rmtree(work_dir, ignore_errors=True)
    return destination


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("public/math-videos"))
    parser.add_argument("--quality", choices=("l", "m", "h"), default="m")
    parser.add_argument("--language", choices=("hy", "en", "ru"), default=None)
    args = parser.parse_args()
    languages = [args.language] if args.language else ["hy", "en", "ru"]
    for language in languages:
        result = render(args.output_dir, language, args.quality)
        print(f"Rendered {language} lesson: {result} ({result.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
