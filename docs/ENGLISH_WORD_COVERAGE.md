# English-book Armenian word coverage

The three checked-in English books contain 12,767 distinct normalized Latin-script
source tokens in their textual content. Repeated occurrences count once. This
includes ordinary vocabulary, names, abbreviations, inflections, intentionally
incorrect answer choices, and PDF extraction artifacts.

The completion adds 3,057 exact source forms. Combined with the existing lookup,
all 12,767 have an Armenian gloss or a source-form explanation; zero are missing.
This is lookup coverage, not a claim that every entry is a distinct dictionary
headword or that the pre-existing translations have all been independently
reviewed.

Names receive Armenian renderings. Abbreviations are expanded. Fused or broken
source tokens show the intended spacing. Nonstandard answer options retain their
original spelling and receive an explanatory correction in the lookup. The book
passages, question text, options, and official answers remain unchanged.

The browser and server use `local-word-translation.ts`. Exact local matches take
priority over cached network results and require no API credentials. Passage
translation retains its existing behavior. Other translation languages retain
their existing dictionary entries; this completion is Armenian only.

Run `npx vitest run src/test/book-vocabulary-coverage.test.ts
src/test/translation.test.ts` to check coverage against the actual three JSON
books, token preservation, malformed-form explanations, apostrophes, language
fallbacks, and the user's `theme` translation. Production build also passes.


## Quality-review queue

A source scan of the 3,057 completion entries found 116 entries explicitly marked
as extraction artifacts, fused or split source text, malformed forms, or technical
page fragments. These entries are useful for preserving clickable source text,
but they should not be treated as 116 additional standard dictionary headwords.
The next vocabulary pass should review these flagged entries against their original
book context and keep source-preservation explanations separate from ordinary
headword translations. No new missing source tokens were found by the coverage test.


## Unicode and context review

The original ASCII-only tokenizer split accented Latin words into fragments (for
example, *fiancé*, *Gérard*, and *Württemberg*). The tokenizer now preserves Latin
diacritics and normalizes compatibility ligatures such as the ﬂ character for
lookup, without rewriting the source question text.

The Unicode-aware scan contains 12,767 distinct normalized Latin-script tokens.
Twenty previously uncovered terms or source labels now have Armenian lookup
entries, and ten fragments created by the old ASCII tokenizer were removed from
the completion map. The coverage test now checks Unicode tokens and compatibility
normalization, rather than silently skipping accented words.
