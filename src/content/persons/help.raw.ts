// @ts-nocheck
// Teaching content © Almog Ezra. Ported verbatim from the original single-page app.
// Do not edit by hand here: typed access goes through ./index.ts.
import { ALL_IDX, GCOL, GTERM, GUF, NUM, PRON, T, VERBS } from "./data.raw";

function pronTable(){
  return `<table class="gt"><thead><tr><th class="corner">גוף</th>${[1,2,3].map(g=>`<th class="gh" style="--c:${GCOL[g]}">${GUF[g]}<small>${GTERM[g]}</small></th>`).join('')}</tr></thead><tbody>
  ${[0,1].map(n=>`<tr><th class="nh">${NUM[n]}</th>${[1,2,3].map(g=>`<td style="--c:${GCOL[g]}">${PRON.filter(p=>p.g===g&&p.n===n).map(p=>p.p).join('<br>')}</td>`).join('')}</tr>`).join('')}
  </tbody></table>`;
}
function timeline(){
  return `<div class="tl">${['past','pres','fut'].map(k=>`<div style="background:${T[k].c}"><b>${T[k].n}</b><small>${T[k].d}</small><small style="margin-top:4px">${T[k].w.join(' · ')}</small></div>`).join('')}</div>`;
}
export const HELP={
 pron:()=>`<h3 style="color:${GCOL[1]}">מי הגוף? 🙋</h3>
  <p>כינויי הגוף אומרים לנו <b>מי</b> עושה את הפעולה. לכל גוף יש גם שם בדקדוק: <b>ראשון – מדבר</b>, <b>שני – נוכח</b>, <b>שלישי – נסתר</b>.</p>${pronTable()}
  <div class="tip" style="margin-top:10px"><b>איך זוכרים?</b><br>
  גוף <b>ראשון</b> – <b>מדבר</b>: מי שמדבר הוא זה שעושה את הפעולה (אני). "אנחנו" = אני יחד עם אחרים.<br>גוף <b>שני</b> – <b>נוכח</b>: מי שאני פונה אליו ומדבר/ת איתו (אתה, את, אתם, אתן).<br>גוף <b>שלישי</b> – <b>נסתר</b>: מי שמדברים עליו. הוא לא המדבר וגם לא מי שפונים אליו (הוא, היא, הם, הן).</div>
  <div class="tip pink"><b>שימו לב:</b> הנסתר יכול לעמוד ממש לידנו! במשפט "דני, <b>היא</b> הביאה לך מתנה" – "היא" נמצאת כאן, אבל לא פונים אליה אלא מדברים עליה, ולכן היא <b>נסתרת</b>.<br>
  <b>זכר ונקבה:</b> מדבר / מדברת · נוכח / נוכחת · נסתר / נסתרת · וברבים: מדברים, נוכחים / נוכחות, נסתרים / נסתרות.</div>
  <div class="tip blue"><b>טריק:</b> "אני ודני" = <b>אנחנו</b> · "אתה ודני" = <b>אתם</b> · "דני ורותי" = <b>הם</b> · "רותי ומיכל" = <b>הן</b></div>`,
 tense:()=>`<h3 style="color:${T.past.c}">באיזה זמן? ⏰</h3>
  <p>הפועל מספר לנו <b>מתי</b> קרה הדבר.</p>${timeline()}
  <div class="tip"><b>איך בודקים?</b> מנסים להוסיף לפני המשפט "אתמול", "עכשיו" או "מחר" ובודקים מה נשמע נכון.<br>
  "<b>אתמול</b> כתבתי" ✓ ← עבר · "<b>עכשיו</b> כותב" ✓ ← הווה · "<b>מחר</b> אכתוב" ✓ ← עתיד</div>
  <div class="tip blue"><b>רמזים בפועל:</b> בעבר יש סיומות כמו ־תי, ־נו, ־תם. בהווה, בפעלים כמו כותב, שומר ולומד, יש ו׳ אחרי האות הראשונה (אבל לא בכל הפעלים: משחק, מטייל). בעתיד יש בהתחלה אחת מאותיות <b>אית"ן – א, י, ת, נ</b> (אכתוב, יכתוב, תכתוב, נכתוב).</div>`,
 conj:()=>`<h3 style="color:${T.fut.c}">נטיית הפועל ✏️</h3>
  <p>הפועל משתנה לפי <b>הגוף</b> (מי?) ולפי <b>הזמן</b> (מתי?). זה נקרא <b>נטיית הפועל</b>.</p>
  ${conjTable(VERBS[0])}
  <div class="tip" style="margin-top:10px"><b>שני צעדים:</b> 1. מי עושה? (מוצאים את הגוף) 2. מתי? (מחפשים מילת זמן כמו אתמול/עכשיו/מחר). ואז בוחרים את הצורה מהשורה ומהעמודה המתאימות.</div>`,
 imp:()=>`<h3 style="color:${T.imp.c}">ציווי 📣</h3>
  <p><b>ציווי</b> הוא צורת פועל שבה מבקשים או נותנים הוראה למישהו: "<b>סגור</b> את החלון!"</p>
  <div class="tip"><b>אל מי פונים?</b> רק אל <b>גוף שני – נוכח</b>, כלומר אל מי שמדברים אליו:<br>
  אל בן (אתה): <b>סגור!</b> · אל בת (את): <b>סגרי!</b> · אל קבוצה (אתם/אתן): <b>סגרו!</b></div>
  <div class="tip blue"><b>איך בונים?</b> לוקחים את העתיד ומורידים את ה־ת׳ שבהתחלה:<br>
  תסגור ← <b>סגור</b> · תסגרי ← <b>סגרי</b> · תסגרו ← <b>סגרו</b><br>כך בפעלים שאנחנו מתרגלים כאן. יש פעלים שמשתנים קצת אחרת: תביאו ← <b>הביאו</b>.</div>
  <div class="tip pink"><b>ציווי שלילי (לא לעשות):</b> כותבים <b>אל</b> + פועל בעתיד:<br>
  <b>אל תסגור!</b> · <b>אל תסגרי!</b> · <b>אל תסגרו!</b><br>✗ לא אומרים "אל סגור".</div>`,
 agree:()=>`<h3 style="color:${GCOL[3]}">התאמה 👍</h3>
  <p>במשפט נכון, הפועל צריך <b>להתאים</b> לגוף ולזמן:</p>
  <div class="tip"><b>1. התאמה לגוף:</b> "אני כתבתי" ✓ · "אני כתב" ✗<br>
  "הן כותבות" ✓ · "הן כותבים" ✗ (הן = נקבה רבות)</div>
  <div class="tip blue"><b>2. התאמה לזמן:</b> "<b>מחר</b> אכתוב" ✓ · "<b>מחר</b> כתבתי" ✗<br>
  מילת הזמן (אתמול, עכשיו, מחר) חייבת להסתדר עם הפועל.</div>
  <div class="tip pink"><b>3. ציווי:</b> פונים לבת: "נועה, <b>סגרי</b>!" ✓ · "נועה, סגור!" ✗</div>`,
 eitan:()=>`<h3 style="color:#0e7490">אותיות אית"ן 🔤</h3>
  <p>בזמן <b>עתיד</b> הפועל מתחיל תמיד באחת מארבע האותיות <b>א, י, ת, נ</b>. קוראים להן אותיות <b>אית"ן</b>, והאות מגלה לנו <b>מי הגוף</b>!</p>
  <div class="eit">
   <div style="--c:${GCOL[1]}"><span class="L">א</span><b>אני</b> (מדבר)<small>אכתוב, אסגור, אלמד</small></div>
   <div style="--c:${GCOL[1]}"><span class="L">נ</span><b>אנחנו</b> (מדברים)<small>נכתוב, נסגור, נלמד</small></div>
   <div style="--c:${GCOL[2]}"><span class="L">ת</span><b>אתה, את, אתם, אתן</b> (נוכח) וגם <b>היא</b> (נסתרת)<small>תכתוב, תכתבי, תכתבו</small></div>
   <div style="--c:${GCOL[3]}"><span class="L">י</span><b>הוא, הם</b> (נסתר) וגם <b>הן</b> (נסתרות)<small>יכתוב, יכתבו</small></div>
  </div>
  <div class="tip"><b>שימו לב לת׳!</b> היא מופיעה גם בנוכח וגם בנסתרת:<br>"<b>אתה</b> תכתוב" וגם "<b>היא</b> תכתוב" – אותה מילה! לכן בודקים מי הנושא במשפט.</div>
  <div class="tip blue"><b>גם הסוף עוזר:</b> ־י בסוף = <b>את</b> (תכתבי) · ־ו בסוף = <b>רבים</b> (תכתבו, יכתבו)</div>
  <div class="tip pink"><b>וקשר לציווי:</b> הציווי פונה תמיד לנוכח, ולכן בונים אותו מהעתיד ומורידים את ה־<b>ת׳</b>:<br>תכתוב ← <b>כתוב!</b> · תכתבי ← <b>כתבי!</b> · תכתבו ← <b>כתבו!</b></div>
  <div class="ex"><b>טריק לזכירה:</b> "אֵיתָן" פירושו חזק. אותיות אית"ן הן האותיות החזקות של העתיד.</div>`,
 read:()=>`<h3>קריאה והבנה 🦋</h3><p>קראו כל משפט ושאלו: <b>מי</b> עושה? <b>מתי</b>? ואז בחרו את הפועל שמתאים לשניהם.</p>`+HELP.agree()
};
export function conjTable(v){
  const f=v.f;
  return `<div class="ctw"><table class="ct"><thead><tr><th style="background:#7b61ff">גוף</th>${['past','pres','fut','imp'].map(k=>`<th style="background:${T[k].c}">${T[k].n}</th>`).join('')}</tr></thead><tbody>
  ${ALL_IDX.map(i=>{
    const pres=f.presBoth[i]||f.pres[i];
    const imp=f.imp[i]?f.imp[i]+'!'+(i===7&&!v.k?'*':''):'—';
    return `<tr class="${i===4?'sep':''}"><th style="color:${GCOL[PRON[i].g]}">${PRON[i].p}<small>${GUF[PRON[i].g]} (${GTERM[PRON[i].g]}) ${NUM[PRON[i].n]}</small></th>
     <td>${f.past[i]}</td><td>${pres}</td><td>${f.fut[i]}${!v.k&&(i===7||i===9)?'*':''}</td><td class="${f.imp[i]?'':'none'}">${imp}</td></tr>`}).join('')}
  </tbody></table></div>
  ${v.k?'':`<div class="small-note">* בלשון גבוהה אפשר לומר גם: אתן/הן ${'ת'+v.r.slice(0,2)+(v.pa?'':'ו')+v.r[2]+'נה'}, ובציווי לבנות: ${v.r.slice(0,2)+(v.pa?'':'ו')+v.r[2]+'נה'}!</div>`}`;
}
