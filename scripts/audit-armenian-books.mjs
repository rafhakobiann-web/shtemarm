#!/usr/bin/env node
/**
 * Structural audit for Armenian language volumes I–IV.
 * Supports the official Book I source bundle plus mc/num/set/seq/match
 * units in volumes II–IV. It never rewrites source content or guesses answers.
 */
import { readFile } from "node:fs/promises";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const titles = [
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

function fail(message) {
  console.error(`FAIL ${message}`);
  failures += 1;
}
function validOptions(options, expectedKeys = ["1", "2", "3", "4"]) {
  return options && typeof options === "object" &&
    Object.keys(options).length === expectedKeys.length &&
    expectedKeys.every((key) => typeof options[key] === "string" && options[key].trim());
}
function auditMc(question, where) {
  if (!question || typeof question.n !== "string" || !question.n.trim() ||
      typeof question.stem !== "string" || !question.stem.trim() ||
      !validOptions(question.options) ||
      !["1", "2", "3", "4"].includes(String(question.answer)) ||
      !question.options[String(question.answer)]) {
    fail(`${where}: malformed MC record`);
    return false;
  }
  return true;
}
function auditNum(question, where) {
  if (!question || typeof question.n !== "string" || !question.n.trim() ||
      typeof question.stem !== "string" || !question.stem.trim() ||
      typeof question.answer !== "string" || !question.answer.trim()) {
    fail(`${where}: malformed short-answer record`);
    return false;
  }
  return true;
}

async function auditBookOne() {
  const sections = [];
  let mcCount = 0;
  let shortCount = 0;
  let reviewRequired = 0;
  for (let n = 1; n <= 8; n += 1) {
    const path = `public/data/armenian-official-1-section${n}.json`;
    let source;
    try {
      source = await readJson(path);
    } catch (error) {
      fail(`Book I section ${n}: ${error.message}`);
      continue;
    }
    if (source.volume !== 1 || source.section !== n || source.title !== titles[n - 1] ||
        source.original !== true || !Array.isArray(source.mc) ||
        !Array.isArray(source.short) || !Array.isArray(source.reviewRequiredMC)) {
      fail(`Book I section ${n}: source metadata or arrays are invalid`);
      continue;
    }
    for (const [kind, rows] of [["MC", source.mc], ["short", source.short]]) {
      rows.forEach((q, index) => {
        if (q.n !== String(index + 1)) fail(`Book I section ${n} ${kind}: expected question ${index + 1}, got ${q.n}`);
        if (kind === "MC") {
          if (q.reviewRequired) {
            reviewRequired += 1;
            if (!q.raw || !["1", "2", "3", "4"].includes(String(q.answer))) {
              fail(`Book I section ${n}, MC ${q.n}: incomplete review record`);
            }
          } else if (!auditMc(q, `Book I section ${n}, MC ${q.n}`)) {
            // already reported
          }
        } else {
          auditNum(q, `Book I section ${n}, short ${q.n}`);
        }
      });
    }
    mcCount += source.mc.length;
    shortCount += source.short.length;
    sections.push(source);
  }

  let assertionCount = 0;
  try {
    const assertions = await readJson("public/data/armenian-official-1-assertions.json");
    if (assertions.volume !== 1 || assertions.name !== "Պնդումների փունջ" ||
        !Array.isArray(assertions.groups) || assertions.groups.length !== 48) {
      fail("Book I assertions: expected 48 groups");
    } else {
      assertions.groups.forEach((group, i) => {
        if (group.n !== String(i + 1) || !Array.isArray(group.questions) || group.questions.length !== 6) {
          fail(`Book I assertion group ${i + 1}: expected 6 statements`);
          return;
        }
        group.questions.forEach((q, j) => {
          if (q.n !== String(j + 1) || !q.stem?.trim() ||
              !["1", "2"].includes(String(q.answer)) ||
              !validOptions(q.options, ["1", "2", "3"])) {
            fail(`Book I assertion group ${i + 1}, statement ${j + 1}: malformed`);
          }
        });
        assertionCount += group.questions.length;
      });
    }
  } catch (error) {
    fail(`Book I assertions: ${error.message}`);
  }

  try {
    const corrections = await readJson("public/data/armenian-official-1-diagrams.json");
    const expected = { "89":112, "90":112, "91":112, "92":113, "93":113, "94":113, "95":113, "97":114, "98":114 };
    if (corrections.volume !== 1 || corrections.section !== 4 ||
        Object.keys(corrections.items ?? {}).sort().join(",") !== Object.keys(expected).sort().join(",")) {
      fail("Book I diagrams: expected all nine source corrections");
    } else {
      const source4 = sections.find((s) => s.section === 4);
      for (const [n, page] of Object.entries(expected)) {
        const raw = source4?.mc.find((q) => q.n === n);
        const fix = corrections.items[n];
        if (!raw?.reviewRequired || raw.answer !== fix.answer || raw.page !== page ||
            fix.pdfPage !== page || !fix.stem?.trim() || !validOptions(fix.options) ||
            !["1", "2", "3", "4"].every((key) => {
              const diagram = fix.diagramOptions?.[key];
              return Array.isArray(diagram?.nodes) && diagram.nodes.length > 0 &&
                Array.isArray(diagram.branches) && Array.isArray(diagram.equals);
            })) {
          fail(`Book I diagram ${n}: source page, answer, options, or diagram is incomplete`);
        }
      }
    }
  } catch (error) {
    fail(`Book I diagrams: ${error.message}`);
  }

  const sourceTasks = mcCount + shortCount + assertionCount;
  console.log(`Գիրք I (բնօրինակային տվյալներ): ${mcCount} ընտրովի + ${shortCount} կարճ պատասխանով + ${assertionCount} պնդում = ${sourceTasks}; 8/8 բաժին; ${reviewRequired} diagram source records checked against correction asset.`);
  return sourceTasks;
}

async function auditVolumesTwoToFour() {
  let allTotal = 0;
  for (let volume = 2; volume <= 4; volume += 1) {
    const path = `public/data/armenian-book${volume}.json`;
    let book;
    try {
      book = await readJson(path);
    } catch (error) {
      fail(`Book ${volume}: ${error.message}`);
      continue;
    }
    if (book.id !== `armenian-book${volume}` || !Array.isArray(book.sections)) {
      fail(`Book ${volume}: invalid id or sections`);
      continue;
    }

    const seenSections = new Set();
    const seenUnits = new Set();
    const presentTitles = new Set();
    let mcCount = 0;
    let numCount = 0;
    let setCount = 0;
    let emptyPendingUnits = 0;
    let suspiciousTextRecords = 0;

    for (const section of book.sections) {
      if (!Number.isInteger(section.n) || section.n < 1 || section.n > 8 ||
          !Array.isArray(section.units)) {
        fail(`Book ${volume}: malformed section`);
        continue;
      }
      if (seenSections.has(section.n)) fail(`Book ${volume}: duplicate section number ${section.n}`);
      seenSections.add(section.n);
      if (section.title) presentTitles.add(section.title);
      if (section.title !== titles[section.n - 1]) {
        fail(`Book ${volume}, section ${section.n}: unexpected official title`);
      }

      for (const unit of section.units) {
        if (!unit.id || seenUnits.has(unit.id)) fail(`Book ${volume}: missing/duplicate unit id ${unit.id ?? "(empty)"}`);
        seenUnits.add(unit.id);
        if (!["mc", "num", "set", "seq", "match"].includes(unit.kind)) {
          fail(`Book ${volume}, section ${section.n}, unit ${unit.id}: unsupported kind ${unit.kind}`);
          continue;
        }

        if (unit.kind === "mc" || unit.kind === "num") {
          if (!Array.isArray(unit.questions)) {
            fail(`Book ${volume}, section ${section.n}, unit ${unit.id}: questions array missing`);
            continue;
          }
          const seenNumbers = new Set();
          unit.questions.forEach((q) => {
            if (seenNumbers.has(q.n)) fail(`Book ${volume}, section ${section.n}, unit ${unit.id}: duplicate printed number ${q.n}`);
            seenNumbers.add(q.n);
            if (unit.kind === "mc") {
              auditMc(q, `Book ${volume}, section ${section.n}, question ${q.n}`);
              mcCount += 1;
              if (/[—–]/u.test([q.stem, ...Object.values(q.options ?? {})].join(" "))) suspiciousTextRecords += 1;
            } else {
              auditNum(q, `Book ${volume}, section ${section.n}, question ${q.n}`);
              numCount += 1;
              if (/[—–]/u.test(q.stem)) suspiciousTextRecords += 1;
            }
          });
          if (unit.questions.length === 0) emptyPendingUnits += 1;
        } else if (unit.kind === "set" || unit.kind === "seq") {
          if (typeof unit.passage !== "string" || !unit.passage.trim() ||
              !Array.isArray(unit.answer) || unit.answer.length === 0 ||
              unit.answer.some((item) => !Number.isFinite(Number(item)))) {
            fail(`Book ${volume}, section ${section.n}, unit ${unit.id}: malformed ${unit.kind} task`);
          } else {
            setCount += 1;
          }
          if (/[—–]/u.test(unit.passage ?? "")) suspiciousTextRecords += 1;
        } else {
          if (typeof unit.passage !== "string" || !unit.passage.trim() ||
              !unit.answer || typeof unit.answer !== "object" || Array.isArray(unit.answer) ||
              Object.keys(unit.answer).length === 0) {
            fail(`Book ${volume}, section ${section.n}, unit ${unit.id}: malformed match task`);
          } else {
            setCount += 1;
          }
        }
      }
    }

    const missing = titles.filter((title) => !presentTitles.has(title));
    const total = mcCount + numCount + setCount;
    allTotal += total;
    console.log(`Գիրք ${volume}: ${total} աղբյուրային միավոր (${mcCount} MC + ${numCount} կարճ պատասխան + ${setCount} set/seq/match), ${seenSections.size}/8 բաժին։`);
    if (missing.length) console.warn(`  Բացակայող բաժիններ՝ ${missing.join(" · ")}`);
    if (emptyPendingUnits) console.warn(`  Դատարկ սպասման միավորներ՝ ${emptyPendingUnits} (չեն հաշվվել որպես ներմուծված առաջադրանք)`);
    if (suspiciousTextRecords) console.warn(`  Երկար գծիկ պարունակող գրառումներ՝ ${suspiciousTextRecords}. Պետք է համեմատել PDF-ի հետ, ոչ թե ավտոմատ ուղղել։`);
  }
  return allTotal;
}

const bookOneTotal = await auditBookOne();
const otherTotals = await auditVolumesTwoToFour();
if (failures) {
  console.error(`Աուդիտը ձախողվեց՝ ${failures} կառուցվածքային խնդիր։`);
  process.exitCode = 1;
} else {
  console.log(`Կառուցվածքային աուդիտն անցավ։ Բոլոր գրքերում հաշվված աղբյուրային միավորներ՝ ${bookOneTotal + otherTotals}։ Բաժինների բացակայությունն ու OCR-ի աղբյուրային ճշտությունը առանձին են ներկայացվում և չեն համարվում կառուցվածքային թեստի հաջողության ապացույց։`);
}
