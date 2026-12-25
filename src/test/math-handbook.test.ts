import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  MATH_HANDBOOK_SECTIONS, MATH_HANDBOOK_TOPICS,
  findMathSection, categoriesForMathSection, mathTopicsForSection,
  mathBookUrl, mathGameUrl,
} from "@/lib/mathHandbook";
import { getMathMistakes, recordMathMistake, markMathMistakeMastered, removeMathMistake } from "@/lib/mathMistakes";

type Source = {books:Record<string,{sections:{chapter:number;section:number;title:string;pages:[number,number];tasks:unknown[]}[]}>};
const source=JSON.parse(readFileSync("public/data/math-books-index.json","utf8")) as Source;

describe("Math handbook source alignment",()=>{
  it("covers every actual section in both books with matching titles and task counts",()=>{
    const sourceSections=Object.values(source.books).reduce((n,b)=>n+b.sections.length,0);
    expect(MATH_HANDBOOK_SECTIONS).toHaveLength(sourceSections);
    expect(MATH_HANDBOOK_SECTIONS).toHaveLength(46);
    for (const [book,data] of Object.entries(source.books)){
      for (const s of data.sections){
        const handbook=findMathSection(book,s.chapter,s.section);
        expect(handbook,book+":"+s.chapter+"-"+s.section).toBeDefined();
        expect(handbook?.title).toBe(s.title);
        expect(handbook?.pages).toEqual(s.pages);
        expect(handbook?.tasks).toBe(s.tasks.length);
        expect(categoriesForMathSection(s.title).length).toBeGreaterThan(0);
        expect(mathTopicsForSection(handbook!).length).toBeGreaterThan(0);
      }
    }
  });
  it("opens original math exercise, game and test for the same book/chapter/section",()=>{
    for (const section of MATH_HANDBOOK_SECTIONS){
      expect(mathBookUrl(section)).toBe(`/math/books?book=${section.book}&sec=${section.chapter}-${section.section}`);
      expect(mathGameUrl(section)).toContain(`sec=${section.chapter}-${section.section}&mode=play`);
      expect(mathGameUrl(section,"test")).toContain("mode=test");
      if(section.chapter===3) expect(mathTopicsForSection(section).some(t=>t.id==="true-false-check")).toBe(true);
    }
  });
  it("links derivative, tangent, absolute-value and extrema rules to both function chapters",()=>{
    const required=["derivative-power","derivative-product-exponential","tangent-equation","absolute-value-derivative","derivative-extrema"];
    const first=findMathSection("matem-1",2,5)!;
    const second=findMathSection("matem-2",2,4)!;
    for(const section of [first,second]){
      const ids=new Set(mathTopicsForSection(section).map(t=>t.id));
      for(const id of required)expect(ids.has(id),section.book+" missing "+id).toBe(true);
    }
    const expr=findMathSection("matem-2",1,2)!;
    expect(mathTopicsForSection(expr).some(t=>t.id==="logarithm-properties")).toBe(true);
  });
  it("keeps TeX formulas delimited and ensures complete multilingual calculus lessons",()=>{
    expect(MATH_HANDBOOK_TOPICS.length).toBeGreaterThanOrEqual(59);
    for(const topic of MATH_HANDBOOK_TOPICS){
      if(topic.formula.includes("\\"))expect(topic.formula,topic.id).toContain("$");
      expect((topic.formula.match(/\$/g)??[]).length%2,topic.id).toBe(0);
    }
    const ids=["derivative-power","derivative-product-exponential","tangent-equation","absolute-value-derivative","derivative-extrema","logarithm-properties"];
    for(const id of ids){
      const topic=MATH_HANDBOOK_TOPICS.find(item=>item.id===id);
      expect(topic,id).toBeDefined();
      for(const lang of ["hy","en","ru"] as const)expect(topic!.steps[lang]).toHaveLength(3);
    }
  });
  it("keeps key math domains and worked-example arithmetic correct",()=>{
    const get=(id:string)=>{
      const topic=MATH_HANDBOOK_TOPICS.find(t=>t.id===id);
      expect(topic,id).toBeDefined();
      return topic!;
    };
    const mixtures=get("mixtures");
    expect(mixtures.steps.hy.join(" ")).toContain("(0.2/3)×100%");
    expect(mixtures.steps.en.join(" ")).toContain("(0.2/3)×100%");
    expect(mixtures.steps.ru.join(" ")).toContain("(0,2/3)×100%");
    expect((0.2 / 3) * 100).toBeCloseTo(6.666666666666667,12);
    const quadratic=get("quadratic");
    expect(quadratic.formula).toContain("D\\ge0");
    expect(quadratic.formula).toContain("a\\ne0");
    expect(get("vieta").formula).toContain("a\\ne0");
    const area=get("geometry-area");
    expect(area.formula).toContain("p=\\frac{a+b+c}{2}");
    expect(Math.sqrt(21*(21-13)*(21-14)*(21-15))).toBe(84); // Heron for 13,14,15
    expect(get("derivative-product-exponential").answer).toBe("$f'(0)=2$");
    expect(get("absolute-value-derivative").answer).toBe("$f'(-2)=4$");
    expect(get("tangent-equation").answer).toBe("$y=4x-4$");
  });
  it("covers six additional core lessons and verifies their worked results",()=>{
    const ids=["derivative-chain","derivative-quotient","geometry-sine-law","geometry-cosine-law","arrangements","logarithm-base-change"];
    const byId=(id:string)=>MATH_HANDBOOK_TOPICS.find(topic=>topic.id===id);
    for(const id of ids){
      const topic=byId(id);
      expect(topic,id).toBeDefined();
      expect(topic!.formula).toContain("$");
      for(const locale of ["hy","en","ru"] as const){
        expect(topic!.steps[locale]).toHaveLength(3);
        expect(topic!.title[locale].length).toBeGreaterThan(4);
      }
    }
    expect(byId("derivative-chain")?.answer).toBe("$h'(1)=96$");
    expect(byId("derivative-quotient")?.answer).toBe("$f'(2)=-2$");
    expect(byId("geometry-sine-law")?.answer).toBe("$b=4\\sqrt3$");
    expect(byId("geometry-cosine-law")?.answer).toBe("$c=5$");
    expect(byId("arrangements")?.answer).toBe("$60$");
    expect(byId("logarithm-base-change")?.answer).toBe("$\\frac32$");
    const geom=findMathSection("matem-1",1,8)!;
    const expressions=findMathSection("matem-2",1,2)!;
    expect(mathTopicsForSection(geom).some(t=>t.id==="geometry-cosine-law")).toBe(true);
    expect(mathTopicsForSection(expressions).some(t=>t.id==="logarithm-base-change")).toBe(true);
    expect(4*Math.sin(Math.PI/3)/Math.sin(Math.PI/6)).toBeCloseTo(4*Math.sqrt(3));
  });
  it("includes the high-priority entrance-exam formula set with checked results", () => {
    const required = [
      "cube-identities", "trig-addition", "trig-double-angle", "line-equation", "solid-surface-areas",
      "trig-tan-cot", "trig-periodic-equations", "trig-reduction", "trig-product-sum",
      "triangle-area-sine", "trapezoid-area", "parallelogram-area",
      "cylinder-surface", "permutations",
    ];
    const byId = (id: string) => MATH_HANDBOOK_TOPICS.find(topic => topic.id === id);
    expect(MATH_HANDBOOK_TOPICS).toHaveLength(73);
    for (const id of required) {
      const topic = byId(id);
      expect(topic, id).toBeDefined();
      expect(topic!.formula, id).toContain("$");
      expect((topic!.formula.match(/\$/g) ?? []).length % 2, id).toBe(0);
      for (const locale of ["hy", "en", "ru"] as const) {
        expect(topic!.title[locale].length, id + " title " + locale).toBeGreaterThan(5);
        expect(topic!.steps[locale], id + " steps " + locale).toHaveLength(3);
        expect(topic!.mistake[locale].length, id + " mistake " + locale).toBeGreaterThan(10);
      }
    }
    expect(byId("cube-identities")?.answer).toBe("$x^3+6x^2+12x+8$");
    expect(byId("trig-double-angle")?.answer).toBe("$\\frac{24}{25}$");
    expect(byId("trig-tan-cot")?.answer).toContain("3");
    expect(byId("trig-periodic-equations")?.answer).toContain("\\mathbb Z");
    expect(byId("trig-reduction")?.answer).toBe("$\\frac12$");
    expect(byId("trig-product-sum")?.answer).toBe("$1+\\frac{\\sqrt3}{2}$");
    expect(byId("triangle-area-sine")?.answer).toBe("$12$");
    expect(byId("trapezoid-area")?.answer).toBe("$36$");
    expect(byId("parallelogram-area")?.answer).toBe("$20$");
    expect(byId("cylinder-surface")?.answer).toBe("$S_{lat}=20\\pi$, $S_{tot}=28\\pi$");
    expect(byId("permutations")?.answer).toBe("$24$");
    expect(byId("line-equation")?.answer).toBe("$y=2x$");
    expect(byId("solid-surface-areas")?.answer).toBe("$l=5$, $S_{lat}=15\\pi$, $S_{tot}=24\\pi$");
    expect(byId("geometry-area")?.formula).toContain("pr=");
    expect(byId("geometry-circles")?.formula).toContain("S_{sector}");
    expect(byId("dot-product")?.formula).toContain("\\cos\\theta");
    expect(0.5 * 6 * 8 * Math.sin(Math.PI / 6)).toBeCloseTo(12, 10);
    expect(4 * 3 * 2 * 1).toBe(24);
    const expressionSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ԱՐՏԱՀԱՅՏՈՒԹՅՈՒՆՆԵՐԻ"));
    const functionSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ՖՈՒՆԿՑԻԱՆԵՐ"));
    const planeSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ՀԱՐԹԱՉԱՓՈՒԹՅՈՒՆ"));
    const solidSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ՏԱՐԱԾԱՉԱՓՈՒԹՅՈՒՆ"));
    const combinatoricsSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ՄԻԱՑՈՒԹՅՈՒՆՆԵՐ"));
    expect(expressionSections.some(s => mathTopicsForSection(s).some(t => t.id === "cube-identities"))).toBe(true);
    const crossListedTrigonometry = ["trig-addition", "trig-double-angle", "trig-tan-cot", "trig-reduction", "trig-product-sum"];
    expect(expressionSections.some(s => crossListedTrigonometry.every(id => mathTopicsForSection(s).some(t => t.id === id)))).toBe(true);
    expect(functionSections.some(s => mathTopicsForSection(s).some(t => t.id === "trig-addition"))).toBe(true);
    const equationSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ՀԱՎԱՍԱՐՈՒՄՆԵՐ"));
    expect(equationSections.some(s => mathTopicsForSection(s).some(t => t.id === "trig-periodic-equations"))).toBe(true);
    expect(planeSections.some(s => mathTopicsForSection(s).some(t => t.id === "trapezoid-area"))).toBe(true);
    expect(solidSections.some(s => mathTopicsForSection(s).some(t => t.id === "cylinder-surface"))).toBe(true);
    expect(solidSections.some(s => mathTopicsForSection(s).some(t => t.id === "solid-surface-areas"))).toBe(true);
    const coordinateSections = MATH_HANDBOOK_SECTIONS.filter(s => s.title.includes("ԿՈՈՐԴԻՆԱՏՆԵՐԻ"));
    expect(coordinateSections.some(s => mathTopicsForSection(s).some(t => t.id === "line-equation"))).toBe(true);
    expect(combinatoricsSections.some(s => mathTopicsForSection(s).some(t => t.id === "permutations"))).toBe(true);
  });
  it("checks displayed formula conditions, special cases and variants",()=>{
    const get=(id:string)=>MATH_HANDBOOK_TOPICS.find(topic=>topic.id===id)!;
    expect(get("fractions").formula).toContain("\\div");
    expect(get("fractions").formula).toContain("c\\ne0");
    expect(get("percent").formula).toContain("A_{new}");
    expect(get("ratio").formula).toContain("b,d\\ne0");
    expect(get("logarithms").formula).toContain("a>0");
    expect(get("logarithms").formula).toContain("b>0");
    expect(get("quadratic-inequality").formula).toContain("2\\le x\\le3");
    expect(get("absolute-inequality").formula).toContain("|x|>a");
    expect(get("arithmetic-progression").formula).toContain("2a_1");
    expect(get("geometric-progression").formula).toContain("q=1");
    expect(get("geometric-progression-worked").formula).toContain("q=1");
    expect(get("linear-function").formula).toContain("x_2\\ne x_1");
    expect(get("quadratic-function").formula).toContain("a\\ne0");
    expect(get("geometry-area").formula).toContain("pr=");
    expect(get("geometry-circles").formula).toContain("S_{sector}");
    expect(get("dot-product").formula).toContain("\\cos\\theta");
    expect(get("dot-product").formula).toContain("\\vec a,\\vec b\\ne\\vec0");
    expect(get("combinations").formula).toContain("n,k\\in\\mathbb Z");
    expect(get("arrangements").formula).toContain("n,k\\in\\mathbb Z");
    expect(get("logarithm-properties").formula).toContain("x,y>0");
    expect(get("trig-tan-cot").formula).toContain("cos\\alpha\\ne0");
    expect(get("trig-periodic-equations").formula).toContain("angles in radians");
    expect(get("trig-reduction").formula).toContain("angles in radians");
    expect(get("permutations").formula).toContain("n\\in\\mathbb Z");
    expect(get("geometry-similarity").formula).toContain("k>0");
    expect(get("geometry-polygons").formula).toContain("n\\ge3");
    expect(new Set(MATH_HANDBOOK_TOPICS.map(topic=>topic.id)).size).toBe(73);
  });
  it("has complete multilingual manually worked lessons and no topic ID collisions",()=>{
    expect(MATH_HANDBOOK_TOPICS.length).toBeGreaterThanOrEqual(36);
    expect(new Set(MATH_HANDBOOK_TOPICS.map(t=>t.id)).size).toBe(MATH_HANDBOOK_TOPICS.length);
    for (const topic of MATH_HANDBOOK_TOPICS){
      expect(topic.formula).toBeTruthy();
      expect(topic.answer).toBeTruthy();
      for(const lang of ["hy","en","ru"] as const){
        expect(topic.title[lang].length).toBeGreaterThan(4);
        expect(topic.summary[lang].length).toBeGreaterThan(25);
        expect(topic.problem[lang].length).toBeGreaterThan(8);
        expect(topic.steps[lang].length).toBeGreaterThanOrEqual(3);
        for (const step of topic.steps[lang])expect(step.trim().length).toBeGreaterThan(2);
        expect(topic.mistake[lang].length).toBeGreaterThan(20);
      }
      expect(topic.title.hy).not.toBe(topic.title.en);
      expect(topic.title.ru).not.toBe(topic.title.en);
    }
  });
});
describe("Math mistake review",()=>{
  beforeEach(()=>window.localStorage.clear());
  const sample={id:"matem-1:1:3:1:2",book:"matem-1" as const,chapter:1,section:3,task:1,sub:2,kind:"open" as const,correct:"1.5",chosen:"2.5",prompt:"3x=4.5"};
  it("records wrong answers and deduplicates immediate double taps",()=>{
    recordMathMistake(sample);
    recordMathMistake(sample);
    expect(getMathMistakes()).toHaveLength(1);
    expect(getMathMistakes()[0]?.attempts).toBe(1);
    expect(getMathMistakes()[0]?.mastered).toBe(false);
  });
  it("marks mastered only after a mathematically correct retry",()=>{
    recordMathMistake(sample);
    expect(markMathMistakeMastered(sample.id,"1.4")).toBe(false);
    expect(getMathMistakes()[0]?.mastered).toBe(false);
    expect(markMathMistakeMastered(sample.id,"1,5")).toBe(true);
    expect(getMathMistakes()[0]?.mastered).toBe(true);
    removeMathMistake(sample.id);
    expect(getMathMistakes()).toHaveLength(0);
  });
  it("never records correct answers as mistakes",()=>{
    recordMathMistake({...sample,chosen:"1,5"});
    expect(getMathMistakes()).toHaveLength(0);
  });
  it("survives malformed saved JSON without crashing",()=>{
    localStorage.setItem("shtemarm:math-mistakes:v1","{not-json");
    expect(getMathMistakes()).toEqual([]);
    recordMathMistake(sample);
    expect(getMathMistakes()).toHaveLength(1);
  });
});
