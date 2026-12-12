// @ts-nocheck
// Teaching content © Almog Ezra. Ported verbatim from the original single-page app.
// Do not edit by hand here: typed access goes through ./index.ts.
const T=(t,body)=>`<div class="card"><h3 style="font-size:21px;margin-bottom:6px">${t}</h3>${body}</div>`;
const ex=(s,eq)=>`<div class="tip" style="margin:8px 0 0">${s}${eq?`<br>← ${eq}`:''}</div>`;
const kind=(ic,n,d,s,eq)=>`<div class="kd"><b>${ic} ${n}</b><div class="sub" style="color:#4a4d75">${d}</div>${ex(s,eq)}</div>`;
export const LESSON=`
${T('מאזכר – את מי הוא מזכיר?','<b>מאזכר</b> הוא מילה שמחליפה מילה אחרת שכבר הוזכרה קודם בטקסט. במשפט הראשון מופיע <b>הנושא</b>, ובהמשך משתמשים במילה אחרת שמזכירה אותו.'+ex('נוי הלכה לספרייה, <span class="hl">היא</span> רצתה לשאול ספר.','"היא" = נוי'))}
${T('למה צריך מאזכרים? 🤔',`<div class="ba"><div class="bad"><b>בלי מאזכרים 😴</b><br>דני הלך לים. דני שחה בים. דני בנה ארמון בחול.</div><div class="good"><b>עם מאזכרים 😊</b><br>דני הלך לים. <span class="hl">הוא</span> שחה <span class="hl">בו</span> ובנה ארמון בחול.</div></div><p style="margin:10px 0 0">המאזכרים עוזרים לנו לא לחזור שוב ושוב על אותה מילה, והטקסט נשמע הרבה יותר יפה.</p>`)}
${T('איך מזהים? 🕵️','<ol style="margin:0;padding-inline-start:1.3em"><li>מוצאים את המאזכר ושואלים: <b>על מי או על מה מדובר?</b></li><li>מחפשים <b>אחורה</b> בטקסט את המילה שהוא מחליף.</li><li><b>מחליפים ובודקים:</b> שמים את המילה שמצאנו במקום המאזכר. אם המשפט הגיוני – צדקנו!</li></ol>'+ex('אבא קנה מחשב חדש. <span class="hl">הוא</span> מהיר מאוד.','"המחשב מהיר מאוד" ✓ &nbsp; "אבא מהיר מאוד" ✗ &nbsp;→ "הוא" = המחשב'))}
${T('סוגים של מאזכרים 🧩',`<div class="ref-kinds">
${kind('👤','כינויי גוף','הוא, היא, הם, הן','מאיה ציירה ציור, <span class="hl">היא</span> אוהבת לצייר.','"היא" = מאיה')}
${kind('🎒','כינוי שייכות','מילה אחת שאומרת "של מי": עטו, ידה, ביתם','<span class="hl">מכוניתו</span> של אבא חדשה.','מכוניתו = המכונית שלו')}
${kind('👉','כינוי רומז','זה, זו, זאת, אלה, שם','ראיתי ציור על הקיר. <span class="hl">זה</span> ציור מרשים!','"זה" = הציור')}
${kind('🔄','מאזכר נרדף','מילה אחרת עם משמעות קרובה','החתול טיפס על העץ. <span class="hl">החיה הקטנה</span> פחדה לרדת.','"החיה הקטנה" = החתול')}
${kind('🔢','שם מספר','שניהם, שתיהן, שלושתם, שלושתן, ארבעתם','גיל ועומר שיחקו בחצר. <span class="hl">שניהם</span> נהנו.','"שניהם" = גיל ועומר')}
${kind('🔁','מאזכר חוזר','אותה מילה חוזרת שוב בטקסט','החתול ישן. <span class="hl">החתול</span> התעורר.','כדאי להחליף ב"הוא"')}
</div>`)}
${T('הכלל החשוב: התאמה ⚖️','המאזכר צריך להתאים למילה שהוא מחליף: <b>זכר או נקבה</b>, <b>אחד או רבים</b>.'+`
<div class="scroll" style="margin-top:10px"><table class="mt"><thead><tr><th></th><th>זכר, אחד</th><th>נקבה, אחת</th><th>זכר, רבים</th><th>נקבה, רבות</th></tr></thead><tbody>
<tr><th>מי?</th><td>הוא</td><td>היא</td><td>הם</td><td>הן</td></tr>
<tr><th>את מי?</th><td>אותו</td><td>אותה</td><td>אותם</td><td>אותן</td></tr>
<tr><th>למי?</th><td>לו</td><td>לה</td><td>להם</td><td>להן</td></tr>
<tr><th>של מי?</th><td>שלו</td><td>שלה</td><td>שלהם</td><td>שלהן</td></tr>
<tr><th>דוגמה</th><td>הכלב</td><td>השמלה</td><td>הדפים</td><td>הבנות</td></tr></tbody></table></div>`+ex('סבא וסבתא הגיעו. הבאנו <span class="hl">להם</span> פרחים.','שניים, לכן "להם"'))}`;
