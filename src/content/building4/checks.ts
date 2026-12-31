// What each open question looks for in the child's own words (units/kit/building/answerCheck.ts), in
// the order of the author's questions. The ideas come from her sample answers.
import type { AnswerCheck, Subject } from "../../units/kit/building/answerCheck";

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

/** What each part of the story should tell about, from the author's own guidance for that part (STORY_STRUCTURE and the hints of the form). */
export const STORY_ABOUT: Record<string, Subject[]> = {
  opening: [
    { ask: "מי הציפור?", words: ["ציפור*", "נחליאלי*", "חסיד*", "עגור*", "פלמינגו*", "דוחל*", "נץ", "עיט*", "דיה", "חופית*", "זמיר*", "שלדג*"] },
    { ask: "באיזו עונה?", words: ["סתיו", "סתווי*", "אביב", "אביבי*", "חורף", "חורפי*", "קיץ", "קיצי*"] },
    { ask: "מאיפה ולאן היא עפה?", words: ["ישראל", "ארץ", "ארצות", "אפריקה", "אירופה", "אסיה", "רוסיה", "גרמניה", "פולין", "מצרים", "טורקיה", "סיביר", "סודן", "אתיופיה", "חולה", "כנרת", "נגב", "גליל", "אילת", "צפון", "דרום", "חמות"] },
  ],
  body: [
    { ask: "איזה קושי או סכנה היו בדרך?", words: ["סער*", "סופ*", "רוח*", "גשם", "ברק*", "רעם", "רעמים", "ערפל", "עייפ*", "התעייפ*", "רעב*", "צמא*", "מזון", "אוכל", "סכנ*", "מסוכן", "מסוכנ*", "קושי", "קשה", "קשיים", "מדבר", "פחד*", "מפחד*", "צייד*", "טורף", "טורפ*", "איבד*", "אבד*", "נפצע*", "פצוע*", "קר", "קור", "חום"] },
    { ask: "איך הציפור התמודדה?", words: ["התמודד*", "התגבר*", "הצליח*", "מצליח*", "המשיכ*", "ממשיכ*", "נחה", "לנוח", "עצר*", "מצא*", "חיפש*", "עזר*", "החליט*", "התחבא*", "הסתתר*", "ויתר*", "נלחמ*", "ברח*", "אומץ", "אמיצ*", "התאמצ*"] },
  ],
  ending: [
    { ask: "לאן הציפור הגיעה?", words: ["הגיע*", "מגיע*", "הגעתי", "הגענו", "נחת*", "חזר*", "יעד*"] },
    { ask: "מה היא הרגישה?", words: ["הרגיש*", "הרגשתי", "מרגיש*", "שמח*", "מאושר*", "אושר", "עייפ*", "גאה", "גאווה", "התרגש*", "נרגש*", "רגוע*", "הקלה", "בטוח*", "עצוב*", "אהב*", "חייכ*"] },
    { ask: "האם היא בנתה קן או בית חדש?", words: ["קן", "קנה", "קינ*", "בית", "ביתה"] },
  ],
};
