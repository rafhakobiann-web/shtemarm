// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { chatReply } from "@/lib/chat.functions";
import { StudyTutorDrawer } from "@/components/StudyTutorDrawer";
import { QUESTION_TUTOR_STARTER } from "@/lib/question-ai-tutor";

vi.mock("@/lib/lang", () => ({useLang:()=>"en"}));
vi.mock("@/lib/chat.functions", () => ({chatReply:vi.fn()}));
vi.mock("@/components/MathText",()=>({
  useKatex:()=>null,
  RichText:({text}:{text:string})=><span>{text}</span>,
}));

afterEach(()=>{
  cleanup();
  vi.clearAllMocks();
  document.body.style.overflow="";
  delete document.body.dataset.studyTutorOpen;
});

describe("mobile AI assistant layer recovery",()=>{
  it("opens above the page, keeps the composer available and restores the page on closing",()=>{
    render(<StudyTutorDrawer/>);
    const trigger=screen.getByRole("button",{name:"Ask AI tutor"});
    fireEvent.click(trigger);
    const dialog=screen.getByRole("dialog",{name:"AI assistant"});
    expect(dialog).toBeInTheDocument();
    expect(document.body.dataset.studyTutorOpen).toBe("true");
    expect(document.body.style.overflow).toBe("hidden");
    expect(within(dialog).getByRole("textbox",{name:"Type your question…"})).toBeInTheDocument();
    expect(dialog.closest("[data-study-tutor-modal]")).toHaveClass("z-[100]");
    fireEvent.click(within(dialog).getByRole("button",{name:"Close AI assistant"}));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.dataset.studyTutorOpen).toBeUndefined();
    expect(document.body.style.overflow).toBe("");
  });

  it("opens from a question action and automatically sends bounded context without an answer key",async()=>{
    vi.mocked(chatReply).mockResolvedValue({text:"Let's solve it step by step."} as Awaited<ReturnType<typeof chatReply>>);
    render(<StudyTutorDrawer showLauncher={false}/>);
    const secret="SECRET-CORRECT-ANSWER";
    fireEvent(window,new CustomEvent("shtemarm:tutor-question",{
      detail:{
        question:"Which topic describes the passage?",options:["A) Grammar","B) Vocabulary"],passage:"Passage context",
        subject:"English",book:"Part III",section:"Section 8",questionNumber:"1",unitId:"book-3:8:1",answer:secret,correct:secret,
      },
    }));
    const dialog=screen.getByRole("dialog");
    expect(within(dialog).getByText("Which topic describes the passage?")).toBeInTheDocument();
    expect(within(dialog).queryByRole("checkbox")).not.toBeInTheDocument();
    await waitFor(()=>expect(chatReply).toHaveBeenCalledTimes(1));
    const sentCall = vi.mocked(chatReply).mock.calls[0]?.[0] as { data?: { question?: string;mode?:string } } | undefined;
    const sent = sentCall?.data?.question ?? "";
    expect(sent.startsWith(QUESTION_TUTOR_STARTER)).toBe(true);
    expect(sentCall?.data?.mode).toBe("hint");
    expect(sent).toContain("Which topic describes the passage?");
    expect(sent).toContain("A) Grammar");
    expect(sent).toContain("Passage context");
    expect(sent).toContain("Part III");
    expect(sent).toContain("book-3:8:1");
    expect(sent).not.toContain(secret);
  });
});
