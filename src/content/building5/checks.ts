// What each open question looks for in the child's own words (units/kit/building/answerCheck.ts), in
// the order of the author's questions. The ideas come from her sample answers.
import type { AnswerCheck } from "../../units/kit/building/answerCheck";

export const REFERENT_CHECKS: AnswerCheck[] = [{ ideas: [["טהרלב", "יורם"]] }, { ideas: [["שירים", "שיריו"]] }];
export const RHYME_CHECK: AnswerCheck = { ideas: [["שמורה"]] };
export const SONG_CHECKS: AnswerCheck[] = [
  { ideas: [["לאט", "אט", "יחכו", "תחכו", "חכות", "יאטו"]] },
  { ideas: [["הורי*", "אבא", "אמא"], ["משפחה", "כולם", "ילדה"]] },
  { ideas: [["צפון", "גליל", "חולה"], ["דרום", "מצדה"]] },
  { minWords: 3 },
];
