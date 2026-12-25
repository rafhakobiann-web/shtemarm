import { beforeEach, describe, expect, it } from "vitest";
import { INTRO_COPY, INTRO_KEY, INTRO_SUBJECTS, introSeen, readIntroPrefs } from "@/lib/signup-intro";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
    },
  };
});

describe("signup intro", () => {
  it("has the same copy keys in Armenian, English and Russian", () => {
    const keys = Object.keys(INTRO_COPY.hy).sort();
    expect(Object.keys(INTRO_COPY.en).sort()).toEqual(keys);
    expect(Object.keys(INTRO_COPY.ru).sort()).toEqual(keys);
    for (const s of INTRO_SUBJECTS) {
      expect(s.names.hy && s.names.en && s.names.ru).toBeTruthy();
    }
  });

  it("is not seen until a choice is stored", () => {
    expect(introSeen()).toBe(false);
    store.set(INTRO_KEY, JSON.stringify({ subjects: [], minutes: 0, goal: "" }));
    expect(introSeen()).toBe(true);
  });

  it("reads valid answers and ignores malformed storage", () => {
    store.set(INTRO_KEY, JSON.stringify({ subjects: ["math", 3], minutes: 15, goal: "exam" }));
    expect(readIntroPrefs()).toEqual({ subjects: ["math"], minutes: 15, goal: "exam" });
    store.set(INTRO_KEY, "{not json");
    expect(readIntroPrefs()).toBeNull();
    store.set(INTRO_KEY, JSON.stringify({ subjects: "math" }));
    expect(readIntroPrefs()).toBeNull();
  });
});
