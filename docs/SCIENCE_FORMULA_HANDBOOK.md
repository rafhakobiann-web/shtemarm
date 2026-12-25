# Formula handbook — scope, mappings and verification

## User-facing location

The handbook is available from the Explore tools directory and from the Physics/Chemistry subject pages. It is currently rendered inside the Mathematics handbook route so the existing KaTeX renderer, language selector and search field are reused.

## Current inventory

| Area | Existing indexed content | Formula lessons in handbook |
| --- | --- | ---: |
| Mathematics | 2 question books, 46 indexed sections | 71 |
| Physics | Practice headings: Mechanics, Energy, Thermal phenomena, Electricity, Optics; original 2017 source PDFs are scanned | 15 |
| Chemistry | Practice headings: Atomic structure, Periodic table, Chemical bond, Acids and bases, Reactions, Organic chemistry | 7 |
| Biology | Original-index chapters in volumes III–IV, including cell/metabolism, heredity and problems | 3 |

Every science formula record has Armenian, English and Russian title, explanation, variable/unit notes, a worked example, and one or more mapped topic headings. The existing mathematics lessons retain their own worked examples and common-mistake notes.

Mathematics was expanded from 59 to 71 lessons in the same Draft PR with twelve exam-focused additions. The additions cover cubic identities; sine/cosine addition and double-angle identities; triangle, trapezoid and parallelogram areas; cylinder surface area; permutations; tangent/cotangent identities; general trigonometric-equation solutions; reduction formulas; and product-to-sum identities. Each has Armenian, English and Russian explanations, worked examples and common-mistake notes. Trigonometric identities are cross-listed into expression-transformation sections, while general trigonometric equations are linked to equation sections. This is an incremental expansion, not a completed source-by-source audit.

## Mapping rules

- Mathematics links are generated from the 46 actual mathematics workbook section headings and the existing category mapping. A category match means a topic-level suggestion, not that every task in the section uses every formula.
- Physics application labels are matched against the current Shtemarm physics practice-bank section headings. The two 2017 source PDFs are scanned image documents; their full topic-by-topic formula contents have **not** been independently transcribed. Do not claim that the practice headings are a verified index of every formula in the scanned originals.
- Chemistry application labels are matched against the current Shtemarm chemistry practice-bank headings. That bank is explicitly authored practice, not an official GTC question-book transcription.
- Biology application labels are checked against the source-indexed chapter headings in volumes III and IV. The source books remain partly transcribed; formula coverage in this initial catalogue is limited to quantitative topics.

## Important completeness status

This is a substantial, searchable starting catalogue, **not yet a claim that every formula in every source book has been captured**. In particular:
1. Physics needs page-by-page review of the scanned 2017 PDFs, including diagrams and formula variants.
2. Chemistry needs a source syllabus/book index before the practice-only headings can be treated as a complete official topic map.
3. Biology needs review of all chapter exercises to identify any additional quantitative relationships.
4. Mathematics needs a formula-by-formula comparison with both original workbooks; its current 71 lessons are not a guarantee that every possible identity or method in every task is represented.

Do not mark the catalogue “complete” until these source audits and a second-person content review are finished.

## Automated checks

`src/test/science-formula-handbook.test.ts` checks:
- unique formula IDs and non-empty Armenian/English/Russian fields;
- paired math delimiters;
- presence and counts by subject;
- each linked topic heading against the repository's current physics, chemistry or biology source index;
- search filtering.

The existing `src/test/math-handbook.test.ts` continues to validate mathematics section alignment and formula lesson integrity.

## Release gate

Run the science/math handbook tests, the full test suite and production build. Inspect the page at 320px, 390px and desktop widths, in light and dark themes. Keep this work in a Draft PR; do not merge or deploy to Lovable Production until the checks and source audits pass.
