---
paths:
  - "src/**"
---

# Languages and direction

Hebrew and English ship first; Arabic, Russian and French follow as data, not engineering.

## Layout

- Never write `left` or `right` in CSS or inline styles. Use logical properties:
  `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`,
  `border-inline-start`, `inline-size`, `block-size`.
- The one exception: self-contained drawings that must not mirror (balloon, cloud, rabbit, hole,
  gift box in `src/styles/theme.css`). Keep physical properties inside those selectors only.
- `dir` and `lang` on `<html>` come from the active UI locale (`src/i18n.ts`). Do not set them
  anywhere else for layout purposes.

## Mixed-direction text

- Put `dir="auto"` on anything that renders user text (names, class names).
- Wrap an embedded opposite-direction run in `<bdi>`: formulas, Latin words, codes inside Hebrew.
- A personal code, an email and a password field are always `dir="ltr"`.
- A class is shown through `classLabel()` (`src/app/labels.ts`), never by joining grade and
  number by hand: grades are letters in Hebrew and numbers in English.
- Teaching content keeps its own language whatever the UI locale is: wrap it in `<Content>`.
- The test case that catches most failures: a Hebrew sentence containing `x² + 3x = 12`.

## Strings

- **UI chrome** (buttons, navigation, forms, teacher dashboard): `src/locales/<locale>/common.json`,
  read with `useTranslation()`. Add every key to every locale in the same change.
- **Teaching content** (questions, answers, explanations, activity instructions): belongs to the
  unit, lives in `src/content/<unit>/`, is read with `c()`, and is never translated through the
  UI locale files.
- No user-facing string literals in components.
- Write plural-aware keys from the start (`key_one`, `key_two`, `key_other`…). Hebrew has a dual,
  Russian three forms, Arabic six.
- Never build a sentence by concatenating translated fragments; use one key with interpolation.
