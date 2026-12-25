# Mathematics formula completeness audit

## Current verified inventory
- 67 handbook lessons after eight new exam-focused additions.
- Two original-format math books and 46/46 indexed sections aligned by book, chapter, section, title, page range and task count.
- 5,676 question records in the question bank.
- Lessons include Armenian, English and Russian explanations, worked examples and common mistakes.

## Added in this pass
1. Cubes of a sum and difference.
2. Sine/cosine sum and difference identities.
3. Double-angle identities.
4. Triangle area from two sides and the included angle.
5. Trapezoid area.
6. Parallelogram area.
7. Cylinder lateral and total surface area.
8. Permutations.

These lessons map to existing workbook topic categories. A category link is a study aid, not proof that every exercise in a section uses that formula.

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

Do not call the catalogue complete until the audit is finished. Keep Draft PR #308 unmerged and do not deploy to the live Lovable site before approval.
