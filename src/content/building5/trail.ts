// "מהחרמון ועד אילת", floor 3's text, with its questions and the teacher's answer keys.
// © Almog Ezra. The words are hers; the key words of the open answers come from her rubrics.
import type { SheetItem, SheetPart } from "../../units/building5/sheet";
import picture from "./media/shvil-israel.webp";
import stones from "./media/shvil-simun.webp";
import fullPdf from "./media/shvil-israel-a.pdf";
import fullKeyPdf from "./media/shvil-israel-a-key.pdf";
import adaptedPdf from "./media/shvil-israel-b.pdf";
import adaptedKeyPdf from "./media/shvil-israel-b-key.pdf";

export const TRAIL_MEDIA = { picture, stones };

/** The text, line by line as printed, because the questions send the child to line numbers. */
export const TRAIL_TEXT = {
  title: "מהחרמון ועד אילת",
  subtitle: "הסיפור של שביל ישראל",
  parts: [
    {
      paragraphs: [
        [
          "דמיינו שאתם שמים כובע על הראש, לוקחים תרמיל ומים, והולכים ברגל מקצה",
          "אחד של הארץ ועד הקצה האחר. נשמע בלתי אפשרי? יש אנשים שעושים זאת!",
          "הם צועדים בשביל ישראל, שביל ההליכה הארוך ביותר בארץ. השביל מתחיל",
          "בהר החרמון שבצפון ומסתיים באילת שבדרום, ואורכו כ־1,080 קילומטרים. מי",
          "שהולך את כולו ברצף צועד בדרך כלל בין חודש וחצי לחודשיים.",
        ],
      ],
    },
    {
      title: "איך נולד הרעיון?",
      paragraphs: [
        [
          "את הרעיון הגה העיתונאי אברהם תמיר. הוא טייל בשביל האפלצ'ים, שביל",
          "הליכה ארוך מאוד בארצות הברית, וחזר עם מחשבה: אולי גם בישראל יהיה",
          "שביל שחוצה את כל הארץ? תמיר סיפר על הרעיון לאורי דביר מהחברה להגנת",
          "הטבע, ודביר התחיל לפתח אותו.",
        ],
        [
          "העבודה לא הייתה קצרה. היה צריך לתכנן את המסלול, לחבר בין שבילים",
          "שכבר היו קיימים ולסמן את הדרך. רק בשנת 1995, אחרי יותר מעשר שנים,",
          "נחנך שביל ישראל. באותם ימים הוא התחיל בקיבוץ דן. בשנת 2023 נוספו לו",
          "שני מקטעים חדשים בצפון, ומאז הוא מתחיל בהר החרמון.",
        ],
      ],
    },
    {
      title: "ארץ אחת, נופים רבים",
      paragraphs: [
        [
          "ישראל היא מדינה קטנה, אבל הנופים לאורך השביל משתנים שוב ושוב.",
          "הצועדים מצפון לדרום יורדים מהחרמון אל עמק החולה, עוברים בגליל ובאזור",
          "הכינרת וממשיכים אל הכרמל. משם הם הולכים לאורך חוף הים התיכון, מגיעים",
          "לתל אביב ועולים אל הרי ירושלים. לבסוף הם חוצים את המדבר, עד שהם",
          "רואים את הים באילת.",
        ],
      ],
      route: ["החרמון", "עמק החולה", "הכינרת", "הכרמל", "תל אביב", "הרי ירושלים", "המדבר", "אילת"],
      after: [
        [
          "איך יודעים לאן ללכת? לאורך הדרך מצוירים שלושה פסים צבעוניים זה לצד",
          "זה. הלבן מסמל את החרמון המושלג, הכחול מסמל את חוף הים התיכון,",
          "והכתום מסמל את המדבר.",
        ],
      ],
    },
    {
      title: "מי הם מלאכי השביל?",
      paragraphs: [
        [
          "אחרי יום הליכה ארוך נעים לפגוש אדם שמחייך ושואל: \"אולי תרצו להתקלח?\"",
          "לאורך השביל גרים מתנדבים שעוזרים לצועדים, ומכנים אותם \"מלאכי",
          "השביל\". יש מלאכי שביל שמארחים צועדים בביתם או בחצר, ויש שמציעים",
          "להם מקלחת, ארוחה או הסעה. רובם אינם מבקשים תשלום.",
        ],
      ],
    },
    {
      title: "מתכוננים לדרך",
      paragraphs: [
        [
          "לפני שיוצאים חשוב לתכנן. צריך לקחת הרבה מים: שלושה עד ארבעה ליטרים",
          "לאדם ביום, ובדרום אפילו חמישה עד שישה. גם כיוון ההליכה חשוב. בסתיו",
          "כדאי להתחיל בצפון, וכך להגיע אל המדבר כשכבר חורף. בחורף ובאביב כדאי",
          "להתחיל דווקא בדרום, ולצאת מהמדבר לפני הקיץ החם.",
        ],
      ],
    },
  ] as { title?: string; paragraphs: string[][]; route?: string[]; after?: string[][] }[],
  didYouKnow: [
    { title: "1. הפסים מגלים את הכיוון", body: "שלושת הפסים אינם מצוירים באותו גובה. כאשר הפס הלבן בולט כלפי מעלה, סימן שהולכים צפונה. כאשר הפס הכתום בולט כלפי מעלה, סימן שהולכים דרומה.", stones: true },
    { title: "2. לא חייבים ללכת הכול בבת אחת", body: "שביל ישראל מחולק ל־56 מקטעים. אפשר לבחור מקטע אחד ולטייל בו ביום אחד, ואפשר לחזור בטיול אחר ולהמשיך למקטע נוסף. כך גם משפחות עם ילדים יכולות להכיר את השביל, צעד אחר צעד.", stones: false },
  ],
  source: "המידע מבוסס על אתר החברה להגנת הטבע ומקורות נוספים",
};

const CHOOSE = " סמנו את התשובה הנכונה.";
const options = (q: string, topic: string, worth: number, opts: string[], correct: number): SheetItem => ({ q, topic, layout: "options", parts: [{ worth, options: opts, correct }] });

const start = (worth: number) => options(`לפי הטקסט, היכן מתחיל שביל ישראל <b>היום</b>?${CHOOSE}`, "textDetail", worth, ["בקיבוץ דן", "בעמק החולה", "בהר החרמון", "בהר הכרמל"], 2);
const idea = (worth: number) =>
  options(`מה נתן לאברהם תמיר את הרעיון ליצור את שביל ישראל?${CHOOSE}`, "textDetail", worth, ["פגישה עם מלאכי השביל", "טיול בשביל ארוך בארצות הברית", "טיול משפחתי לחוף הים באילת", "סימון שראה על סלע בדרך לחרמון"], 1);
const order = (each: number, where: string): SheetItem => ({
  q: `סדרו את האירועים לפי הסדר שבו התרחשו. כתבו את המספרים 1 עד 5 ${where}.`,
  topic: "sequence",
  layout: "order",
  parts: [
    ["שביל ישראל נחנך.", 4],
    ["אברהם תמיר טייל בשביל האפלצ'ים.", 1],
    ["נוספו לשביל שני מקטעים חדשים בצפון.", 5],
    ["אברהם תמיר סיפר לאורי דביר על הרעיון.", 2],
    ["תכננו את המסלול וסימנו אותו.", 3],
  ].map(([label, place]): SheetPart => ({ label: label as string, worth: each, options: ["1", "2", "3", "4", "5"], correct: (place as number) - 1 })),
});
const colors = (each: number): SheetItem => ({
  q: "השלימו את הטבלה לפי שורות 19 עד 21.",
  topic: "textDetail",
  layout: "table",
  head: ["הצבע בסימון", "מה הוא מסמל?"],
  given: ["first", "second", "first"],
  parts: [
    { label: "לבן", worth: each, ideas: [{ words: ["חרמון", "מושלג", "שלג"], worth: each }], sample: "החרמון המושלג" },
    { label: "חוף הים התיכון", worth: each, ideas: [{ words: ["כחול"], worth: each }], sample: "כחול" },
    { label: "כתום", worth: each, ideas: [{ words: ["מדבר", "מדברי"], worth: each }], sample: "המדבר" },
  ],
});
const angels = (worth: number) =>
  options(`מדוע המתנדבים מכונים "מלאכי השביל"?${CHOOSE}`, "infer", worth, ["כי הם עוזרים לצועדים מתוך טוב לב", "כי הם הראשונים שצעדו בשביל", "כי הם מסמנים את השביל בצבעים", "כי הם גרים במקום הגבוה ביותר בשביל"], 0);
const trueFalse = (each: number): SheetItem => ({
  q: "סמנו במקום המתאים: האם המשפט נכון או לא נכון לפי הטקסט?",
  topic: "infer",
  layout: "trueFalse",
  parts: (
    [
      ["שביל ישראל מסתיים באילת.", true],
      ["כל מלאכי השביל מבקשים תשלום.", false],
      ["מסלול השביל השתנה מאז שנחנך.", true],
      ["בדרום צריך לשתות פחות מים מאשר בצפון.", false],
    ] as const
  ).map(([label, yes]): SheetPart => ({ label, worth: each, options: ["נכון", "לא נכון"], correct: yes ? 0 : 1 })),
});
const purpose = (worth: number) =>
  options(`מהי המטרה <b>העיקרית</b> של הטקסט?${CHOOSE}`, "infer", worth, ["לשכנע את הקוראים להיות מלאכי שביל", "להסביר איך מציירים סימוני שבילים", "לספר סיפור דמיוני על טיול משפחתי", "למסור מידע על שביל ישראל"], 3);

const TRIP_WORDS = ["טיול*", "טייל*", "מטייל*", "הולכ*", "ללכת", "הליכה", "ברגל", "צועד*", "ארץ", "ישראל", "נוף", "נופים", "מקומות", "שביל*", "טבע", "מסע*"];
const SONG_WORDS = ["גליל", "חולה", "כרמל", "גלבוע", "תבור", "מצדה", "תרמיל", "מימיה", "מימייה", "כובע", "משפחה", "הורים", "הורי*", "אבא", "אמא", "שבת", "שמורה", "מערה", "פריחה", "זריחה", "נחש", "לאט", "ילדה"];
const TEXT_WORDS = ["חרמון", "אילת", "כינרת", "כנרת", "כרמל", "ירושלים", "אביב", "מדבר", "חולה", "גליל", "ים", "מקטע*", "משפח*", "נוף", "נופים", "מלאכי", "מלאכים", "סימון*", "פסים", "צועד*", "תמיר", "דביר", "קילומטר*", "מים", "כובע", "תרמיל", "חודשיים"];
/** The song and the text together. `words`: how long the explanation must be (the adapted rubric accepts single words). */
const together = (explain: number, example: number, words: number): SheetItem => ({
  q: 'תלמידי הכיתה למדו את השיר "אבא, אמא וארץ ישראל" מאת יורם טהרלב. אחרי שקראו את הטקסט אמרה מאיה:',
  quote: '"השיר והטקסט מתאימים זה לזה".',
  ask: "הסבירו <b>מדוע</b> מאיה חושבת כך. הביאו דוגמה אחת מן השיר ודוגמה אחת מן הטקסט.",
  topic: "explain",
  layout: "open",
  parts: [
    { label: "הסבר:", worth: explain, minWords: words, ideas: [{ words: TRIP_WORDS, worth: explain }], sample: "שניהם עוסקים בטיול ברגל ובהיכרות עם ארץ ישראל." },
    { label: "דוגמה מן השיר:", worth: example, ideas: [{ words: SONG_WORDS, worth: example }], sample: "המשפחה מטיילת יחד באזורים שונים בארץ." },
    { label: "דוגמה מן הטקסט:", worth: example, ideas: [{ words: TEXT_WORDS, worth: example }], sample: "השביל עובר בין נופים רבים, או: גם משפחות עם ילדים יכולות לטייל במקטעים." },
  ],
});

// Help that the text already names: the rubric gives it no points.
const IN_TEXT = ["אירוח", "לארח", "מארח*", "אארח", "נארח", "מקלחת", "מקלחות", "להתקלח", "ארוחה", "ארוחות", "הסעה", "הסעות", "להסיע", "מסיע*"];
const way = (label: string, sample: string): SheetPart => ({ label, worth: 2, minWords: 1, not: IN_TEXT, sample });
const how = (sample: string): SheetPart => ({ label: "כיצד תעזור?", worth: 3, minWords: 3, sample });

/** The full sheet: 12 questions, 100 points. */
const FULL: SheetItem[] = [
  start(6),
  idea(6),
  order(2, "ליד כל אירוע"),
  colors(3),
  {
    q: "הילה טיילה בשביל ישראל וראתה סימון שבו הפס הכתום בולט כלפי מעלה.",
    topic: "infer",
    layout: "open",
    parts: [
      { label: "א. לאיזה כיוון היא הולכת?", worth: 4, not: ["צפונה", "צפון"], ideas: [{ words: ["דרומה", "דרום", "אילת"], worth: 4 }], sample: "דרומה." },
      { label: "ב. היכן בטקסט מצאתם את המידע?", worth: 4, ideas: [{ words: ["הידעתם", "ידעתם", "מסגרת", "פסים", "כיוון"], worth: 4 }], sample: "במסגרת 1 שבחלק \"הידעתם?\"" },
    ],
  },
  angels(6),
  trueFalse(2),
  {
    q: "",
    quote: 'נועם אמר: "רק מי שיש לו חודשיים פנויים יכול לטייל בשביל ישראל".',
    ask: "האם נועם צודק? <b>הסבירו</b> את תשובתכם לפי הטקסט.",
    topic: "explain",
    layout: "open",
    parts: [
      {
        worth: 9,
        minWords: 2,
        ideas: [
          { words: ["לא", "אינו", "טועה", "טעה", "איננו"], worth: 3 },
          { words: ["מקטע*", "קטע", "קטעים", "חלק", "חלקים", "יום", "ימים", "שלבים", "מחולק"], worth: 6 },
        ],
        sample: "נועם אינו צודק. השביל מחולק ל־56 מקטעים, ואפשר לטייל במקטע אחד ביום אחד.",
      },
    ],
  },
  {
    q: "מדוע כדאי לצועדים בסתיו להתחיל בצפון ולא בדרום? הסבירו לפי שורות 26 עד 29.",
    topic: "explain",
    layout: "open",
    parts: [{ worth: 8, minWords: 3, ideas: [{ words: ["חורף", "חם", "חמה", "חום", "קר", "קריר", "נעים", "קיץ"], worth: 8 }], sample: "כך מגיעים אל המדבר בחורף, כשלא חם בו מאוד." }],
  },
  purpose(6),
  {
    q: "דמיינו שאתם מלאכי שביל. הציעו <b>שתי</b> דרכים לעזור לצועדים, <b>שאינן מופיעות בטקסט</b>, והסבירו כיצד כל דרך תעזור להם.",
    topic: "explain",
    layout: "open",
    parts: [way("דרך ראשונה:", "טעינת טלפון."), how("כדי שיוכלו להתקשר הביתה."), way("דרך שנייה:", "ערכת עזרה ראשונה."), how("כדי לטפל בפצעים.")],
  },
  together(4, 5, 3),
];

/** The adapted sheet: 8 of the questions, 100 points by its own rubric. */
const ADAPTED: SheetItem[] = [start(10), idea(10), order(3, "במשבצות"), colors(4), angels(10), trueFalse(4), purpose(10), together(5, 6, 1)];

export type TrailVersion = "full" | "adapted";
/** The two sheets on the same text. The child's screen calls them sheet A and sheet B, never "adapted". */
export const TRAIL_SHEETS: Record<TrailVersion, { items: SheetItem[]; pdf: string; keyPdf: string }> = {
  full: { items: FULL, pdf: fullPdf, keyPdf: fullKeyPdf },
  adapted: { items: ADAPTED, pdf: adaptedPdf, keyPdf: adaptedKeyPdf },
};
