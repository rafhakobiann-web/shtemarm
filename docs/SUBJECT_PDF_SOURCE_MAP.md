# Subject PDF source map

This map records the user's existing source-book files and the corresponding Shtemarm data entry points. It is an implementation checklist, not a claim that every page has been fully transcribed or manually verified.

## Source-to-subject mapping

| Subject | Existing PDF files | Current application data | Source-status rule |
|---|---|---|---|
| Mathematics | `matem-1.pdf`, `matem-2.pdf` (also stored in `public/math/books/`) | `math-books-index.json`, `math-text-questions*.json`, `math-transcriptions/` | Preserve printed task structure, answer formats, and source page references; audit all sections before declaring complete. |
| English | `angl-1.pdf`, `angl-2.pdf`, `angl-3.pdf` | `book1.json`, `book2.json`, `book3.json` | Keep each book and section distinct; preserve original passage context and answer formats; mark incomplete sections honestly. |
| Armenian language and literature | `hayoc-1.pdf` through `hayoc-4.pdf` | `armenian-official-1-section*.json`, `armenian-official-1-assertions.json`, `armenian-book{1..4}.json` | Volume I has a source-transcribed route with review gates. Volumes II–IV must remain clearly labeled as authored practice until their source questions are independently verified. |
| Armenian history | `patm-1.pdf`, `patm-2.pdf`, `patm-3.pdf` | `history-book{1..3}.json`, `history-bank-book1.json` | Validate each book's section boundaries, task IDs, answer keys, and duplicate numbering against its own PDF. |
| Biology | `kensab-1.pdf` through `kensab-4.pdf` | `bio-book{1..4}.json`, `biology-extended-book{3,4}.json`, `biology-pending-book{3,4}.json` | Keep numbered source tasks separate from authored practice and from pending/review-required transcriptions. Never infer completeness from a raw item count alone. |
| Physics | `fizika-1_compressed.pdf`, `fizika-2_compressed.pdf` | `physics-original-book{1,2}.json`, `physics-book{1,2}.json` | Distinguish the partial source-transcribed banks from the separate authored practice banks. Verify diagrams, units, formulas, and answer keys before release. |

## Required rework sequence

1. Build a per-volume inventory from the PDF contents pages: section titles, printed page ranges, answer-key page ranges, and task numbering.
2. Compare the inventory with the corresponding JSON bank. Report missing, duplicated, malformed, and unverified items separately.
3. Preserve existing internal IDs wherever possible so saved progress and mistake-review records remain valid.
4. Keep source-transcribed tasks, authored practice, and pending OCR/manual review in separate, explicit states.
5. Validate every answer against the PDF answer key. For diagrams, tables, formulas, and matching/sequence tasks, inspect the rendered PDF page rather than trusting extracted text alone.
6. Run the subject-specific tests plus the full build/test suite. Do not mark a subject complete or unlock a section just because a JSON file exists.

## Repository and Library boundary

The two mathematics PDFs are already committed under `public/math/books/`. The English, Armenian language, history, biology, and physics source PDFs are available in the user's ChatGPT Library, but are not currently committed as raw PDF files in this repository. Avoid adding duplicate or very large raw PDFs to Git history merely to make them available to the app; the deployed app should consume validated, appropriately licensed study data and retain clear source/page provenance.

## Release rule

Do not deploy these content changes to Lovable Production until source coverage, answer-key integrity, mobile rendering, and the full test/build checks pass. A PDF-derived section with unresolved transcription or answer uncertainty must remain visibly marked as under review.
