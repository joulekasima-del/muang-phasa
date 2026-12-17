---
name: english-for-thai
description: "Checks and plans English for Thai players in Sanuk Lands against the owner's English table (who-table, 12 tenses, 50 verbs). The owner's table is the main source; this skill's reference only flags mismatches. TRIGGER when: choosing which English words, verbs or tenses a Thai-side lesson or chapter teaches; writing or reviewing Thai-side (T-) lines, lesson cards or Song Book table pages; the owner's sheet changes; running the English table check. DO NOT TRIGGER for: the English side (English speakers learning Thai), Thai-language writing style (use kien-thai)."
---

# English for Thai players (Sanuk Lands)

Made for this project on 2026-12-17, at the owner's request: *"Use my table as the main one, and the
skill can run the test and look for mismatches."*

## The order of trust

1. **The owner's table**: `docs/english-table/owner-table.json`, an exact copy of their Google Sheet
   *Basic English for communication*. It decides what Thai players learn and in what order
   (vision §118). **Never edit it to fix a mistake.** Report the mistake; the owner fixes the sheet,
   then re-copy it.
2. **The reference**: `references/reference.json` (common-English verb frequency, correct V2 / V3,
   tense formulas, Thai meaning notes, set phrases outside the table) and
   `references/thai-learner-errors.md` (what Thai speakers find hard, and why).
   It only **flags**. It never overrules the table.
3. **The owner** decides every flag.

## Run the check

```sh
npm run check-english -w client
```

It reads the table, the reference, and the Thai-side lesson rows of `docs/chapter-*.md`, and writes
`docs/english-table/check-report.md`:

- **Forms:** V2 / V3 that differ from the reference.
- **Formulas:** tense formulas that differ (e.g. past simple, perfect continuous).
- **Who-table:** missing rows (*we*, *they*).
- **Meanings:** Thai meanings that may mislead (get, let, leave, want / need…).
- **Coverage:** everyday verbs the story will need that aren't in the 50 (taught as set phrases, or a
  bonus page if the owner agrees).
- **Chapters:** verbs a chapter's lessons use that aren't in the table, or that come before their
  page opens (§118.2).

## When choosing a chapter's English

1. Take the chapter's piece of the table from vision §118.2 (who-table row, verb pages, tense cell).
2. Pick verbs **from the table** that the chapter's scenes need. Before the tense opens, use them as
   commands, *let's* and set phrases (*Come in! Let's go! See you!*).
3. A phrase whose verb isn't in the table (*Nice to meet you*, *I don't understand*) is a **set
   phrase**: teach it whole, and don't put it in the verb book.
4. Use `thai-learner-errors.md` for wrong answers and examples that target real Thai mistakes, and
   keep the new-word limit (5 a lesson).
5. Thai text (meanings, Tukkae's notes) is a draft for the owner, written with `kien-thai`.
