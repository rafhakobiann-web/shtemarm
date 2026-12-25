import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  SCIENCE_FORMULAS, SCIENCE_SUBJECT_LABELS, scienceFormulasFor,
  scienceFormulaCountBySubject,
} from "@/lib/scienceFormulaHandbook";

const load = (name: string) => JSON.parse(readFileSync("public/data/" + name + ".json", "utf8"));

describe("science formula handbook", () => {
  it("keeps a unique, non-empty multilingual formula catalogue", () => {
    expect(new Set(SCIENCE_FORMULAS.map(item => item.id)).size).toBe(SCIENCE_FORMULAS.length);
    expect(SCIENCE_FORMULAS.length).toBeGreaterThanOrEqual(25);
    for (const item of SCIENCE_FORMULAS) {
      expect(item.formula, item.id).toContain("$");
      expect((item.formula.match(/\$/g) ?? []).length % 2, item.id).toBe(0);
      expect(item.applications.length, item.id).toBeGreaterThan(0);
      for (const locale of ["hy", "en", "ru"] as const) {
        expect(item.topic[locale].length, item.id + " topic " + locale).toBeGreaterThan(2);
        expect(item.meaning[locale].length, item.id + " meaning " + locale).toBeGreaterThan(8);
        expect(item.variables[locale].length, item.id + " variables " + locale).toBeGreaterThan(8);
        expect(item.example[locale].length, item.id + " example " + locale).toBeGreaterThan(8);
        expect(item.sourceNote[locale].length, item.id + " source " + locale).toBeGreaterThan(8);
      }
    }
    expect(SCIENCE_SUBJECT_LABELS.physics.hy).toBe("Ֆիզիկա");
    expect(SCIENCE_SUBJECT_LABELS.chemistry.hy).toBe("Քիմիա");
    expect(SCIENCE_SUBJECT_LABELS.biology.hy).toBe("Կենսաբանություն");
  });

  it("provides formula entries for each science subject and consistent counts", () => {
    const counts = scienceFormulaCountBySubject();
    expect(counts.physics).toBe(15);
    expect(counts.chemistry).toBe(7);
    expect(counts.biology).toBe(3);
    expect(counts.physics + counts.chemistry + counts.biology).toBe(SCIENCE_FORMULAS.length);
  });

  it("maps physics formulas to the existing practice-topic headings", () => {
    const physicsTopics = SCIENCE_FORMULAS.filter(item => item.subject === "physics")
      .flatMap(item => item.applications.map(application => application.hy));
    for (const topic of ["Մեխանիկա", "Էներգիա", "Ջերմային երևույթներ", "Էլեկտրականություն", "Օպտիկա"])
      expect(physicsTopics).toContain(topic);
  });

  it("maps chemistry formulas to the existing practice-topic headings", () => {
    const topics = SCIENCE_FORMULAS.filter(item => item.subject === "chemistry")
      .flatMap(item => item.applications.map(application => application.hy));
    for (const topic of ["Ատոմի կառուցվածք", "Թթուներ և հիմքեր", "Ռեակցիաներ", "Օրգանական քիմիա"])
      expect(topics).toContain(topic);
  });

  it("maps biology formulas to the source-indexed chapter headings", () => {
    const topics = SCIENCE_FORMULAS.filter(item => item.subject === "biology")
      .flatMap(item => item.applications.map(application => application.hy));
    for (const topic of [
      "Բջջի կառուցվածքը, նյութափոխանակությունը և էներգիան",
      "Բազմացում, ժառանգականություն և փոփոխականություն",
      "Խնդիրներ",
    ]) expect(topics).toContain(topic);
  });

  it("uses only topic headings present in the repository's current subject indexes", () => {
    const physics = load("original-physics");
    const chemistry = load("original-chemistry");
    const biology3 = load("biology-original-volume3-index");
    const biology4 = load("biology-original-volume4-index");
    const headings = {
      physics: new Set(physics.sections.map((section: { title?: string; label?: string }) => section.title ?? section.label)),
      chemistry: new Set(chemistry.sections.map((section: { title?: string; label?: string }) => section.title ?? section.label)),
      biology: new Set([...biology3.chapters, ...biology4.chapters].map((chapter: { title: string }) => chapter.title)),
    };
    for (const item of SCIENCE_FORMULAS) {
      for (const application of item.applications) {
        expect(headings[item.subject].has(application.hy), item.id + " -> " + application.hy).toBe(true);
      }
    }
  });

  it("filters by subject and Armenian topic, formula or application text", () => {
    expect(scienceFormulasFor("physics").length).toBe(15);
    expect(scienceFormulasFor("chemistry", "կոնցենտրացիա").map(item => item.id)).toContain("chem-concentration");
    expect(scienceFormulasFor("biology", "ժառանգականություն").map(item => item.id)).toContain("bio-genetics-probability");
    expect(scienceFormulasFor("physics", "not-a-real-formula")).toHaveLength(0);
  });
});
