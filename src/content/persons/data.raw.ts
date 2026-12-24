// @ts-nocheck
// Teaching content © Almog Ezra. Ported verbatim from her single-page app "גופים, זמנים וציווי – כיתה ד׳"
// (the version with three levels and the five games). Do not edit by hand here: typed access goes through ./index.ts.
export const PRON=[
 {p:'אני',g:1,n:0},{p:'אתה',g:2,n:0},{p:'את',g:2,n:0},{p:'הוא',g:3,n:0},{p:'היא',g:3,n:0},
 {p:'אנחנו',g:1,n:1},{p:'אתם',g:2,n:1},{p:'אתן',g:2,n:1},{p:'הם',g:3,n:1},{p:'הן',g:3,n:1}
];
export const GUF=['','ראשון','שני','שלישי'], NUM=['יחיד','רבים'];
export const GCOL=['','#7c3aed','#c2570c','#0e7490'];
export const GDESC=['','מי שמדבר','מי שמדברים אליו','מי שמדברים עליו'];
export const GTERM=['','מדבר','נוכח','נסתר'];
export const T={past:{n:'עבר',c:'#2f6fb5',d:'משהו שכבר קרה',w:['אתמול','בשבוע שעבר','לפני יומיים']},
         pres:{n:'הווה',c:'#15803d',d:'משהו שקורה עכשיו או קורה תמיד',w:['עכשיו','כרגע','בכל יום']},
         fut:{n:'עתיד',c:'#a16207',d:'משהו שעוד יקרה',w:['מחר','בשבוע הבא','בעוד שעה']},
         imp:{n:'ציווי',c:'#b91c1c',d:'בקשה או הוראה: "עשה!"'}};
// r = אותיות השורש, pa = עתיד בתנועת a (ילמד) , o = המשך המשפט
/* l = רמה, o = המשך המשפט, no = המשך לציווי שלילי, k = בניין: ברירת מחדל פעל; p פיעל, h הפעיל, t התפעל, x צורות מלאות */
export const VERBS=[
 {l:0,r:'כתב',inf:'לכתוב',o:'מכתב לסבתא',no:'על הקיר'},{l:0,r:'שמר',inf:'לשמור',o:'על הספר החדש',no:'את הגלידה בתיק'},
 {l:0,r:'סגר',inf:'לסגור',o:'את החלון',no:'את הדלת בכוח'},{l:0,r:'זרק',inf:'לזרוק',o:'את הכדור',no:'אבנים'},
 {l:0,r:'רקד',inf:'לרקוד',o:'במסיבה',no:'על השולחן'},{l:0,r:'גמר',inf:'לגמור',o:'את שיעורי הבית',no:'את כל העוגה לבד'},
 {l:0,r:'שבר',inf:'לשבור',o:'את קופת החיסכון',no:'צעצועים של אחרים'},{l:0,r:'קפצ',inf:'לקפוץ',o:'מעל החבל',no:'על המיטה'},
 {l:0,r:'בדק',inf:'לבדוק',o:'את התשובות',no:'את הטלפון בשיעור'},{l:0,r:'תפס',inf:'לתפוס',o:'את הכדור',no:'פרפרים ביד'},
 {l:0,r:'שטפ',inf:'לשטוף',o:'את הצלחת',no:'את הטלפון במים'},{l:0,r:'חתכ',inf:'לחתוך',o:'את הגזר',no:'נייר בסכין'},
 {l:1,r:'למד',inf:'ללמוד',o:'למבחן בחשבון',no:'עד חצות',pa:true},{l:1,r:'לבש',inf:'ללבוש',o:'מעיל חם',no:'מעיל בקיץ',pa:true},
 {l:1,r:'רכב',inf:'לרכוב',o:'על האופניים',no:'בלי קסדה',pa:true},{l:1,r:'צחק',inf:'לצחוק',o:'מהבדיחה',no:'על חברים',pa:true},
 {l:1,r:'שאל',inf:'לשאול',o:'את המורה',no:'אותי שוב ושוב',pa:true},{l:1,r:'פתח',inf:'לפתוח',o:'את המתנה',no:'את הדלת לזרים',pa:true},
 {l:1,r:'שלח',inf:'לשלוח',o:'הזמנה לחבר',no:'הודעות בשיעור',pa:true},{l:1,r:'ברח',inf:'לברוח',o:'מהדבורה',no:'מהשיעור',pa:true},
 {l:1,r:'מחק',inf:'למחוק',o:'את הטעות',no:'את התשובה הנכונה',pa:true},{l:1,r:'קרא',inf:'לקרוא',o:'סיפור מצחיק',no:'בחושך',pa:true},
 {l:1,r:'מצא',inf:'למצוא',o:'את הכדור האבוד',no:'תירוצים',pa:true},{l:1,r:'חזר',inf:'לחזור',o:'הביתה מוקדם',no:'הביתה מאוחר'},
 {l:1,r:'עזר',inf:'לעזור',o:'לסבא בגינה',no:'לחתול לטפס על השולחן'},
 {l:2,k:'p',r:'שחק',inf:'לשחק',o:'בחצר',no:'בכביש'},{l:2,k:'p',r:'ספר',inf:'לספר',o:'סיפור מצחיק',no:'סודות של חברים'},
 {l:2,k:'p',r:'דבר',inf:'לדבר',o:'עם השכנים',no:'בזמן הסרט'},{l:2,k:'p',r:'חפש',inf:'לחפש',o:'את המפתח',no:'בתיק של אחרים'},
 {l:2,k:'p',r:'בקש',inf:'לבקש',o:'עזרה מחבר',no:'עוד ועוד ממתקים'},{l:2,k:'p',r:'סדר',inf:'לסדר',o:'את החדר',no:'את הספרים על הרצפה'},
 {l:2,k:'h',r:'דלק',inf:'להדליק',o:'את האור',no:'גפרורים'},{l:2,k:'h',r:'קשב',inf:'להקשיב',o:'למורה',no:'לשיחות של אחרים'},
 {l:2,k:'h',r:'סבר',inf:'להסביר',o:'את כללי המשחק',no:'בצעקות'},{l:2,k:'t',r:'לבש',inf:'להתלבש',o:'בבגדי חורף',no:'לאט בבוקר'},
 {l:2,k:'t',r:'קלח',inf:'להתקלח',o:'אחרי האימון',no:'במים רותחים'},
 {l:2,k:'x',inf:'ללכת',o:'לספרייה',no:'לבד בלילה',x:['הלכתי הלכת הלכת הלך הלכה הלכנו הלכתם הלכתן הלכו הלכו','הולך הולכת הולכים הולכות','אלך תלך תלכי ילך תלך נלך תלכו תלכו ילכו ילכו','לך לכי לכו']},
 {l:2,k:'x',inf:'להביא',o:'כדור מהבית',no:'צעצועים לשיעור',x:['הבאתי הבאת הבאת הביא הביאה הבאנו הבאתם הבאתן הביאו הביאו','מביא מביאה מביאים מביאות','אביא תביא תביאי יביא תביא נביא תביאו תביאו יביאו יביאו','הבא הביאי הביאו']}
];
/* בכל רמה פעלים אחרים, ובלי לחזור על אותו פועל שוב ושוב */
let vbBag=[];
export function vb(L){vbBag=vbBag.filter(v=>v.l===L);if(!vbBag.length)vbBag=shuffle(VERBS.filter(v=>v.l===L));return vbBag.pop()}
/* מסיחים מזמן אחר – רק כאלה שבאמת לא מתאימים למילת הזמן ("מחר הוא כותב" ו"בכל יום הוא כתב" תקינים בעברית) */
export const WRONG_T={past:['pres','fut'],pres:['past','fut'],fut:['past']};
export const timeWord=(t,L)=>t==='pres'&&L>0?'ברגע זה ממש':pick(T[t].w);
export const FIN={'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'};
export const F=w=>w.slice(0,-1)+(FIN[w.slice(-1)]||w.slice(-1));
function pack(past,pr,fut,imp){const [ms,fs,mp,fp]=pr;return {past,pres:[ms,ms,fs,ms,fs,mp,mp,fp,mp,fp],presBoth:{0:ms+' / '+fs,5:mp+' / '+fp},fut,imp:{1:imp[0],2:imp[1],6:imp[2],7:imp[2]}}}
const pastOf=(a,b)=>[a+'תי',a+'ת',a+'ת',b,b+'ה',a+'נו',a+'תם',a+'תן',b+'ו',b+'ו'];
const futOf=a=>['א'+a,'ת'+a,'ת'+a+'י','י'+a,'ת'+a,'נ'+a,'ת'+a+'ו','ת'+a+'ו','י'+a+'ו','י'+a+'ו'];
function conj(v){
  if(v.k==='x'){const [p,r,f,i]=v.x.map(t=>t.split(' '));return pack(p,r,f,i)}
  if(v.k){const [a,b,c]=v.r.split(''),q=a+b+c;
    if(v.k==='p'){const h=a+'י'+b+c;return pack(pastOf(h,h),['מ'+q,'מ'+q+'ת','מ'+q+'ים','מ'+q+'ות'],futOf(q),[q,q+'י',q+'ו'])}
    if(v.k==='h'){const h=a+b+'י'+c;return pack(pastOf('ה'+q,'ה'+h),['מ'+h,'מ'+h+'ה','מ'+h+'ים','מ'+h+'ות'],futOf(h),['ה'+q,'ה'+h+'י','ה'+h+'ו'])}
    const h='ת'+q;return pack(pastOf('ה'+h,'ה'+h),['מ'+h,'מ'+h+'ת','מ'+h+'ים','מ'+h+'ות'],futOf(h),['ה'+h,'ה'+h+'י','ה'+h+'ו'])}
  const [a,b,c]=v.r.split(''), s=a+b+c;
  const sg=v.pa?F(s):a+b+'ו'+F(c);
  const ms=F(a+'ו'+b+c), fs=a+'ו'+b+c+'ת', mp=a+'ו'+b+c+'ים', fp=a+'ו'+b+c+'ות';
  return {
    past:[s+'תי',s+'ת',s+'ת',F(s),s+'ה',s+'נו',s+'תם',s+'תן',s+'ו',s+'ו'],
    pres:[ms,ms,fs,ms,fs,mp,mp,fp,mp,fp],
    presBoth:{0:ms+' / '+fs,5:mp+' / '+fp},
    fut:['א'+sg,'ת'+sg,'ת'+s+'י','י'+sg,'ת'+sg,'נ'+sg,'ת'+s+'ו','ת'+s+'ו','י'+s+'ו','י'+s+'ו'],
    imp:{1:sg,2:s+'י',6:s+'ו',7:s+'ו'}
  };
}
VERBS.forEach(v=>v.f=conj(v));
export const NAMES={1:['יוסי','דני','איתי','עומר'],2:['נועה','מאיה','שירה','טליה'],6:['ילדים','חברים'],7:['בנות','חברות']};
export const SINGLE_IDX=[0,1,2,3,4], ALL_IDX=[0,1,2,3,4,5,6,7,8,9];
export const PRES_IDX=[1,2,3,4,6,7,8,9]; // בלי "אני" ו"אנחנו" (אפשר זכר או נקבה)
export const TOPICS={pron:'זיהוי הגוף',tense:'זיהוי הזמן',conj:'נטיית הפועל',imp:'ציווי',agree:'התאמה בין הגוף לפועל',read:'קריאה והבנה',eitan:'אותיות אית"ן'};

/* ================== קטעי קריאה ================== */
export const READ=[
[ {t:'יום בים',
  p:'אתמול [[הלכנו|הולכים|נלך]] אני ואחי לים. אחי [[בנה|בונה|יבנה]] ארמון גדול מחול, ואני [[אספתי|אוסף|אאסוף]] צדפים צבעוניים. אמא [[קראה|קוראת|תקרא]] ספר מתחת לשמשייה. בערב כולנו [[חזרנו|חוזרים|נחזור]] הביתה עייפים ושמחים.',
  q:[{q:'באיזה זמן כתוב הסיפור?',a:'עבר',d:['הווה','עתיד']},
     {q:'במשפט "הלכנו אני ואחי" – מה פירוש "אני ואחי"?',a:'אנחנו – גוף ראשון (מדבר) רבים',d:['הם – גוף שלישי (נסתר) רבים','אתם – גוף שני (נוכח) רבים']}]},
 {t:'הכלב של דנה',
  p:'אתמול דנה [[חזרה|חוזרת|תחזור]] מבית הספר ולא מצאה את הכלב שלה, רקסי. היא [[חיפשה|מחפשת|תחפש]] אותו בחצר ו[[שאלה|שואלת|תשאל]] את השכנים. פתאום היא [[שמעה|שומעת|תשמע]] נביחה מתוך הארון. רקסי [[קפץ|קופץ|יקפוץ]] החוצה, וכולם צחקו.',
  q:[{q:'באיזה זמן כתוב הסיפור?',a:'עבר',d:['הווה','עתיד']},{q:'איזה כינוי גוף מתאים במקום "דנה"?',a:'היא – נסתרת',d:['הוא – נסתר','את – נוכחת']}]},
 {t:'הפסקה בחצר',
  p:'ברגע זה יש הפסקה בבית הספר. הילדים [[משחקים|שיחקו|ישחקו]] בחצר. נועה [[קופצת|קפצה|תקפוץ]] בחבל, ויוסי [[זורק|זרק|יזרוק]] כדור לסל. המורה [[עומדת|עמדה|תעמוד]] ליד השער ו[[מדברת|דיברה|תדבר]] עם השומר.',
  q:[{q:'באיזה זמן כתוב הקטע?',a:'הווה',d:['עבר','עתיד']},{q:'איזה כינוי גוף מתאים במקום "הילדים"?',a:'הם – נסתרים',d:['אתם – נוכחים','אנחנו – מדברים']}]}],
[ {t:'הטיול של מחר',
  p:'מחר הכיתה שלנו [[תצא|יצאה|יצאו]] לטיול בגליל. המורה אמרה לנו: "ילדים, [[הביאו|הביאי|יביאו]] כובע ובקבוק מים!" אני [[אארוז|יארוז|תארוז]] את התיק כבר הערב. אחותי הקטנה ביקשה ממני: "[[אל תשכח|אל שכח|לא שכחת]] להביא לי מזכרת!" בטיול אנחנו [[נראה|ראינו|יראו]] פרחים ובעלי חיים.',
  q:[{q:'במשפט "ילדים, הביאו כובע!", באיזו צורה כתוב הפועל?',a:'ציווי',d:['עבר','הווה']},
     {q:'אל מי פונה האחות במשפט "אל תשכח להביא לי מזכרת"?',a:'אל המספר – נוכח (אתה)',d:['אל המורה – נסתרת (היא)','אל כל הכיתה – נוכחים (אתם)']}]},
 {t:'העוגה של סבא',
  p:'מחר סבא ואני [[נכין|הכנו|יכינו]] עוגת תפוחים. סבא [[יחתוך|חתך|תחתוך]] את התפוחים, ואני [[אערבב|יערבב|תערבב]] את הבצק. אחר כך סבא יגיד לי: "יונתן, [[פתח|פתחי|פתחו]] את התנור, ו[[אל תיגע|אל גע|לא נגעת]] בתבנית החמה!"',
  q:[{q:'באיזה זמן כתוב המשפט הראשון?',a:'עתיד',d:['עבר','הווה']},{q:'אל מי סבא פונה במילה "פתח"?',a:'אל יונתן – נוכח (אתה)',d:['אל סבתא – נסתרת (היא)','אל כל המשפחה – נוכחים (אתם)']}]},
 {t:'מכתב מהמחנה',
  p:'אמא ואבא היקרים, אתמול [[הגענו|נגיע|הגיעו]] למחנה הקיץ. בלילה הראשון אני [[ישנתי|ישנה|ישנו]] באוהל עם שלושה חברים. ברגע זה אנחנו [[יושבים|ישבו|יושבת]] סביב המדורה. מחר אנחנו [[נטפס|טיפסנו|יטפסו]] על ההר, והמדריך [[יספר|סיפר|תספר]] לנו סיפורים מצחיקים. [[שמרו|שמרי|ישמרו]] לי מקום על הספה! איתי',
  q:[{q:'איזה משפט כתוב בעתיד?',a:'מחר אנחנו נטפס על ההר',d:['אתמול הגענו למחנה הקיץ','שמרו לי מקום על הספה']},{q:'אל מי פונה איתי במילה "שמרו"?',a:'אל אמא ואבא – נוכחים (אתם)',d:['אל החברים באוהל – נסתרים (הם)','אל המדריך – נסתר (הוא)']}]}],
[ {t:'הדבורים',
  p:'הדבורים [[חיות|חיים|חיה]] יחד בכוורת. כל דבורה [[עובדת|עובדים|עבדו]] קשה כדי לעזור לאחרות. הדבורים הפועלות [[אוספות|אוספים|אסף]] צוף מן הפרחים. לפני אלפי שנים בני האדם [[גילו|יגלו|מגלים]] שאפשר לאכול את הדבש שהדבורים מכינות. לכן סבא שלי תמיד אומר לנו: "[[שמרו|שמרה|ישמרו]] על הדבורים, ו[[אל תפגעו|אל פגעו|פוגעים]] בהן!"',
  q:[{q:'באיזה זמן כתובים רוב המשפטים בקטע?',a:'הווה',d:['עבר','עתיד']},
     {q:'למה כתוב "הדבורים אוספות" ולא "הדבורים אוספים"?',a:'כי "דבורים" היא מילה בנקבה, ברבים – כמו "הן"',d:['כי זה קרה בעבר','כי זה משפט ציווי']}]},
 {t:'שומרים על החוף',
  p:'לפני שנים רבות החוף שלנו [[היה|יהיה|הייתה]] נקי. היום אנשים [[משאירים|משאירות|ישאיר]] בו שקיות ובקבוקים. צבי הים [[חושבים|חושבות|חשבה]] שהשקיות הן מדוזות. בשבוע הבא הכיתה שלנו [[תנקה|ניקתה|ינקו]] את החוף, ועל השלט נכתוב: "[[אספו|אספה|יאספו]] את האשפה, ו[[אל תשאירו|אל השאירו|לא השארתם]] דבר בחול!"',
  q:[{q:'במשפט "אספו את האשפה!", באיזו צורה כתוב הפועל?',a:'ציווי',d:['עבר','הווה']},{q:'למה כתוב "הכיתה תנקה" ולא "הכיתה ינקו"?',a:'כי "כיתה" היא מילה בנקבה, ביחיד – כמו "היא"',d:['כי זה כבר קרה בעבר','כי פונים אל הכיתה ומבקשים ממנה']}]},
 {t:'ריאיון עם אסטרונאוטית',
  p:'שאלה: מתי [[החלטת|החליטו|תחליטי]] להיות אסטרונאוטית? תשובה: בגיל עשר [[הסתכלתי|הסתכלה|אסתכל]] בכוכבים ורציתי לטוס אליהם. היום אני [[מתאמנת|התאמנת|יתאמן]] שעות רבות. שאלה: מה [[תעשי|עשית|יעשו]] בחודש הבא? תשובה: אני [[אטוס|טסתי|תטוס]] לתחנת החלל. שאלה: מה תגידי לילדים שקוראים אותנו? תשובה: [[למדו|למדה|ילמדו]] הרבה, ו[[אל תוותרו|אל ויתרו|לא ויתרתם]] על החלומות שלכם!',
  q:[{q:'מי מדברת בתשובות?',a:'האסטרונאוטית – ולכן היא מדברת בגוף ראשון (אני)',d:['המראיינת – בגוף שני (את)','הילדים – בגוף שלישי (הם)']},{q:'מה אפשר ללמוד מהמילה "תעשי"?',a:'פונים אל בת (את), בזמן עתיד',d:['מדברים על בת (היא), בזמן עבר','הדוברת מספרת על עצמה (אני), בהווה']}]}]
];

/* ================== עזרים ================== */
export const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
export const gufName=i=>`גוף ${GUF[PRON[i].g]} (${GTERM[PRON[i].g]}) ${NUM[PRON[i].n]}`;
export const gufBadge=i=>`<b style="color:${GCOL[PRON[i].g]}">${PRON[i].p}</b> – ${gufName(i)}`;
const hl=w=>`<span class="hl">${esc(w)}</span>`;
function uniqOpts(ans,cands,n=3){const out=[];shuffle(cands).forEach(c=>{if(c!==ans&&!out.includes(c)&&out.length<n)out.push(c)});return shuffle([ans,...out])}

/* ================== מחוללי שאלות ================== */
function sent(t,i,v,form,time,mark=true){
  const w=mark?hl(form):esc(form);
  if(t==='imp'){const nm=pick(NAMES[i]);return `${nm}, ${w} ${esc(v.o)}!`}
  return `${time?esc(time)+' ':''}${PRON[i].p} ${w} ${esc(v.o)}.`;
}
function tenseIdx(t){return t==='pres'?PRES_IDX:ALL_IDX}

const PHR=[['אני ודני',5],['אתה ונועה',6],['דני ורותי',8],['רותי ומיכל',9],['את ומיכל',7],['הילדה',4],['הכלב',3],['העצים',8],['הציפורים',9],['המורה ואני',5],['את ויוסי',6],['סבתא',4],['השכנים',8],['המחברות',9],['אחותי ואני',5],['השולחן',3],['הבנות',9],['אבא ואמא',8],['אתה ואחיך',6],['הדלת',4],['החתול והכלב',8],['החברות שלי',9],['הנהג',3],['אתן והמורה שרה',7]];
const ROUND=8;
export const GEN={
 who(L){
  const base=GEN.whoBase(L), k=L===0?2:L===1?4:3;
  return shuffle(base.slice(0,ROUND-k).concat(GEN.eitan(k,L)));
 },
 eitan(k,L){
  const EX={0:'א׳ – אני (מדבר)',1:'ת׳ – אתה (נוכח)',2:'ת׳ – את (נוכחת). שימו לב גם ל־י׳ בסוף',3:'י׳ – הוא (נסתר)',4:'ת׳ – היא (נסתרת)',5:'נ׳ – אנחנו (מדברים)',6:'ת׳ – אתם (נוכחים). ו׳ בסוף = רבים',7:'ת׳ – אתן (נוכחות). ו׳ בסוף = רבים',8:'י׳ – הם (נסתרים). ו׳ בסוף = רבים'};
  return shuffle([0,1,2,3,4,5,6,7,8].concat([0,3,5])).slice(0,k).map(i=>{
    const v=vb(L), form=v.f.fut[i], let0=form[0], rest=form.slice(1);
    return {topic:'eitan',head:'איזו אות מאותיות אית"ן חסרה בפועל?',
      body:`<div class="sentence">מחר ${PRON[i].p} <span style="white-space:nowrap"><span class="blank" style="min-width:34px">?</span>${esc(rest)}</span> ${esc(v.o)}.</div>`,
      opts:['א','י','ת','נ'], ans:let0, letters:true,
      after:`<div class="sentence" style="font-size:19px;margin:6px 0">מחר ${PRON[i].p} ${hl(form)} ${esc(v.o)}.</div>${EX[i]}.`};
  });
 },
 whoBase(L){
  if(L===1) return shuffle(shuffle(PHR).slice(0,4).map(([w,i])=>({head:'איזה כינוי גוף מתאים במקום המילים?',body:`<div class="bigword" style="font-size:34px">${esc(w)}</div>`,
      opts:uniqOpts(PRON[i].p,PRON.map(p=>p.p)),ans:PRON[i].p,after:`"${esc(w)}" = ${gufBadge(i)}.`})).concat(GEN.pronQ(L).slice(0,4)));
  return L===0?GEN.pronQ(L):GEN.formQ(L);
 },
 pronQ(L){
  return shuffle(ALL_IDX).slice(0,ROUND).map(i=>{const v=vb(L);
    const opts=L===0?['גוף ראשון – מדבר','גוף שני – נוכח','גוף שלישי – נסתר']:[1,2,3].flatMap(g=>[0,1].map(n=>`${GTERM[g]} ${NUM[n]}`));
    const ans=L===0?`גוף ${GUF[PRON[i].g]} – ${GTERM[PRON[i].g]}`:`${GTERM[PRON[i].g]} ${NUM[PRON[i].n]}`;
    return {head:L===0?'באיזה גוף כתוב כינוי הגוף המודגש?':'מדבר, נוכח או נסתר? ויחיד או רבים?',
      body:`<div class="sentence">${hl(PRON[i].p)} ${v.f.past[i]} ${esc(v.o)}.</div>`,
      opts:opts, ans, one:L===0,
      after:`${gufBadge(i)}. ${PRON[i].g===1?'מדבר – זה מי שמדבר על עצמו.':PRON[i].g===2?'נוכח – זה מי שמדברים אליו.':'נסתר – זה מי שמדברים עליו.'}`};
  });
 },
 formQ(L){
  const C=[['past',0,'הסיומת ־תי מראה על "אני"'],['past',3,'אין סיומת – זה "הוא" בעבר'],['past',4,'הסיומת ־ה מראה על "היא"'],['past',5,'הסיומת ־נו מראה על "אנחנו"'],['past',6,'הסיומת ־תם מראה על "אתם"'],['past',7,'הסיומת ־תן מראה על "אתן"'],
           ['fut',0,'האות א׳ בהתחלה מראה על "אני" בעתיד'],['fut',2,'ת׳ בהתחלה ו־י׳ בסוף מראות על "את"'],['fut',3,'האות י׳ בהתחלה מראה על "הוא" בעתיד'],['fut',5,'האות נ׳ בהתחלה מראה על "אנחנו" בעתיד']];
  return shuffle(C).slice(0,ROUND).map(([t,i,clue])=>{
    const v=vb(L), form=v.f[t][i];
    const others=ALL_IDX.filter(j=>v.f[t][j]!==form).map(j=>PRON[j].p);
    return {head:'מי עושה את הפעולה? בחרו את כינוי הגוף המתאים:',
      body:`<div class="bigword">${form}</div><div class="sub" style="text-align:center;margin-top:-8px">(${T[t].n})</div>`,
      opts:uniqOpts(PRON[i].p,others), ans:PRON[i].p,
      after:`<b>${PRON[i].p} ${form}</b>. ${clue}. ${gufName(i)}.`};
  });
 },
 tense(L){
  const ts=L===2?['past','pres','fut','imp','past','pres','fut','imp']:['past','pres','fut','past','pres','fut','past','fut'];
  return shuffle(ts).map(t=>{
    const v=vb(L);
    const i=t==='imp'?pick([1,2]):pick(t==='pres'?PRES_IDX:ALL_IDX);
    const form=t==='imp'?v.f.imp[i]:v.f[t][i];
    const tw=L===0&&t!=='imp'?pick(T[t].w):'';
    const opts=L===2?['עבר','הווה','עתיד','ציווי']:['עבר','הווה','עתיד'];
    const why=tw?`המילה "<b>${tw}</b>" מראה שזה <b>${T[t].n}</b>.`:
      t==='past'?`"${form}" מספר על משהו שכבר קרה. אפשר להוסיף "אתמול".`:
      t==='pres'?`"${form}" מספר על משהו שקורה עכשיו. אפשר להוסיף "עכשיו".`:
      t==='fut'?`"${form}" מתחיל באות ${form[0]}׳ ומספר על משהו שעוד יקרה. אפשר להוסיף "מחר".`:
      `"${form}!" היא בקשה או הוראה שפונים בה אל מישהו – זה <b>ציווי</b>.`;
    return {head:L===2?'באיזו צורה כתוב הפועל המודגש: עבר, הווה, עתיד או ציווי?':'באיזה זמן כתוב הפועל המודגש?',body:`<div class="sentence">${sent(t,i,v,form,tw)}</div>`,
      opts, ans:T[t].n, one:false, tdots:true, after:why};
  });
 },
 fill(L){
  const ts=L===0?['past','pres']:['past','pres','fut'];
  return Array.from({length:ROUND},()=>{
    const t=pick(ts), v=vb(L);
    const pool=L===2?tenseIdx(t):tenseIdx(t).filter(i=>L===0?i<5||i===8:true);
    const i=pick(pool), ans=v.f[t][i], tw=timeWord(t,L);
    let cands;
    if(L===0) cands=tenseIdx(t).map(j=>v.f[t][j]);
    else if(L===1) {const o=WRONG_T[t].map(x=>v.f[x][i]);cands=[...o,...shuffle([...new Set(tenseIdx(t).map(j=>v.f[t][j]))].filter(w=>w!==ans)).slice(0,3-o.length)]}
    else cands=[pick(WRONG_T[t].map(x=>v.f[x][i])),...tenseIdx(t).filter(j=>PRON[j].g===PRON[i].g||PRON[j].n===PRON[i].n).map(j=>v.f[t][j])];
    const [a,b]=[`${esc(tw)} ${PRON[i].p} `,` ${esc(v.o)}.`];
    return {head:'בחרו את צורת הפועל המתאימה:',
      body:`<div class="sentence">${a}<span class="blank">?</span>${b} <span class="hint">(${v.inf})</span></div>`,
      opts:uniqOpts(ans,cands), ans,
      after:`<div class="sentence" style="font-size:19px;margin:6px 0">${a}${hl(ans)}${b}</div>מי? ${gufBadge(i)} · מתי? "<b>${tw}</b>" ← <b>${T[t].n}</b>.`};
  });
 },
 command(L){
  const types=L===0?['A']:L===1?['A','A','B','B']:['B','C','D','C','D','A'];
  return Array.from({length:ROUND},(_,k)=>{
    const ty=types[k%types.length], v=vb(L), f=v.f;
    if(ty==='A'){
      const i=pick([1,2,6,7]), nm=pick(NAMES[i]), ans=f.imp[i];
      return {head:'השלימו את הפועל בציווי:',
        body:`<div class="sentence">${esc(nm)}, <span class="blank">?</span> ${esc(v.o)}! <span class="hint">(${v.inf})</span></div>`,
        opts:uniqOpts(ans,[f.imp[1],f.imp[2],f.imp[6],f.past[4],f.past[3]]), ans,
        after:`פונים אל <b>${esc(nm)}</b> – ${gufBadge(i)}. לכן: <span class="hl">${ans}!</span> ${v.k?`(הציווי של "${v.inf}")`:`(מ"${f.fut[i]}" בלי ת׳)`}.${i===7?' לבנות אפשר לומר גם בלשון גבוהה בצורה אחרת, אבל "'+ans+'" נכון.':''}`};
    }
    if(ty==='B'){
      const i=pick([1,2,6]), nm=pick(NAMES[i]), ans='אל '+f.fut[i];
      return {head:`בקשו מ${esc(nm)} לא ${v.inf}. השלימו ציווי שלילי:`,
        body:`<div class="sentence">${esc(nm)}, <span class="blank">?</span> ${esc(v.no)}!</div>`,
        opts:uniqOpts(ans,['אל '+f.imp[i],'אל '+f.fut[[1,2,6].find(j=>j!==i&&f.fut[j]!==f.fut[i])],'לא '+f.past[i]]), ans,
        after:`ציווי שלילי = <b>אל + עתיד</b>. פונים אל ${gufBadge(i)}, ולכן: <span class="hl">${ans}!</span> ✗ לא אומרים "אל ${f.imp[i]}".`};
    }
    if(ty==='C'){
      const i=pick([1,2,6]), ans=f.imp[i]+' '+v.o+'!';
      return {head:'איך אומרים את המשפט הזה כציווי?',
        body:`<div class="sentence">${PRON[i].p} ${hl(f.fut[i])} ${esc(v.o)}.</div>`,
        opts:uniqOpts(ans,[f.past[i]+' '+v.o+'!',f.imp[[1,2,6].find(j=>j!==i)]+' '+v.o+'!',f.pres[i]+' '+v.o+'!']), ans, one:true,
        after:`${v.k?'הופכים את העתיד לציווי':'מורידים את ה־ת׳ מהעתיד'}: ${f.fut[i]} ← <span class="hl">${f.imp[i]}!</span> (${gufName(i)}).`};
    }
    const i=pick([1,2]), nm=pick(NAMES[i]);
    const ans=`${nm}, ${f.imp[i]} ${v.o}!`;
    const wrong=[`אתמול ${PRON[i].p} ${f.past[i]} ${v.o}.`,`${PRON[i===1?3:4].p} ${f.pres[i===1?3:4]} ${v.o}.`,`מחר ${PRON[i===1?3:4].p} ${f.fut[i===1?3:4]} ${v.o}.`];
    return {head:'איזה משפט כתוב בציווי?',body:'',opts:shuffle([ans,...wrong]),ans,one:true,
      after:`"<b>${esc(ans)}</b>" – פונים אל ${esc(nm)} ומבקשים ממנו/ממנה לעשות משהו. זה ציווי. שאר המשפטים מספרים מה מישהו עשה, עושה או יעשה.`};
  });
 },
 tf(L){
  return Array.from({length:ROUND},()=>{
    const good=Math.random()<.5, v=vb(L), f=v.f;
    const mode=L===2&&Math.random()<.3?'imp':'tense';
    if(mode==='imp'){
      const i=pick([1,2,6]), nm=pick(NAMES[i]), ok=f.imp[i];
      const w=good?ok:f.imp[[1,2,6].filter(j=>j!==i&&f.imp[j]!==ok)[0]];
      return {head:'האם הפועל המודגש מתאים למשפט?',body:`<div class="sentence">${esc(nm)}, ${hl(w)} ${esc(v.o)}!</div>`,
        opts:['✓ מתאים','✗ לא מתאים'],ans:good?'✓ מתאים':'✗ לא מתאים',
        after:good?`נכון! פונים אל ${gufBadge(i)} ולכן "${ok}!".`:`פונים אל ${esc(nm)} – ${gufBadge(i)}. הנכון: <span class="hl">${esc(nm)}, ${ok} ${esc(v.o)}!</span>`};
    }
    const t=pick(L===0?['past','pres']:['past','pres','fut']), i=pick(tenseIdx(t)), tw=timeWord(t,L), ok=f[t][i];
    let w=ok, why='';
    if(!good){
      const wrongTense=L>0&&Math.random()<.5;
      if(wrongTense){const t2=pick(WRONG_T[t]);w=f[t2][i];why=`"${tw}" מראה על <b>${T[t].n}</b>, אבל "${w}" הוא ${T[t2].n}.`}
      else{w=pick(tenseIdx(t).filter(j=>f[t][j]!==ok).map(j=>f[t][j]));why=`"${w}" לא מתאים ל"${PRON[i].p}".`}
    }
    return {head:'האם הפועל המודגש מתאים למשפט?',body:`<div class="sentence">${sent(t,i,v,w,tw)}</div>`,
      opts:['✓ מתאים','✗ לא מתאים'],ans:good?'✓ מתאים':'✗ לא מתאים',
      after:good?`נכון! "${PRON[i].p} ${ok}" – ${gufName(i)}, בזמן <b>${T[t].n}</b>.`:`${why} המשפט הנכון:<div class="sentence" style="font-size:19px;margin:6px 0">${sent(t,i,v,ok,tw)}</div>`};
  });
 }
 ,
 /* מפלצת: משפט עם טעות אחת, ובוחרים את התיקון */
 fix(L,n){
  return Array.from({length:n},()=>{
    const v=vb(L),t=pick(L===0?['past','pres']:['past','pres','fut']),i=pick(tenseIdx(t)),tw=timeWord(t,L),ok=v.f[t][i];
    const per=shuffle([...new Set(tenseIdx(t).map(j=>v.f[t][j]))].filter(w=>w!==ok)),oth=shuffle(WRONG_T[t].map(x=>v.f[x][i]));
    const useT=L>0&&Math.random()<.5,w=useT?oth[0]:per[0];
    const opts=shuffle([...new Set([ok,w,...per,...oth])].slice(0,4));
    return {say:`${tw} ${PRON[i].p} <span class="bad-w">${w}</span> ${esc(v.o)}!`,head:'המפלצת טעתה! מה צריך להיות במקום המילה המסומנת?',body:'',opts,ans:ok,
      after:`${useT?`"${tw}" מראה על <b>${T[t].n}</b>`:`הפועל צריך להתאים ל"${PRON[i].p}"`}: <span class="hl">${tw} ${PRON[i].p} ${ok} ${esc(v.o)}</span>`};
  });
 },
 /* מרוץ: שאלות קצרות של זיהוי זמן וגוף */
 race(L,n){
  return Array.from({length:n},(_,k)=>{
    const v=vb(L),ts=L===2?['past','pres','fut','imp']:['past','pres','fut'],t=ts[k%ts.length];
    if(k%3===2&&t!=='imp'){const i=pick(tenseIdx(t)),f=v.f[t][i],bad=[...new Set(ALL_IDX.filter(j=>v.f[t][j]!==f).map(j=>PRON[j].p))];
      return {topic:'pron',head:'מי מתאים לפועל?',body:`<div class="bigword">${f}</div>`,opts:uniqOpts(PRON[i].p,bad),ans:PRON[i].p,after:`<b>${PRON[i].p} ${f}</b> – ${gufName(i)}, ${T[t].n}.`}}
    const i=t==='imp'?pick([1,2,6]):pick(tenseIdx(t)),w=t==='imp'?v.f.imp[i]+'!':PRON[i].p+' '+v.f[t][i];
    return {head:'עבר, הווה, עתיד'+(L===2?' או ציווי?':'?'),body:`<div class="bigword">${w}</div>`,opts:ts.map(x=>T[x].n),ans:T[t].n,after:`"${w}" – <b>${T[t].n}</b>. ${T[t].d}.`};
  });
 }
};

/* ================== תוכן המשחקים: גופים, זמנים וציווי ================== */
export const GAME={
 mons:['בלבולינה','טעותינה','זמנזילה'],
 locks:[['who','pron'],['tense','tense'],['fill','conj'],['command','imp']],
 fish(L){
  const ks=L===2?['past','pres','fut','imp']:['past','pres','fut'],used=new Set();
  const word=t=>{let w;for(let k=0;k<40;k++){const v=vb(L);
    if(t==='imp')w=v.f.imp[pick([1,2,6])]+'!';else{const i=pick(tenseIdx(t));w=PRON[i].p+' '+v.f[t][i]}
    if(!used.has(w))break}used.add(w);return w};
  return shuffle(ks).slice(0,3).map(t=>{const oth=shuffle(ks.filter(x=>x!==t)),name=`<b style="color:${T[t].c}">${T[t].n}</b>`;
    return {title:T[t].n,goal:`פעלים ב${name}`,how:`לחצו רק על דגים שהפועל שלהם הוא ב${name}.`,help:t==='imp'?'imp':'tense',
      list:shuffle([...Array(5).fill(t),...Array.from({length:5},(_,k)=>oth[k%oth.length])]).map(x=>({w:word(x),ok:x===t,lab:T[x].n}))}});
 },
 wheelLabels:PRON.map(p=>p.p),
 wheel(L){
  const ts=shuffle(L===0?['past','pres','fut','past','pres','fut','past','fut']:['past','pres','fut','imp','past','pres','fut','imp']),last=[];
  return ts.map(t=>{const pool=(t==='imp'?[1,2,6,7]:tenseIdx(t)).filter(x=>!last.slice(-2).includes(x)),g=pick(pool);last.push(g);
    const v=vb(L),ans=t==='imp'?v.f.imp[g]:v.f[t][g];
    const c=[...new Set(t==='imp'?[v.f.imp[1],v.f.imp[2],v.f.imp[6]]:tenseIdx(t).map(j=>v.f[t][j]))].filter(w=>w!==ans);
    const o=[...new Set(['past','pres','fut'].filter(x=>x!==t).map(x=>v.f[x][g]))].filter(w=>w!==ans&&!c.includes(w));
    return {g,chips:[[PRON[g].p,GCOL[PRON[g].g]],[T[t].n,T[t].c],[v.inf,'#2b2d5c']],q:{head:'איזו צורה מתאימה לגוף, לזמן ולפועל?',body:'',opts:shuffle([ans,...shuffle(c).slice(0,2),...shuffle(o).slice(0,1)]),ans,
      after:`${gufBadge(g)} · ${T[t].n}: <span class="hl">${t==='imp'?ans+'!':PRON[g].p+' '+ans}</span>`}}});
 }
};
