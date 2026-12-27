#!/usr/bin/env node
/**
 * Audit Armenian language volumes II–IV without rewriting source questions.
 * Structural failures exit non-zero. Suspicious em/en dashes are reported for
 * human source review because hyphens may be intentional blanks in spelling tasks.
 */
import { readFile } from "node:fs/promises";

const files = [2, 3, 4].map((volume) => `public/data/armenian-book${volume}.json`);
const officialSections = [
  "Հնչյունաբանություն",
  "Բառագիտություն",
  "Ձևաբանություն",
  "Շարահյուսություն",
  "Կապակցված խոսք",
  "Ընդհանուր գիտելիքներ հայոց լեզվի մասին",
  "Ոճագիտություն",
  "Գրականություն",
];
let failures = 0;

for (let i = 0; i < files.length; i += 1) {
  const volume = i + 2;
  const path = files[i];
  let book;
  try {
    book = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    console.error(`FAIL Գիրք ${volume}: ${path}: ${error.message}`);
    failures += 1;
    continue;
  }

  if (book.id !== `armenian-book${volume}` || !Array.isArray(book.sections)) {
    console.error(`FAIL Գիրք ${volume}: սխալ id կամ sections կառուցվածք`);
    failures += 1;
    continue;
  }

  const seenSections = new Set();
  const seenUnitIds = new Set();
  let questionCount = 0;
  let suspiciousQuestions = 0;
  let malformedQuestions = 0;
  const presentTitles = [];

  for (const section of book.sections) {
    if (!Number.isInteger(section.n) || !Array.isArray(section.units)) {
      console.error(`FAIL Գիրք ${volume}: բաժնի կառուցվածքը սխալ է`);
      failures += 1;
      continue;
    }
    if (seenSections.has(section.n)) {
      console.error(`FAIL Գիրք ${volume}: կրկնվող բաժնի համար ${section.n}`);
      failures += 1;
    }
    seenSections.add(section.n);
    if (section.title) presentTitles.push(section.title);

    for (const unit of section.units) {
      if (!unit.id || seenUnitIds.has(unit.id)) {
        console.error(`FAIL Գիրք ${volume}: բացակայող կամ կրկնվող unit id՝ ${unit.id ?? "(empty)"}`);
        failures += 1;
      }
      seenUnitIds.add(unit.id);
      if (unit.kind !== "mc" || !Array.isArray(unit.questions)) {
        console.error(`FAIL Գիրք ${volume}: չաջակցվող unit՝ ${unit.id}`);
        failures += 1;
        continue;
      }

      const seenNumbers = new Set();
      for (const question of unit.questions) {
        questionCount += 1;
        const options = question.options ?? {};
        const optionKeys = Object.keys(options);
        const valid =
          typeof question.n === "string" &&
          question.n.length > 0 &&
          typeof question.stem === "string" &&
          question.stem.trim().length > 0 &&
          optionKeys.length === 4 &&
          ["1", "2", "3", "4"].every((key) => typeof options[key] === "string" && options[key].trim()) &&
          ["1", "2", "3", "4"].includes(String(question.answer)) &&
          typeof options[String(question.answer)] === "string";

        if (!valid) {
          malformedQuestions += 1;
          console.error(`FAIL Գիրք ${volume}, բաժին ${section.n}, հարց ${question.n}: սխալ հարցի կամ պատասխանի կառուցվածք`);
        }
        if (seenNumbers.has(question.n)) {
          console.error(`FAIL Գիրք ${volume}, բաժին ${section.n}: կրկնվող տպագիր հարցահամար ${question.n}`);
          failures += 1;
        }
        seenNumbers.add(question.n);

        const visibleText = [question.stem, ...Object.values(options)].join(" ");
        if (/[—–]/u.test(visibleText)) suspiciousQuestions += 1;
      }
    }
  }

  const missing = officialSections.filter((title) => !presentTitles.includes(title));
  console.log(
    `Գիրք ${volume}: ${questionCount} հարց, ${seenSections.size}/8 բաժին, ${suspiciousQuestions} կասկածելի գծիկ պարունակող հարց, ${malformedQuestions} կառուցվածքային սխալ։`,
  );
  if (missing.length) console.warn(`  Չներկայացված պաշտոնական բաժիններ՝ ${missing.join(" · ")}`);
  if (suspiciousQuestions) console.warn("  Պահանջվում է բնօրինակի էջային համեմատություն. գծիկները ավտոմատ չեն փոխարինվում։");
  failures += malformedQuestions;
}

if (failures) {
  console.error(`Աուդիտը ձախողվեց՝ ${failures} կառուցվածքային խնդիր։`);
  process.exitCode = 1;
} else {
  console.log("Կառուցվածքային ստուգումն անցավ։ Սա չի հավաստում տեքստի կամ պատասխանների աղբյուրային ճշտությունը։");
}
