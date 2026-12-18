// The holiday units (חגים ומועדים) after Hanukkah, in the order of the author's site: one building
// per holiday on one template (src/units/kit/holiday). Their content is © Almog Ezra.
import { holidayStrings, holidayUnit } from "../kit/holiday/unit";
import type { UnitDef } from "../types";

/** Each unit's strings: its own namespace, then the ones every holiday unit shares. */
export const HOLIDAY_STRINGS = {
  "hebrew-day": holidayStrings("holiday-hebrew-day", "🔤"),
  "space-week": holidayStrings("holiday-space-week", "🚀"),
  "tu-bishvat": holidayStrings("holiday-tu-bishvat", "🌳"),
  "family-day": holidayStrings("holiday-family-day", "👪"),
  "purim": holidayStrings("holiday-purim", "🎭"),
  "pesach": holidayStrings("holiday-pesach", "🍷"),
  "holocaust-day": holidayStrings("holiday-holocaust-day", "🕯️"),
  "memorial-day": holidayStrings("holiday-memorial-day", "🎗️"),
  "independence-day": holidayStrings("holiday-independence-day", "🇮🇱"),
  "lag-baomer": holidayStrings("holiday-lag-baomer", "🔥"),
  "jerusalem-day": holidayStrings("holiday-jerusalem-day", "🏛️"),
  "shavuot": holidayStrings("holiday-shavuot", "🌾"),
  "rosh-hashana": holidayStrings("holiday-rosh-hashana", "🍎"),
  "yom-kippur": holidayStrings("holiday-yom-kippur", "🕊️"),
  "sukkot": holidayStrings("holiday-sukkot", "🌿"),
  "simchat-torah": holidayStrings("holiday-simchat-torah", "📖"),
  "rabin-day": holidayStrings("holiday-rabin-day", "🕯️"),
  "road-safety": holidayStrings("holiday-road-safety", "🚦"),
  "ben-gurion-day": holidayStrings("holiday-ben-gurion-day", "🏛️"),
};

export const HOLIDAY_UNITS: UnitDef[] = [
  holidayUnit({ id: "he-hebrew-day-grade4", strings: HOLIDAY_STRINGS["hebrew-day"], bg: "#fde2ec", color: "#f2a7c3", load: () => import("./pages/hebrew-day") }),
  holidayUnit({ id: "he-space-week-grade4", strings: HOLIDAY_STRINGS["space-week"], bg: "#c6e8f6", color: "#92cbe3", load: () => import("./pages/space-week") }),
  holidayUnit({ id: "he-tu-bishvat-grade4", strings: HOLIDAY_STRINGS["tu-bishvat"], bg: "#fdeba6", color: "#f0d06a", load: () => import("./pages/tu-bishvat") }),
  holidayUnit({ id: "he-family-day-grade4", strings: HOLIDAY_STRINGS["family-day"], bg: "#e5dcf8", color: "#baa7e9", load: () => import("./pages/family-day") }),
  holidayUnit({ id: "he-purim-grade4", strings: HOLIDAY_STRINGS["purim"], bg: "#fce2cf", color: "#f0bc8f", load: () => import("./pages/purim") }),
  holidayUnit({ id: "he-pesach-grade4", strings: HOLIDAY_STRINGS["pesach"], bg: "#d4f1e4", color: "#9fd8bd", load: () => import("./pages/pesach") }),
  holidayUnit({ id: "he-holocaust-day-grade4", strings: HOLIDAY_STRINGS["holocaust-day"], bg: "#fde2ec", color: "#f2a7c3", load: () => import("./pages/holocaust-day") }),
  holidayUnit({ id: "he-memorial-day-grade4", strings: HOLIDAY_STRINGS["memorial-day"], bg: "#c6e8f6", color: "#92cbe3", load: () => import("./pages/memorial-day") }),
  holidayUnit({ id: "he-independence-day-grade4", strings: HOLIDAY_STRINGS["independence-day"], bg: "#fdeba6", color: "#f0d06a", load: () => import("./pages/independence-day") }),
  holidayUnit({ id: "he-lag-baomer-grade4", strings: HOLIDAY_STRINGS["lag-baomer"], bg: "#e5dcf8", color: "#baa7e9", load: () => import("./pages/lag-baomer") }),
  holidayUnit({ id: "he-jerusalem-day-grade4", strings: HOLIDAY_STRINGS["jerusalem-day"], bg: "#fce2cf", color: "#f0bc8f", load: () => import("./pages/jerusalem-day") }),
  holidayUnit({ id: "he-shavuot-grade4", strings: HOLIDAY_STRINGS["shavuot"], bg: "#d4f1e4", color: "#9fd8bd", load: () => import("./pages/shavuot") }),
  holidayUnit({ id: "he-rosh-hashana-grade4", strings: HOLIDAY_STRINGS["rosh-hashana"], bg: "#fde2ec", color: "#f2a7c3", load: () => import("./pages/rosh-hashana") }),
  holidayUnit({ id: "he-yom-kippur-grade4", strings: HOLIDAY_STRINGS["yom-kippur"], bg: "#c6e8f6", color: "#92cbe3", load: () => import("./pages/yom-kippur") }),
  holidayUnit({ id: "he-sukkot-grade4", strings: HOLIDAY_STRINGS["sukkot"], bg: "#fdeba6", color: "#f0d06a", load: () => import("./pages/sukkot") }),
  holidayUnit({ id: "he-simchat-torah-grade4", strings: HOLIDAY_STRINGS["simchat-torah"], bg: "#e5dcf8", color: "#baa7e9", load: () => import("./pages/simchat-torah") }),
  holidayUnit({ id: "he-rabin-day-grade4", strings: HOLIDAY_STRINGS["rabin-day"], bg: "#fce2cf", color: "#f0bc8f", load: () => import("./pages/rabin-day") }),
  holidayUnit({ id: "he-road-safety-grade4", strings: HOLIDAY_STRINGS["road-safety"], bg: "#d4f1e4", color: "#9fd8bd", load: () => import("./pages/road-safety") }),
  holidayUnit({ id: "he-ben-gurion-day-grade4", strings: HOLIDAY_STRINGS["ben-gurion-day"], bg: "#fde2ec", color: "#f2a7c3", load: () => import("./pages/ben-gurion-day") }),
];
