// The author's presentation "שמות עצם – כיתה ד׳", ported verbatim from her slide deck, one slide
// per entry. © Almog Ezra. Trusted unit content: rendered with <Html>. Read only through ./index.ts.
// The deck's last line pointed at the nouns game's old address; in the app the slideshow shows a
// button to the nouns unit instead. The answers on the practice slide open one by one with a tap,
// as the clicks did in the deck. The speaker notes are not shown to the children.

const card = (color: string, body: string) => `<div class="b5-scard" style="--c:${color}">${body}</div>`;

export const SLIDES: string[] = [
  `<div class="b5-slide cover">
<svg class="b5-balloon" role="img" aria-label="בלון אדום עם חוט" viewBox="0 0 300 520">
<ellipse cx="150" cy="150" rx="125" ry="145" fill="#E8484A"/>
<ellipse cx="105" cy="95" rx="30" ry="42" fill="#FFFFFF" opacity="0.45"/>
<polygon points="135,290 165,290 150,312" fill="#B9363A"/>
<path d="M150 312 C 110 360, 190 400, 150 450 S 120 500, 160 515" stroke="#2B2D5C" stroke-width="6" fill="none"/>
</svg>
<p><span class="b5-stag">עברית · כיתה ד׳</span></p>
<h2 class="b5-stitle">שמות עצם</h2>
<p class="b5-slead">מה זה? מי זה? איפה? – כל מה שיש לו שם</p>
<p class="b5-sfoot">© כל הזכויות שמורות לאלמוג עזרא</p>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">מה זה שם עצם?</p>
<h2>שם עצם נותן שם לדברים שסביבנו</h2>
<p class="b5-slead">שם עצם הוא מילה שנותנת <b>שם</b> לאדם, לבעל חיים, לחפץ, למקום, או לרגש ולרעיון.</p>
<div class="b5-srow">
${card("#6A4FE8", "<h3>אדם</h3><p>כבאי, סבתא, טייסת</p>")}
${card("#C2570C", "<h3>בעל חיים</h3><p>ג׳ירפה, דבורה, תנין</p>")}
${card("#0E7490", "<h3>חפץ</h3><p>מזלג, תיק, מטרייה</p>")}
${card("#15803D", "<h3>מקום</h3><p>מוזיאון, חוף, ספרייה</p>")}
${card("#B3261E", "<h3>רגש או רעיון</h3><p>דמיון, תקווה, ביטחון</p>")}
</div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">איך בודקים?</p>
<h2>שני מבחנים לשם עצם</h2>
<div class="b5-srow">
${card("#6A4FE8", `<h3>1. מבחן ה׳ הידיעה</h3><p>אפשר להוסיף ה׳ לפני המילה.</p><p class="b5-sbig">מטרייה ← המטרייה</p><p class="yes">כן, שם עצם</p><p class="b5-sbig">צחק ← הצחק</p><p class="no">לא, זו פעולה</p>`)}
${card("#C2570C", `<h3>2. מבחן יש / אין</h3><p>אפשר לומר "יש ___" או "אין ___".</p><p class="b5-sbig">יש מזלג · אין זמן</p><p class="yes">כן, שמות עצם</p><p class="b5-sbig">יש רטוב · יש שתה</p><p class="no">לא, אלה לא שמות עצם</p>`)}
</div>
<div class="b5-snote"><p><b>שימו לב:</b> ה׳ הידיעה מתאימה גם למילים שמתארות (הרטוב, המהיר). לכן תמיד בודקים בשני המבחנים!</p></div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">סוגים של שמות עצם</p>
<h2>שם עצם מוחשי</h2>
<p class="b5-slead">משהו שאפשר להרגיש באחד מחמשת החושים: לראות, לשמוע, לגעת, להריח או לטעום.</p>
<div class="b5-srow">
${card("#DB2777", `<h3>ראייה</h3><p class="b5-sbig">קשת</p>`)}
${card("#6A4FE8", `<h3>שמיעה</h3><p class="b5-sbig">פעמון</p>`)}
${card("#0E7490", `<h3>מגע</h3><p class="b5-sbig">כרית</p>`)}
${card("#15803D", `<h3>ריח</h3><p class="b5-sbig">פרח</p>`)}
${card("#C2570C", `<h3>טעם</h3><p class="b5-sbig">גלידה</p>`)}
</div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">סוגים של שמות עצם</p>
<h2>שם עצם מופשט</h2>
<p class="b5-slead">מחשבה, רגש או רעיון. אי אפשר להרגיש אותו בחושים, אבל הוא קיים.</p>
<div class="b5-srow">
${["פחד", "תקווה", "חוכמה", "דמיון", "ביטחון"].map((w) => card("#15803D", `<p class="b5-sbig">${w}</p>`)).join("\n")}
</div>
<div class="b5-snote"><p><b>שאלה לכיתה:</b> אפשר לגעת ב"תקווה"? לא. אפשר לראות אותה? לא. אבל יש תקווה, ולכן היא שם עצם מופשט.</p></div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">סוגים של שמות עצם</p>
<h2>שם פעולה</h2>
<p class="b5-slead">סוג של שם עצם שמציין פעולה, בלי לציין מי ביצע אותה או מתי היא התרחשה.</p>
<div class="b5-srow">
${card("#B3261E", `<h3>פועל</h3><p class="b5-sbig">הילד <u>רץ</u> בחצר.</p><p>יודעים מי רץ (הילד) ומתי (כבר קרה).</p>`)}
${card("#15803D", `<h3>שם פעולה</h3><p class="b5-sbig"><u>הריצה</u> מחזקת את הגוף.</p><p>רק השם של הפעולה – בלי מי ובלי מתי.</p>`)}
</div>
<p>עוד שמות פעולה: ריצה, הליכה, כתיבה, קריאה, שחייה, קפיצה, אכילה, ציור, הקשבה, ריקוד</p>
<div class="b5-snote mint"><p><b>חשוב לזכור:</b> כל שם פעולה הוא שם עצם, <u><b>אבל לא</b></u> כל שם עצם הוא שם פעולה.</p></div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">סוגים של שמות עצם</p>
<h2>שם עצם פרטי ושם עצם כללי</h2>
<div class="b5-srow">
${card("#6A4FE8", "<h3>שם עצם פרטי</h3><p>שם מיוחד שנותנים לאדם, למקום, לחג, לקבוצה או לבעל חיים מסוים – כדי שנדע בדיוק על מי או על מה מדברים.</p>")}
${card("#C2570C", "<h3>שם עצם כללי</h3><p>מילה שמציינת אדם, בעל חיים, חפץ, מקום, צמח, רגש או מושג – בלי לציין את השם הפרטי שלו.</p>")}
</div>
<table class="b5-table b5-spairs">
<tr><th>שם עצם כללי</th><th>שם עצם פרטי</th></tr>
<tr><td>עיר</td><td>נתניה</td></tr>
<tr><td>חג</td><td>פסח</td></tr>
<tr><td>ילד</td><td>דני</td></tr>
<tr><td>כלב</td><td>רקסי</td></tr>
</table>
<p>בחופש נסענו ל<b>עיר</b> <b>אילת</b>.</p>
</div>`,

  `<div class="b5-slide dark">
<p class="b5-seyebrow">שימו לב!</p>
<h2>"שם עצם פרטי" זה לא רק השם הפרטי שלכם</h2>
<p class="b5-slead">בחיים אומרים "שם פרטי" על השם הראשון ו"שם משפחה" על השני. בדקדוק, שם עצם פרטי הוא כל שם של מישהו או משהו מסוים.</p>
<p class="b5-sbig">יוסי · כהן · נתניה · רקסי</p>
<p>כולם שמות עצם פרטיים!</p>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">זכר ונקבה</p>
<h2>בודקים עם זה או זאת</h2>
<div class="b5-srow">
${card("#0E7490", `<h3>זכר – זה</h3><p class="b5-sbig">זה כובע</p><p class="b5-sbig">זה מטוס</p><p class="b5-sbig">זה רחוב</p>`)}
${card("#B3261E", `<h3>נקבה – זאת</h3><p class="b5-sbig">זאת בובה</p><p class="b5-sbig">זאת מחברת</p><p class="b5-sbig">זאת חנות</p>`)}
</div>
<div class="b5-snote rose"><p><b>זהירות!</b> יש שמות עצם בנקבה בלי סיומת ה׳ או ת׳: <b>זאת דלת, זאת נעל, זאת ציפור, זאת עין, זאת רגל.</b></p></div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">יחיד ורבים</p>
<h2>אחד או יותר מאחד?</h2>
<div class="b5-srow">
${card("#0E7490", `<h3>סיומת "ים"</h3><p>בדרך כלל לשמות עצם בזכר</p><p class="b5-sbig">כובע ← כובע<u>ים</u></p>`)}
${card("#B3261E", `<h3>סיומת "ות"</h3><p>בדרך כלל לשמות עצם בנקבה</p><p class="b5-sbig">בובה ← בוב<u>ות</u></p>`)}
</div>
<div class="b5-srow">
<div class="b5-snote rose"><p><b>יוצאים מן הכלל</b><br>ארון ← ארונות (זכר!)<br>נמלה ← נמלים (נקבה!)</p></div>
<div class="b5-snote"><p><b>זוגות – סיומת "יים"</b><br>עין ← עיניים<br>רגל ← רגליים</p></div>
<div class="b5-snote sky"><p><b>צורות מיוחדות</b><br>בית ← בתים<br>איש ← אנשים</p></div>
</div>
</div>`,

  `<div class="b5-slide">
<p class="b5-seyebrow">בואו נתרגל</p>
<h2>שם עצם או לא? ואם כן – מאיזה סוג?</h2>
<div class="b5-srow">
${[
  ["גשם", "yes", "כן – מוחשי (רואים ומרגישים)"],
  ["קפץ", "no", "לא – זו פעולה (פועל)"],
  ["חוכמה", "yes", "כן – מופשט"],
  ["מהיר", "no", "לא – מילה מתארת"],
  ["ריצה", "yes", "כן – שם פעולה"],
  ["אילת", "yes", "כן – שם עצם פרטי"],
]
  .map(([w, ok, a]) => card("#6A4FE8", `<details class="b5-sans"><summary class="b5-sbig">${w}</summary><p class="${ok}">${a}</p></details>`))
  .join("\n")}
</div>
</div>`,

  `<div class="b5-slide dark">
<p class="b5-seyebrow">כל הכבוד!</p>
<h2>עכשיו – לאפליקציה</h2>
<p class="b5-slead">משחק הבלונים, ארנבים בגינה, מיון לסלים ועוד</p>
<p class="b5-sbig">אפליקציית "שמות עצם – כיתה ד׳"</p>
<p class="b5-sfoot">© כל הזכויות שמורות לאלמוג עזרא</p>
</div>`,
];
