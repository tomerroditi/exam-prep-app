import i18n from "../../i18n";
import { CONTENT_LOCALE } from "./index";

/** Unit content string, always in the content language (Hebrew) whatever the UI locale is. */
export function c(key: string, vars?: Record<string, unknown>): string {
  return i18n.t(key, { ns: "punctuation", lng: CONTENT_LOCALE, ...vars }) as string;
}
export function cList(key: string): string[] {
  return i18n.t(key, { ns: "punctuation", lng: CONTENT_LOCALE, returnObjects: true }) as unknown as string[];
}
