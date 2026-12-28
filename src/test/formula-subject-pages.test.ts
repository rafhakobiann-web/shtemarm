import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MATH_HANDBOOK_TOPICS } from "@/lib/mathHandbook";
import { SCIENCE_FORMULAS, scienceFormulaCountBySubject } from "@/lib/scienceFormulaHandbook";

describe("subject-separated formula library",()=>{
  it("keeps the mathematics handbook as its own 73-topic catalogue",()=>{
    expect(MATH_HANDBOOK_TOPICS).toHaveLength(73);
    expect(new Set(MATH_HANDBOOK_TOPICS.map(topic=>topic.id)).size).toBe(73);
  });

  it("keeps science formula entries separated by their declared subject",()=>{
    expect(scienceFormulaCountBySubject()).toEqual({physics:15,chemistry:7,biology:3});
    for(const subject of ["physics","chemistry","biology"] as const){
      const items=SCIENCE_FORMULAS.filter(item=>item.subject===subject);
      expect(items.length).toBeGreaterThan(0);
      expect(items.every(item=>item.subject===subject)).toBe(true);
      expect(new Set(items.map(item=>item.id)).size).toBe(items.length);
    }
  });

  it("serves every subject from one formulas page",()=>{
    const index=readFileSync("src/routes/formulas.tsx","utf8");
    const science=readFileSync("src/routes/science-formulas.tsx","utf8");
    const math=readFileSync("src/routes/math-handbook.tsx","utf8");
    expect(index).toContain("const SUBJECTS = [\"math\", \"physics\", \"chemistry\", \"biology\"] as const");
    expect(index).toContain("scienceFormulasFor(subject, query)");
    expect(index).toContain("MATH_HANDBOOK_TOPICS");
    expect(index).not.toContain('to="/science-formulas"');
    expect(science).toContain('to: "/formulas"');
    expect(math).not.toContain("SCIENCE_FORMULAS");
    expect(math).not.toContain('id="science-formulas"');
    expect(math).toContain("useState(true)");
  });

  it("makes the subject formula library discoverable from Explore",()=>{
    const explore=readFileSync("src/routes/explore.tsx","utf8");
    expect(explore).toContain('to:"/formulas"');
    expect(explore).toContain("Բանաձևեր ըստ առարկայի");
  });
});
