# Mathematics formula completeness audit

## Current verified inventory
- 73 handbook lessons after fourteen new exam-focused additions.
- Two original-format math books and 46/46 indexed sections aligned by book, chapter, section, title, page range and task count.
- 5,676 question records in the question bank.
- Lessons include Armenian, English and Russian explanations, worked examples and common mistakes.

## Subject-separated formula pages

The formula library is now organized by subject rather than combining unrelated sciences on the mathematics page:
- `/formulas` is the subject-selection page.
- Mathematics opens the dedicated `/math-handbook` topic catalogue.
- Physics, Chemistry and Biology open `/science-formulas?subject=...`, each filtered to one subject.
- The former combined science-formula block has been removed from the mathematics handbook.
- Armenian section headings are displayed in normal sentence-style casing instead of all capitals.
- Explore links to the subject-selection page.

Current science catalogue counts are 15 Physics, 7 Chemistry and 3 Biology entries. These are current catalogue counts, not a complete claim about every source-book formula.

## Formula review of the current website catalogue — 73/73 topics

The handbook contains 73 unique mathematics topics across 11 categories. Every displayed `formula` field in the seven handbook modules was extracted and reviewed for mathematical notation, duplicate IDs, domain restrictions, special cases, and consistency with the adjacent lesson explanation.

This pass improves the displayed rules in these areas:
- Fractions, percentages and proportions: show all four fraction operations, percent increase/decrease multipliers, and nonzero denominator/divisor conditions.
- Logarithms: state valid base and positive-argument conditions in the definition and product/power laws.
- Inequalities: show the solved interval for the quadratic example and both strict absolute-value cases.
- Progressions: include the second arithmetic-series form and the geometric-series special case for q = 1, including the worked lesson.
- Functions and geometry: state slope and quadratic-function conditions; add triangle inradius/circumradius and circle-sector area relations.
- Vectors and counting: include vector magnitude/angle relation, nonzero-vector conditions, and integer/range restrictions.
- Trigonometry: state tangent/cotangent denominator conditions and clarify radian use in periodic equations and reduction identities.
- Similarity, polygons and permutations: state the scale-factor and integer-domain conditions.

The formula audit is limited to the handbook's 73 displayed lessons. It does not yet prove that every formula or identity appearing anywhere in both source PDFs is represented. The separate rendered-page comparison remains open below.

## Added in this pass
1. Cubes of a sum and difference.
2. Sine/cosine sum and difference identities.
3. Double-angle identities.
4. Triangle area from two sides and the included angle.
5. Trapezoid area.
6. Parallelogram area.
7. Cylinder lateral and total surface area.
8. Permutations.
9. Tangent and cotangent identities.
10. General trigonometric-equation solutions.
11. Trigonometric reduction formulas.
12. Product-to-sum identities.
13. Coordinate line equation through two points.
14. Lateral and total surface areas of prisms, regular pyramids and cones.

These lessons map to existing workbook topic categories. A category link is a study aid, not proof that every exercise in a section uses that formula.


## New findings from source-PDF text extraction
- A page-aware extraction pass processed both source PDFs: Math I has 288/288 pages with extractable text and 316 formula-like candidate lines; Math II has 320/320 pages with extractable text and 355 candidate lines. Candidate lines include exercise statements, not only standalone identities.
- The text layer contains legacy-font Armenian encoding errors on some pages; mathematical symbols and much of the formula text remain available. This pass is evidence for topic selection, not a fully human-verified formula census.
- Repeated trigonometric expressions and equation exercises appear in Math I around PDF pages 14–34, 39–54 and 237–240; Math II around pages 18–35, 41–54, 161–172 and 257–259.
- Coordinate/vector exercises include line equations and vector-angle questions in Math I around pages 134–146 and Math II around pages 144–158.
- Solid-geometry exercises include cylinder, cone, prism and pyramid questions in Math I around pages 211–220 and 275–285, and Math II around pages 219–227 and 308–318. New surface-area coverage supplements the existing volume lessons.
- The earlier 67-topic handbook already covered sine/cosine definitions, the Pythagorean identity, angle addition/subtraction and double-angle identities. It did not have standalone lessons for tangent/cotangent ratios, general trigonometric-equation solutions, reduction formulas, or product-to-sum transformations. Four multilingual lessons for these source-relevant families were added, followed by coordinate-line and solid-surface-area coverage.

## High-priority source-audit queue
A previous heuristic scan flagged 626 possible flattened mathematical-expression prompts in SVG-linked explanation text: 354 in Math I and 272 in Math II. These are candidates only, not confirmed errors or missing formulas.

Review in source PDF order:
- Math I, chapter 2, section 5: 120 candidates.
- Math I, chapter 3, section 2: 222.
- Math II, chapter 2, section 4: 73.
- Math II, chapter 3, section 4: 199.
- Math I, chapter 3, section 1: 12.

A zero-candidate section is not proven error-free; it was simply not flagged by the heuristic.

## Formula-family checklist for source comparison
This is a checklist, not a claim that each item is absent:
- Algebraic identities: cube identities, factorization patterns, rational-expression restrictions.
- Powers/radicals: rational exponents, nth-root properties and domain restrictions.
- Equations/inequalities: parameter cases, rational inequalities, sign charts, absolute-value cases.
- Functions/calculus: inverse/composite functions, exponential/logarithmic equations, derivatives of trigonometric/logarithmic functions where present in the syllabus.
- Trigonometry: addition/subtraction, double-angle, reduction and product/sum identities as required by the source.
- Plane geometry: triangle-area variants, quadrilaterals, circle/chord/tangent relations, polygon areas and angle properties.
- Solid geometry: lateral/total surface areas of prisms, pyramids, cylinders and cones, plus volumes.
- Coordinates/vectors: line equations, slopes, vector length, scalar product and angle relations.
- Combinatorics/probability: permutations, arrangements, combinations, repeated selections and probability rules.

## Release gates
1. Compare candidates and formula families against both original PDFs page by page.
2. Add only source-supported variants; record book/chapter/section/task and PDF page.
3. Verify domain conditions, signs, units, special cases and worked arithmetic.
4. Run focused handbook tests, math validators, full tests and production build.
5. Inspect 320px, 390px and desktop layouts in light/dark themes.

Do not claim full source-PDF completeness until the rendered-page comparison is finished. Keep PR #310 unmerged and do not deploy to the live Lovable site before approval.


## Automated source PDF extraction
- Page-indexed text extraction completed for both original PDFs: 288/288 Math I pages and 320/320 Math II pages have extractable text. A supplementary pass has extracted candidate text on PDF pages 101 onward; the candidate lines still require visual verification against rendered pages. Legacy-font Armenian encoding is garbled in portions of the extracted text; candidate lines must still be reviewed against rendered pages before confirming every individual formula.
