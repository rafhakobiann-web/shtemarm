/** Reject empty or obviously looped model output before it reaches the student. */
export function validateTutorResponse(value: string): { ok: true } | { ok: false; reason: string } {
  const normalized = value.trim();
  if (!normalized) return { ok: false, reason: "empty" };
  if (normalized.length < 3) return { ok: false, reason: "too-short" };

  const words = normalized.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.length >= 8) {
    const counts = new Map<string, number>();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    const maxWordCount = Math.max(...counts.values());
    if (maxWordCount >= 6 && maxWordCount / words.length >= 0.35) {
      return { ok: false, reason: "repeated-word" };
    }

    for (let size = 2; size <= 5; size += 1) {
      const counts = new Map<string, number>();
      for (let index = 0; index <= words.length - size; index += 1) {
        const phrase = words.slice(index, index + size).join(" ");
        counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
      }
      const repeated = [...counts.values()].some(count => count >= 4 && count * size / words.length >= 0.35);
      if (repeated) return { ok: false, reason: "repeated-phrase" };
    }
  }

  const sentences = normalized
    .split(/[.!?։]+/u)
    .map(sentence => sentence.toLocaleLowerCase().replace(/\s+/g, " ").trim())
    .filter(sentence => sentence.length >= 12);
  const sentenceCounts = new Map<string, number>();
  for (const sentence of sentences) sentenceCounts.set(sentence, (sentenceCounts.get(sentence) ?? 0) + 1);
  if ([...sentenceCounts.values()].some(count => count >= 3)) {
    return { ok: false, reason: "repeated-sentence" };
  }

  // Detect short character/token loops such as "մուլտիմուլտիմուլտի".
  if (/(.{2,18}?)(?:\1){4,}/iu.test(normalized.replace(/\s+/g, ""))) {
    return { ok: false, reason: "character-loop" };
  }
  return { ok: true };
}
