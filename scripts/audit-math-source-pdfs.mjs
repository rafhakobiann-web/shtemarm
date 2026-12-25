import { readFile, mkdir, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const sources = [
  "public/matem-1 (1).pdf",
  "public/matem-2 (1).pdf",
];
const formulaPattern = /(?:=|≤|≥|≈|≠|√|π|∑|∏|∫|∞|\b(?:sin|cos|tan|cot|tg|ctg|log|ln|arcsin|arccos|arctg)\b|\b\d+\s*%|[a-zA-Z]\s*\^\s*\d)/i;
const normalize = (value) => value.replace(/\s+/g, " ").trim();
const report = {
  generatedAt: new Date().toISOString(),
  note: "Extracted text-layer formula candidates only; image-only/scanned pages are reported separately and are not OCR-verified.",
  books: [],
};

for (const source of sources) {
  const bytes = new Uint8Array(await readFile(resolve(source)));
  const task = getDocument({ data: bytes, useSystemFonts: true, isEvalSupported: false, verbosity: 0 });
  const pdf = await task.promise;
  const pages = [];
  let textPages = 0;
  let formulaCount = 0;

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines = [];
    let current = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      current += item.str;
      if (item.hasEOL) {
        const line = normalize(current);
        if (line) lines.push(line);
        current = "";
      } else {
        current += " ";
      }
    }
    const finalLine = normalize(current);
    if (finalLine) lines.push(finalLine);
    const nonEmpty = lines.filter(Boolean);
    if (nonEmpty.length) textPages += 1;
    const snippets = nonEmpty
      .filter((line) => formulaPattern.test(line))
      .map((line) => line.slice(0, 500));
    formulaCount += snippets.length;
    if (snippets.length || nonEmpty.length === 0) {
      pages.push({
        pdfPage: pageNumber,
        hasTextLayer: nonEmpty.length > 0,
        textLineCount: nonEmpty.length,
        formulaCandidates: snippets,
      });
    }
    page.cleanup();
  }

  report.books.push({
    source: basename(source),
    pdfPages: pdf.numPages,
    pagesWithTextLayer: textPages,
    pagesWithoutExtractableText: pdf.numPages - textPages,
    formulaCandidateLines: formulaCount,
    pageResults: pages,
  });
  await pdf.destroy();
}

await mkdir("artifacts", { recursive: true });
const output = "artifacts/math-source-formula-audit.json";
await writeFile(output, JSON.stringify(report, null, 2) + "\n", "utf8");
for (const book of report.books) {
  console.log(
    `${book.source}: ${book.pdfPages} pages; ${book.pagesWithTextLayer} with text; ${book.pagesWithoutExtractableText} without extractable text; ${book.formulaCandidateLines} formula candidates`,
  );
}
console.log(`Wrote ${output}`);
