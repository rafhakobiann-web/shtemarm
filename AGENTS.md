<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Keep shared UnitCard reading passages sticky within their question group on all screen sizes, with a bounded, keyboard-scrollable text region and collapse control. Why: readers need context without losing access to answers.
- Question data lives in public/data/book{1,2,3}.json, generated from the uploaded PDFs by a one-off Python parser (sections, units, official answer keys); edit data there, not in components. Why: ~4,400 questions are too large to inline in code.
- Section ids 71 (section 7 dialogues) and 72 (section 7 part Բ) are synthetic; display via secTitle/secNum. Why: the books print them inside section 7.
- Progress is stored in localStorage and mirrored to the user_progress table (one jsonb row per user) when signed in. Why: works offline and online.
- Answer explanations use direct Gemini in a server function and a server-only content-hash cache including the official and chosen answers; cache only successful, non-refused responses. Why: repeated explanations should not consume provider quota and must not mix different mistakes.
- Exam selection uses exact weighted subsets of complete units and fails explicitly on shortages; custom tests can trim MC groups while preserving their passage. Why: task totals must match the requested count without dropping reading context.
- Subject navigation uses the shared header; subjects without verified question data stay unavailable, with history covers on a locked catalog page. Why: a cover must never imply that complete study/test content is ready.

- English translation controls use a shared provider; word actions do not select answers, and full passages retain their original English. Why: lookup must not alter test responses or source content.
- Public translation results use a versioned, namespaced content/context hash in the server-only learning-content cache; cache only complete successful responses. Why: reuse provider quota without mixing meanings or account data.
- Level-test counts are bounded by unique available questions and displayed in bank order. Why: never inflate a test by repeating questions.
- Reviewed question explanations use a dedicated table with public reviewed-only reads and service-role writes; apply schema through tracked migrations so generated client types match the deployed database.
