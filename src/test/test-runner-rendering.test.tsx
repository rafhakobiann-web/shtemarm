import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HistorySession } from "@/components/HistorySession";
import type { Unit } from "@/lib/books";

const { tutorRender } = vi.hoisted(() => ({ tutorRender: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  useServerFn: () => vi.fn(),
  createServerFn: () => {
    const chain = {
      inputValidator: () => chain,
      handler: () => vi.fn(),
    };
    return chain;
  },
}));
vi.mock("@/lib/feedback.functions", () => ({ submitFeedback: vi.fn() }));
vi.mock("@/lib/explain.functions", () => ({ explainAnswer: vi.fn() }));
vi.mock("@/lib/translate.functions", () => ({ translateEnglish: vi.fn() }));
vi.mock("@/lib/history-progress", () => ({ useHistoryProgress: () => ({ addExam: vi.fn() }) }));
vi.mock("@/lib/lang", () => ({
  useLang: () => "hy",
  useTx: () => (text: string, vars?: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (match, key) => String(vars?.[key] ?? match)),
}));
vi.mock("@/lib/unitMistakes", () => ({ recordUnitMistakes: vi.fn() }));
vi.mock("@/components/QuestionAiTutorAction", () => ({
  QuestionAiTutorAction: () => {
    tutorRender();
    return <button type="button">Tutor</button>;
  },
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  tutorRender.mockClear();
});

const unit: Unit = {
  id: "performance-unit",
  label: "1",
  kind: "mc",
  passage: "",
  questions: [{ n: "1", stem: "Question", options: { A: "First", B: "Second" }, answer: "A" }],
};

function TimedSession() {
  const [minutes] = useState(1);
  return <HistorySession units={[unit]} title="English" minutes={minutes} practice={false} onExit={() => {}} />;
}

describe("test runner interaction rendering", () => {
  it("keeps the current question out of timer renders without freezing answer updates", () => {
    vi.useFakeTimers();
    render(<TimedSession />);
    expect(tutorRender).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(3000));
    expect(tutorRender).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole("radio", { name: /A տարբերակը/ })[0]);
    expect(screen.getAllByRole("radio", { name: /A տարբերակը/ })[0]).toBeChecked();
    expect(tutorRender).toHaveBeenCalledTimes(2);
  });
});
