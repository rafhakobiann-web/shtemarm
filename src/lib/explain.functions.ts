import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { explanationKey } from "./explanation";
import { reliableEnglishFallback } from "./reliableEnglishFallback";

const Input = z.object({
  instruction: z.string().max(500),
  passage: z.string().max(6000),
  question: z.string().max(2000),
  correct: z.string().max(500),
  chosen: z.string().max(500).nullable(),
  options: z.record(z.string(), z.string().max(500)).nullable().optional(),
  locale: z.enum(["hy","en","ru"]).optional(),
  teachingStyle: z.enum(["explain","hint","practice"]).default("explain"),
  stillConfused: z.boolean().optional(),
});

export const explainAnswer = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const { getSavedExplanation, saveExplanation } = await import("./explanation-cache.server");
    const { generateExplanation } = await import("./explanation-providers.server");
    const cacheKey = await explanationKey({ ...data, chosen: null, instruction: `shared-teaching-v4|${data.locale??"hy"}|${data.teachingStyle}|${data.stillConfused ? "confused" : "normal"}|${data.instruction}` });
    const cached = await getSavedExplanation(cacheKey);
    if (cached) return { text: cached, cached: true, error: false, offline: false };

    const languageGuide = data.locale === "en" ? "Respond in English." : data.locale === "ru" ? "Отвечай на русском языке." : "Պատասխանիր գրական արևելահայերենով։";
    const styleGuide = data.teachingStyle === "hint" ? "Give a short, clear hint first, then one guiding question. If needed, explain the step." : data.teachingStyle === "practice" ? "Explain the core rule and give one new small similar exercise for self-check. State that it is AI-generated." : "Explain step by step without skipping reasons.";
    const simpler = data.stillConfused ? "The student is still confused. Use the simplest possible words, a very short concrete example, and avoid any jargon. Keep it under 4 short sentences." : (data.teachingStyle === "hint") ? "Use even simpler words and a very short example." : "";
    const prompt = `You are a patient teacher helping students. Use only facts from the given question, options, and correct answer. Do not invent facts.
${languageGuide}
${styleGuide}
${simpler}

Answer in this exact format:
1. Correct answer: [state the correct answer clearly]
2. Why it is correct: [2-4 short sentences in simple words]
3. Why others are wrong: [briefly, only if helpful]
4. Memory tip or example: [short, only if the topic needs one]

Keep it short and specific. No long generic filler. Do not repeat the question.

Question: ${data.question}
Options: ${Object.entries(data.options ?? {}).map(([k, v]) => `${k}) ${v}`).join("; ")}
Correct answer: ${data.correct}
${data.passage ? `Passage: ${data.passage}` : ""}`;

    const keys = {
      gemini: process.env["GEMINI_API_KEY"],
      groq: process.env["GROQ_API_KEY"],
    };
    if (!keys.gemini && !keys.groq) {
      return { text: reliableEnglishFallback(data, data.locale ?? "hy"),
        cached: false, error: false, offline: true, aiUnavailable: "no_provider" };
    }
    const { reserveAiRequest } = await import("./ai-quota.server");
    const quota = await reserveAiRequest();
    if (!quota.allowed) {
      return { text: reliableEnglishFallback(data, data.locale ?? "hy"),
        cached: false, error: false, offline: true, aiUnavailable: quota.reason };
    }
    const ai = await generateExplanation(prompt, keys);
    if (ai.ok) {
      await saveExplanation(cacheKey, ai.text);
      return { text: ai.text, cached: false, error: false, offline: false };
    }
    return {
      text: reliableEnglishFallback(data,data.locale??"hy"),
      cached: false, error: false, offline: true,
    };
  });
