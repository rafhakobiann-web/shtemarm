import { describe, expect, it } from "vitest";
import { validateTutorResponse } from "@/lib/ai-response-quality";

describe("AI tutor response quality guard", () => {
  it("rejects the reported Armenian repeated-word failure", () => {
    expect(validateTutorResponse("մուլտի ".repeat(24))).toEqual({ ok: false, reason: "repeated-word" });
  });

  it("rejects repeated Armenian character/token loops without spaces", () => {
    expect(validateTutorResponse("մուլտիմուլտիմուլտիմուլտիմուլտիմուլտի")).toEqual({ ok: false, reason: "character-loop" });
  });

  it("rejects repeated short phrases", () => {
    expect(validateTutorResponse("կարմիր գիրք կանաչ ծառ ".repeat(8))).toEqual({ ok: false, reason: "repeated-phrase" });
  });

  it("rejects duplicated full sentences", () => {
    const sentence = "Այս կանոնը օգնում է ճիշտ լուծել խնդիրը։ ";
    expect(validateTutorResponse(sentence.repeat(3))).toEqual({ ok: false, reason: "repeated-sentence" });
  });

  it("rejects empty and near-empty output", () => {
    expect(validateTutorResponse("   ")).toEqual({ ok: false, reason: "empty" });
    expect(validateTutorResponse("OK")).toEqual({ ok: false, reason: "too-short" });
  });

  it("allows a normal Armenian explanation that naturally repeats its topic term", () => {
    const answer = "Հավասարումը լուծելու համար նախ առանձնացնում ենք անհայտը։ Այնուհետև ստուգում ենք ստացված արժեքը՝ տեղադրելով այն սկզբնական հավասարման մեջ։";
    expect(validateTutorResponse(answer)).toEqual({ ok: true });
  });

  it("allows a concise English educational answer", () => {
    expect(validateTutorResponse("The correct choice is where, because it introduces a relative clause referring to a place.")).toEqual({ ok: true });
  });
});
