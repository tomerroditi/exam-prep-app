---
paths:
  - "src/content/**"
  - "src/units/**"
---

# Teaching content

- The nouns unit's word pools, sentences, passages and explanations are © Almog Ezra and were
  ported verbatim. Do not reword, "fix" or extend them without the author's say-so; propose
  changes instead. Keep the credit line in the app footer and in the report text.
- `*.raw.ts` files are the verbatim port. Read them only through the typed `index.ts` next to them.
- Content has a language of its own (`CONTENT_LOCALE`), independent of the UI locale. Render it
  inside `<Content>` and read its strings with `c()`.
- Pedagogy lives in the unit, not in shared code: pass mark, tasks needed per level, questions per
  round and scoring formulas are in `src/units/<unit>/config.ts` and the activity files.
- Every answer a child gives is tallied by topic (`record(tally, topic, ok)`) so the teacher can
  see weak topics. A new activity that does not report topics is incomplete.
- Feedback explains why, in the child's language, for wrong answers; a bare "wrong" is not enough.
- When content moves to the database it goes into `questions` + `question_translations`, and the
  HTML in explanations must be sanitized on the way in.
