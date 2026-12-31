// What each open question looks for in the child's own words (units/kit/building/answerCheck.ts), in
// the order of the author's questions. The ideas come from her sample answers.
import type { AnswerCheck } from "../../units/kit/building/answerCheck";

const PALMACH = ["פלמח*", "פלוגות"];
const LIKE_PEOPLE = ["אדם", "אנוש*", "אנשים", "אוהב*", "אהב*", "קן", "בית", "בונ*", "משוחח*", "מדבר*", "שרק*", "שיר", "מתנ*"];
const SAME_FAMILY: AnswerCheck = { ideas: [["אנושי"], ["אנוש"]], not: ["עונש", "שונא", "נואש", "נושא", "בואש", "אעניש"] };

export const WS_C_CHECKS: AnswerCheck[] = [{ ideas: [PALMACH] }, { ideas: [PALMACH] }, { ideas: [PALMACH] }, { ideas: [[...PALMACH, "שדה", "אלון"]] }, { ideas: [PALMACH] }];
export const EXTEND_A_CHECK: AnswerCheck = { minWords: 12 };
export const EXTEND_C_CHECK: AnswerCheck = { minWords: 8 };
export const PERSONIFICATION_CHECK: AnswerCheck = { ideas: [["אדם", "אנוש*", "אנשים"], ["תכונ*", "פעול*", "רגש*", "מרגיש*", "מתנהג*", "עוש*", "כמו", "כאילו"]] };
export const Q1_CHECKS: AnswerCheck[] = [{ ideas: [["קרוב*"], ["חי", "חיים"], ["רגש*"]] }, { minWords: 4 }];
export const Q2_CHECKS: AnswerCheck[] = [{ ideas: [["גשם"], ["מטופ*", "מטפ*", "טיפוף", "נגן"]] }, { ideas: [["גשם"], ["אדם", "אנוש*", "אנשים", "נגן", "נגינה"]] }];
export const SONG_CHECKS: AnswerCheck[] = [
  { ideas: [LIKE_PEOPLE] },
  { ideas: [["אנש"]] },
  SAME_FAMILY,
  { ideas: [["סתיו"], ["חורף"], ["אביב"]], not: ["קיץ"] },
  { ideas: [["קן", "עשב*", "שרק*", "שיר", "אהב"]] },
  { ideas: [["ציפור", "זכר"], ["זכר"]] },
  { ideas: [["ציפורים", "שניהם", "שתיהן", "נקבה", "זוג"]] },
  { ideas: [["חמה", "שמש"]] },
  { ideas: [["שמש"]], not: ["ירח", "כוכב", "אור"] },
  { ideas: [["לא"], ["שונ*", "אחר*", "משמעות", "לילה", "יום", "מאיר*", "גרמי"]] },
];
export const SONG_EASY_CHECKS: AnswerCheck[] = [{ ideas: [LIKE_PEOPLE] }, SAME_FAMILY, { ideas: [["כחול*", "דק*", "יפה", "יפת", "נוצה", "כנף"]] }];
