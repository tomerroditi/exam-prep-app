import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import he from "./locales/he/common.json";
import en from "./locales/en/common.json";
import building4He from "./content/building4/strings.he.json";
import hanukkahHe from "./content/hanukkah/strings.he.json";
import { HOLIDAY_RESOURCES } from "./content/holidays/strings";
import tnufaHe from "./content/tnufa/strings.he.json";
import building5He from "./content/building5/strings.he.json";
import connectivesHe from "./content/connectives/strings.he.json";
import nounsHe from "./content/nouns/strings.he.json";
import personsHe from "./content/persons/strings.he.json";
import referentsHe from "./content/referents/strings.he.json";
import rootsHe from "./content/roots/strings.he.json";
import homonymsHe from "./content/homonyms/strings.he.json";
import numbersHe from "./content/numbers/strings.he.json";
import adjectivesHe from "./content/adjectives/strings.he.json";
import synonymsHe from "./content/synonyms/strings.he.json";
import factOpinionHe from "./content/fact-opinion/strings.he.json";
import idiomsHe from "./content/idioms/strings.he.json";
import genderHe from "./content/gender/strings.he.json";
import punctuationHe from "./content/punctuation/strings.he.json";

export const locales = {
  he: { dir: "rtl", label: "עברית" },
  en: { dir: "ltr", label: "English" },
} as const;
export type Locale = keyof typeof locales;

const STORAGE_KEY = "exam-prep:locale";

function initialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved && saved in locales ? (saved as Locale) : "he";
}

// Setting dir on <html> mirrors the whole layout, because the CSS uses logical properties only.
// The browser tab shows the app's name in the active locale.
function applyLocale(locale: string) {
  const dir = locale in locales ? locales[locale as Locale].dir : "ltr";
  document.documentElement.lang = locale;
  document.documentElement.dir = dir;
  document.title = i18n.t("appName", { lng: locale });
}

void i18n.use(initReactI18next).init({
  // `common` is UI chrome, translated per locale. The other namespaces are unit content: each
  // exists only in its content language and is read through c() in content/<unit>/strings.ts.
  resources: { he: { common: he, nouns: nounsHe, connectives: connectivesHe, persons: personsHe, referents: referentsHe, roots: rootsHe, homonyms: homonymsHe, numbers: numbersHe, punctuation: punctuationHe, gender: genderHe, adjectives: adjectivesHe, synonyms: synonymsHe, factOpinion: factOpinionHe, idioms: idiomsHe, building4: building4He, building5: building5He, hanukkah: hanukkahHe, ...HOLIDAY_RESOURCES, tnufa: tnufaHe }, en: { common: en } },
  lng: initialLocale(),
  fallbackLng: "en",
  defaultNS: "common",
  interpolation: { escapeValue: false },
});

applyLocale(i18n.language);
i18n.on("languageChanged", (locale) => {
  localStorage.setItem(STORAGE_KEY, locale);
  applyLocale(locale);
});

export default i18n;
