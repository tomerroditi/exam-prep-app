// What each open question looks for in the child's own words (units/kit/building/answerCheck.ts), in
// the order of the author's questions. The ideas come from her sample answers.
import type { AnswerCheck, Subject } from "../../units/kit/building/answerCheck";

export const REFERENT_CHECKS: AnswerCheck[] = [{ ideas: [["טהרלב", "יורם"]] }, { ideas: [["שירים", "שיריו"]] }];
export const RHYME_CHECK: AnswerCheck = { ideas: [["שמורה"]] };
export const SONG_CHECKS: AnswerCheck[] = [
  { ideas: [["לאט", "אט", "יחכו", "תחכו", "חכות", "יאטו"]] },
  { ideas: [["הורי*", "אבא", "אמא"], ["משפחה", "כולם", "ילדה"]] },
  { ideas: [["צפון", "גליל", "חולה"], ["דרום", "מצדה"]] },
  { minWords: 3 },
];

/** What a part of the travel journal should tell about, from the author's hint for it: how I felt, and why. */
export const JOURNAL_ABOUT: Record<string, Subject[]> = {
  felt: [
    { ask: "איזה רגש היה לכם?", words: ["הרגשתי", "שמח*", "מאושר*", "כיף", "נהני*", "נהנתי", "התרגש*", "נרגש*", "עייפ*", "התעייפ*", "עצוב*", "פחד*", "גאה", "גאווה", "משועמ*", "השתעמ*", "רגוע*", "סקרנ*", "מופתע*", "הופתע*", "כעס*", "אהבתי", "טוב", "נפלא", "מדהים"] },
    { ask: "למה הרגשתם ככה?", words: ["כי", "בגלל", "מפני", "משום", "מכיוון", "כיוון", "כאשר", "כשה*", "כשר*"] },
  ],
};
