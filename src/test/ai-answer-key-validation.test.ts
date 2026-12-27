import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("question explanation accuracy", () => {
  it("checks the requested action and every sub-question before explaining", () => {
    const subject = read("src/lib/explain.functions.ts");
    const math = read("src/lib/math-explain.functions.ts");
    const bank = read("src/lib/question-explanations.functions.ts");
    expect(subject).toContain("ինչ է պահանջվում անել և ինչ արդյունք է սպասվում");
    expect(math).toContain("կոնկրետ պահանջվող արդյունքը");
    expect(bank).toContain("առաջադրանքի գործողությունը և պահանջվող արդյունքը");
    expect(subject).toContain("պատասխանիր բոլոր մասերին");
    expect(math).toContain("մի բաց թող ոչ մի մաս");
  });

  it("treats answer keys as references to verify, not as unquestionable proof", () => {
    const subject = read("src/lib/explain.functions.ts");
    const math = read("src/lib/math-explain.functions.ts");
    const bank = read("src/lib/question-explanations.functions.ts");
    expect(subject).toContain("Եթե բանալին հակասում է պայմանին");
    expect(math).toContain("Բանալին օգտագործիր որպես ստուգման հղում, ոչ թե որպես ապացույց");
    expect(bank).toContain("Եթե բանալին հակասում է պայմանի ստուգված լուծմանը");
  });

  it("versions cached explanations after changing the teaching prompt", () => {
    expect(read("src/lib/explain.functions.ts")).toContain("shared-teaching-v3");
    expect(read("src/lib/math-explain.functions.ts")).toContain("math-shared-v6");
  });
});
