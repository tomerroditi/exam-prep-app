// Building 5 (בניין 5: מטיילים עם יורם טהרלב), ported verbatim from the author's site.
// © Almog Ezra. The song "אבא, אמא וארץ ישראל" is by Yoram Taharlev (lyrics) and Ilana Avital
// (music). Read this file only through ./index.ts.
// The timeline (TIMELINE) is from Lior Shaham's worksheet "ציר זמן: יורם טהרלב" © Lior Shaham, and
// is credited to her wherever it is shown.

export const VIDEOS = {
  song: { label: "השיר בביצוע אילנה אביטל (כאן מוזיקה)", href: "https://youtu.be/n2e21o3lEWc" },
  rhymeMain: { label: "ראיון עם יורם טהרלב על ספרו ״לו רק״ (ספריית פיג׳מה)", href: "https://youtu.be/VpPaO6P9Swo" },
  rhymeKids: { label: "מילים בחרוזים — איך כותבים חרוזים? (אנימציה לילדים)", href: "https://www.youtube.com/watch?v=Z8dhgPpQM6s" }
};
export const NOUN_WORDS = [
  { word: "שעון", noun: true },
  { word: "התרגש", noun: false },
  { word: "סקרנות", noun: true },
  { word: "ארץ", noun: true },
  { word: "גבוה", noun: false },
  { word: "עיתונאית", noun: true },
  { word: "קפץ", noun: false },
  { word: "כבוד", noun: true },
  { word: "ספרייה", noun: true },
  { word: "מהר", noun: false },
  { word: "אחריות", noun: true },
  { word: "טיפס", noun: false },
  { word: "גשר", noun: true },
  { word: "חשוב", noun: false },
  { word: "רכבת", noun: true }
];
export const LYRICS = [
  { kind: "verse", label: "בית 1", lines: [
    "יש לי שני הורים שאוהבים לטייל",
    "הם עברו ברגל כבר את כל ישראל",
    "כשהייתי בת שנה נסעו לגליל",
    "וסחבו אותי איתם בתוך התרמיל."
  ] },
  { kind: "verse", label: "בית 2", lines: [
    "כל שבת יוצאים אנחנו כאיש אחד",
    "כובע על הראש ומימיה על הצד",
    "פעם אל החולה לבקר בשמורה",
    "פעם בכרמל לראות איזו מערה."
  ] },
  { kind: "chorus", label: "פזמון", lines: [
    "אבא, אמא קצת יותר לאט",
    "אבא, אמא תחכו מעט",
    "אין לאן לרוץ ואין לאן למהר",
    "ארץ ישראל פה לעולם תשאר."
  ] },
  { kind: "verse", label: "בית 3", lines: [
    "כבר ראיתי בגלבוע את הפריחה",
    "ומהר תבור ראיתי את הזריחה",
    "כבר עליתי למצדה בשביל הנחש",
    "להורי תמיד קראתי בקול חלש:"
  ] },
  { kind: "chorus", label: "פזמון", lines: [
    "אבא, אמא קצת יותר לאט..."
  ] }
];
export const STANZA_EXPLAINER = "בית הוא חלק בשיר שמשתנה בכל פעם. הפזמון הוא החלק שחוזר שוב ושוב, ואותו שרים הכי חזק!";
export const TEST_LASHON = [
  { q: "מהו שם עצם?", options: ["מילה שמציינת פעולה", "מילה שמציינת שם של אדם, בעל חיים, חפץ, מקום או רעיון", "מילה שמתארת את שם העצם"], correct: 1 },
  { q: "איזו מילה היא שם עצם?", options: ["רץ", "שעון", "מהר"], correct: 1 },
  { q: "איזו מילה אינה שם עצם?", options: ["סקרנות", "ספרייה", "טיפס"], correct: 2 },
  { q: "אבן – אבנים. באיזו לשון שם העצם?", options: ["זכר (זה אבן)", "נקבה (זאת אבן)"], correct: 1 },
  { q: "חלון – חלונות. באיזו לשון שם העצם?", options: ["זכר (זה חלון)", "נקבה (זאת חלון)"], correct: 0 },
  { q: "איזה שם עצם מופשט?", options: ["גשר", "אומץ", "נהר"], correct: 1 },
  { q: "איזה שם עצם מוחשי?", options: ["תקווה", "חברות", "מטבע"], correct: 2 },
  { q: "באיזה משפט המילה ״רץ״ היא שם עצם?", options: ["דני רץ לתחנה", "הרץ הגיע ראשון לקו הסיום"], correct: 1 },
  { q: "איזו מילה היא שם פרטי?", options: ["עיר", "ירושלים", "ילדה"], correct: 1 },
  { q: "כמה שמות עצם יש במשפט: ״התלמידה שמה את הספר על השולחן״?", options: ["אחד", "שניים", "שלושה"], correct: 2 }
];
export const TEST_SHIR = [
  { q: "מי כתב את מילות השיר?", options: ["אילנה אביטל", "יורם טהרלב", "נורית זרחי"], correct: 1 },
  { q: "מה אוהבים הורי הילדה לעשות, לפי השורות הראשונות?", options: ["לטייל", "לשיר", "לצלם"], correct: 0 },
  { q: "״כשהייתי בת שנה נסעו לגליל״ — למי מתכוונים ב״נסעו״?", options: ["הילדה", "ההורים", "החברים"], correct: 1 },
  { q: "״כל שבת יוצאים אנחנו כאיש אחד״ — למי מתכוונים ב״יוצאים״?", options: ["ההורים בלבד", "כל המשפחה", "התלמידים"], correct: 1 },
  { q: "איזה זוג מילים מתחרז?", options: ["פריחה – זריחה", "גליל – ישראל", "תרמיל – ראש"], correct: 0 },
  { q: "מהי חריזה?", options: ["חזרה של אותה מילה", "חזרה של צליל דומה בסופי מילים", "מילים הפוכות במשמעות"], correct: 1 },
  { q: "איזו מילה היא פועל?", options: ["תרמיל", "סחבו", "מערה"], correct: 1 },
  { q: "איזה מקום לא מוזכר בשיר?", options: ["החולה", "הכרמל", "הכנרת"], correct: 2 },
  { q: "מה מבקשת הילדה מהוריה בפזמון החוזר?", options: ["שירוצו מהר יותר", "שילכו קצת יותר לאט", "שיחזרו הביתה"], correct: 1 },
  { q: "מהו אבסורד?", options: ["רעיון או מצב שאינו הגיוני", "שיר עצוב", "מקום רחוק"], correct: 0 }
];
export const GROUP_STEPS = [
  "בוחרים יחד מסלול טיול בארץ ישראל (אפשר בעקבות המקומות מהשיר: החולה, הכרמל, הגלבוע, תבור, מצדה).",
  "מחלקים את התפקידים ומוודאים שכל אחד יודע מה התפקיד שלו.",
  "מציירים על דף גדול מפה של המסלול עם תחנות ממוספרות, לפי הסדר.",
  "לכל תחנה כותבים יחד משפט מיומן המסע — פתיחי המשפטים למטה יעזרו.",
  "מסמנים בטושים: כל תחנה בצבע אחר, גם במפה וגם במשפטים — בדיוק כמו באסטרטגיית הרצף מקומה 2.",
  "מקשטים את הפוסטר, כותבים בראשו את שם הקבוצה ואת שמות החברים, ועוברים על רשימת הבדיקה לפני שמביאים למורה."
];
export const GROUP_ROLES = [
  { emoji: "🧭", name: "מנחה/ת הקבוצה", desc: "קורא/ת את ההוראות בקול, דואג/ת לזמן ושכולם משתתפים" },
  { emoji: "✏️", name: "כותב/ת", desc: "רושם/ת את משפטי היומן על הפוסטר בכתב ברור" },
  { emoji: "🎨", name: "מעצב/ת", desc: "מצייר/ת את המפה, מקשט/ת ומסמן/ת בטושים" },
  { emoji: "🎤", name: "מציג/ה", desc: "מציג/ה את הפוסטר בפני הכיתה בסוף" }
];
export const SENTENCE_STARTERS = [
  "התחלנו את המסע ב...",
  "הגענו ל... וראינו...",
  "הרגשנו... כי...",
  "למדנו ש...",
  "הרגע הכי מיוחד היה כש...",
  "בסוף המסע..."
];
export const GROUP_CHECKLIST = [
  "כתבנו משפט מיומן לכל תחנה במפה",
  "כל אירוע ותחנה מסומנים בצבע אחר",
  "השתמשנו בשמות עצם מעניינים (גם מוחשי וגם מופשט)",
  "כתבנו את שם הקבוצה ואת שמות כל החברים",
  "בדקנו איות ופיסוק",
  "כולם השתתפו ויודעים לספר על הפוסטר"
];
export const GROUP_RUBRIC = [
  { what: "שיתוף פעולה", ok: "רוב הזמן עבדנו יחד", good: "עבדנו יחד וכל אחד מילא את תפקידו", great: "עזרנו אחד לשני וכל קול נשמע" },
  { what: "משפטי היומן", ok: "יש משפט לרוב התחנות", good: "יש משפט ברור לכל תחנה", great: "המשפטים מעניינים ומספרים סיפור" },
  { what: "מפה וצבעים", ok: "יש מפה עם תחנות", good: "התחנות ממוספרות וכל אחת בצבע אחר", great: "המפה יפה, מסודרת וקל לעקוב אחר המסלול" }
];
export const WS_EX1 = [
  { word: "שעון", correct: "זכר" },
  { word: "התרגש", correct: "לא שם עצם" },
  { word: "סקרנות", correct: "נקבה" },
  { word: "ארץ", correct: "נקבה" },
  { word: "גבוה", correct: "לא שם עצם" },
  { word: "עיתונאית", correct: "נקבה" },
  { word: "קפץ", correct: "לא שם עצם" },
  { word: "כבוד", correct: "זכר" },
  { word: "ספרייה", correct: "נקבה" },
  { word: "מהר", correct: "לא שם עצם" },
  { word: "אחריות", correct: "נקבה" },
  { word: "טיפס", correct: "לא שם עצם" },
  { word: "גשר", correct: "זכר" },
  { word: "חשוב", correct: "לא שם עצם" },
  { word: "רכבת", correct: "נקבה" }
];
export const WS_EX2 = [
  { word: "אבן", plural: "אבנים", gender: "נקבה" },
  { word: "חלון", plural: "חלונות", gender: "זכר" },
  { word: "עיר", plural: "ערים", gender: "נקבה" },
  { word: "שנה", plural: "שנים", gender: "נקבה" },
  { word: "מילה", plural: "מילים", gender: "נקבה" },
  { word: "לילה", plural: "לילות", gender: "זכר" },
  { word: "אב", plural: "אבות", gender: "זכר" },
  { word: "ביצה", plural: "ביצים", gender: "נקבה" },
  { word: "מקום", plural: "מקומות", gender: "זכר" },
  { word: "קיר", plural: "קירות", gender: "זכר" }
];
export const WS_EX3 = [
  { word: "גשר", correct: "מוחשי" },
  { word: "אומץ", correct: "מופשט" },
  { word: "מחברת", correct: "מוחשי" },
  { word: "ידידות", correct: "מופשט" },
  { word: "נהר", correct: "מוחשי" },
  { word: "סבלנות", correct: "מופשט" },
  { word: "מטבע", correct: "מוחשי" },
  { word: "תקווה", correct: "מופשט" },
  { word: "דגל", correct: "מוחשי" },
  { word: "אכזבה", correct: "מופשט" }
];
export const WS_PASSAGE = [
  { t: "לפני", noun: false },
  { t: "כמה", noun: false },
  { t: "שנים", noun: true },
  { t: "יצאה", noun: false },
  { t: "משלחת", noun: true },
  { t: "של", noun: false },
  { t: "חוקרים", noun: true },
  { t: "אל", noun: false },
  { t: "המדבר.", noun: true },
  { t: "החוקרים", noun: true },
  { t: "חיפשו", noun: false },
  { t: "עקבות", noun: true },
  { t: "של", noun: false },
  { t: "בעלי", noun: true },
  { t: "חיים", noun: true },
  { t: "נדירים.", noun: false },
  { t: "אחרי", noun: false },
  { t: "ימים", noun: true },
  { t: "ארוכים", noun: false },
  { t: "של", noun: false },
  { t: "הליכה,", noun: true },
  { t: "מצאה", noun: false },
  { t: "אחת", noun: false },
  { t: "החוקרות", noun: true },
  { t: "טביעות", noun: true },
  { t: "רגליים", noun: true },
  { t: "ליד", noun: false },
  { t: "מעיין", noun: true },
  { t: "קטן.", noun: false },
  { t: "ההתרגשות", noun: true },
  { t: "בקבוצה", noun: true },
  { t: "הייתה", noun: false },
  { t: "גדולה,", noun: false },
  { t: "והחוקרים", noun: true },
  { t: "צילמו", noun: false },
  { t: "את", noun: false },
  { t: "המקום", noun: true },
  { t: "מכל", noun: false },
  { t: "כיוון.", noun: true }
];
export const WS_EX5 = [
  { sentence: "הרץ הגיע ראשון לקו הסיום.", marked: "הרץ", correct: "כן" },
  { sentence: "דני רץ לתחנה כדי לא לפספס את האוטובוס.", marked: "רץ", correct: "לא" },
  { sentence: "אחי חולה היום ולא הלך לבית הספר.", marked: "חולה", correct: "לא" },
  { sentence: "החולה קיבל תרופה מהרופאה.", marked: "החולה", correct: "כן" },
  { sentence: "מיכל עוזרת לחברה שלה בשיעורי הבית.", marked: "עוזרת", correct: "לא" },
  { sentence: "העוזרת של המנהלת סידרה את החדר.", marked: "העוזרת", correct: "כן" }
];
export const YOMAN_FIELDS = [
  { key: "name", label: "שם התלמיד/ה", hint: "מי כתב את היומן?" },
  { key: "place", label: "מקום הטיול", hint: "לאן יצאנו?" },
  { key: "did", label: "מה עשינו?", hint: "הפעילויות והחוויות שלי בטיול" },
  { key: "learned", label: "מה למדתי?", hint: "מידע חדש ומעניין שלמדתי" },
  { key: "saw", label: "מה ראיתי?", hint: "תיאור המקומות, הנופים והאתרים" },
  { key: "felt", label: "מה הרגשתי?", hint: "איך הרגשתי במהלך הטיול ולמה" },
  { key: "moment", label: "רגע מיוחד שלי", hint: "רגע אחד שזכור לי במיוחד מהטיול" },
  { key: "take", label: "מה לקחתי איתי הלאה?", hint: "משהו שהטיול נתן לי או גרם לי לחשוב עליו" }
];
/** Floor 2: Yoram Taharlev's life in order. From Lior Shaham's worksheet, © Lior Shaham. */
export const TIMELINE = [
  { event: "יורם טהרלב נולד בקיבוץ יגור", year: 1938 },
  { event: "פירסם את ספר השירים הראשון שלו", year: 1960 },
  { event: "התחתן עם המשוררת נורית זרחי", year: 1963 },
  { event: "קיבל אות הוקרה על מפעל חיים לזמר העברי", year: 2008 },
  { event: "יורם טהרלב נפטר", year: 2022 }
];
/** The order the events are shown in, as on the author's site. */
export const TIMELINE_SHOWN = [2, 0, 4, 1, 3];
