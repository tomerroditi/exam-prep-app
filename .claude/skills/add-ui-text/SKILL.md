---
name: add-ui-text
description: Add or change text shown in the app, or add a new language. Use when asked to add a label, message, button text, translation or locale.
---

# Add or change app text

First decide which kind of text it is.

**UI chrome** (navigation, forms, buttons, teacher dashboard, errors):

1. Add the key to `src/locales/he/common.json` and to every other locale file, same key path.
2. Read it with `const { t } = useTranslation()`.
3. Counts need plural keys (`_one`, `_two`, `_other`…); variables go in `{{braces}}`.
4. Check the screen in Hebrew and in English: the layout must mirror with nothing clipped.

**Teaching content** (questions, explanations, activity instructions, feedback):

1. It belongs to the unit: `src/content/<unit>/strings.<locale>.json`, read with `c()`.
2. Do not reword the author's content; see `.claude/rules/teaching-content.md`.

**A new UI language**:

1. Add it to `locales` in `src/i18n.ts` with its direction, and add `src/locales/<code>/common.json`
   with every key.
2. Register the resource in `i18n.init`.
3. Test the mixed-direction case: a name in another script inside a sentence, and a personal code.
4. For Arabic or Russian, check every plural key has all the forms that language needs.
