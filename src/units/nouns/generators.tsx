import { CTX, FILL, GEN_L, ISN, KIND, KIND_HEAD, KIND_OPTS, PL, PL_NOTE, WHY, type Gender } from "../../content/nouns";
import { c } from "../../content/nouns/strings";
import { ROUND } from "./config";
import type { Question } from "./types";
import { shuffle } from "./util";

const genderName = (g: Gender) => c(g === "ז" ? "q.male" : "q.female");
const demonstrative = (g: Gender) => c(g === "ז" ? "q.ze" : "q.zot");
const BigWord = ({ w }: { w: string }) => <div className="bigword">{w}</div>;

/** Sentence with one [bracketed] word highlighted. */
function Marked({ sentence }: { sentence: string }) {
  const m = sentence.match(/^(.*)\[(.+?)\](.*)$/);
  if (!m) return <div className="sentence">{sentence}</div>;
  return (
    <div className="sentence">
      {m[1]}
      <span className="hl">{m[2]}</span>
      {m[3]}
    </div>
  );
}

const EXTRA_GENDER: Record<string, Gender> = { כדור: "ז", תפוח: "ז", עכבר: "ז", בית: "ז", איש: "ז", יום: "ז", מזלג: "ז", זיכרון: "ז", דבורה: "נ", יונה: "נ", נמלה: "נ", פיל: "ז", בת: "נ", אחות: "נ" };
function genderOf(singular: string): Gender {
  for (const level of GEN_L) for (const [w, g, x] of level) if (w === singular || x === singular) return g;
  return EXTRA_GENDER[singular] ?? "ז";
}

export const GENERATORS = {
  isnoun(L: number): Question[] {
    const yes = c("q.yes");
    const no = c("q.no");
    if (L === 2)
      return shuffle(CTX)
        .slice(0, ROUND)
        .map(([s, y, why]) => ({ topic: "noun", key: s, head: c("q.isnounHeadCtx"), body: <Marked sentence={s} />, opts: [yes, no], ans: y ? yes : no, after: why }));
    const nonNouns = L === 0 ? ISN[0].x : shuffle(ISN[1].x).slice(0, 6).concat(shuffle(ISN[0].x).slice(0, 2));
    const items = shuffle([
      ...shuffle(ISN[L].n).slice(0, 4).map((w) => ({ w, t: null })),
      ...shuffle(nonNouns).slice(0, 4).map(([w, t]) => ({ w, t })),
    ]);
    return items.map(({ w, t }) => ({
      topic: "noun",
      key: w,
      head: c("q.isnounHead"),
      body: <BigWord w={w} />,
      opts: [yes, no],
      ans: t ? no : yes,
      after: t ? c("q.isnounNo", { w, why: WHY[t] }) : c("q.isnounYes", { w }),
    }));
  },

  kind(L: number): Question[] {
    return shuffle(KIND[L])
      .slice(0, ROUND)
      .map(([w, k, d]) => {
        let after: string;
        if (L === 0) after = k === "רגש או רעיון" ? c("q.kind0Idea", { w }) : c("q.kind0", { w, k });
        else if (L === 1) after = c(k === "מוחשי" ? "q.kind1Concrete" : "q.kind1Abstract", { w });
        else after = k === "פרטי" ? c("q.kind2Proper", { w, d }) : c("q.kind2Common", { w });
        return { topic: "kind", key: w, head: KIND_HEAD[L], body: <BigWord w={w} />, opts: KIND_OPTS[L], ans: L === 2 ? c("q.kind2Prefix") + k : k, optsClass: L === 0 ? "one" : undefined, after };
      });
  },

  gender(L: number): Question[] {
    const opts = [c("q.male"), c("q.female")];
    return shuffle(GEN_L[L])
      .slice(0, ROUND)
      .map(([w, g, x]) => {
        if (L === 2) {
          const misleading = (g === "ז") === w.endsWith("ות") || (g === "נ") === w.endsWith("ים");
          return {
            topic: "gender",
            key: w,
            head: c("q.genderHeadPlural"),
            body: <BigWord w={w} />,
            opts,
            ans: genderName(g),
            after: c("q.genderAfterPlural", { ze: demonstrative(g), x, g: genderName(g), trap: misleading ? c("q.genderTrap", { suffix: w.slice(-2) }) : "" }),
          };
        }
        return {
          topic: "gender",
          key: w,
          head: c("q.genderHead"),
          body: <BigWord w={w} />,
          opts,
          ans: genderName(g),
          after: c("q.genderAfter", { ze: demonstrative(g), w, g: genderName(g), extra: x ? c("q.genderNoSuffix") : "" }),
        };
      });
  },

  plural(L: number): Question[] {
    return shuffle(PL[L])
      .slice(0, ROUND)
      .map(([s, p, d1, d2, note]) => ({
        topic: "number",
        key: s,
        head: c("q.pluralHead"),
        body: (
          <>
            <BigWord w={s} />
            <div className="sub" style={{ textAlign: "center", marginBlockStart: -8 }}>
              {c("q.pluralSingular", { ze: demonstrative(genderOf(s)), s })}
            </div>
          </>
        ),
        opts: shuffle([p, d1, d2]),
        ans: p,
        optsClass: "three",
        after: c("q.pluralAfter", { s, p, note: note || PL_NOTE[L] }),
      }));
  },

  fill(L: number): Question[] {
    return shuffle(FILL[L])
      .slice(0, ROUND)
      .map(([s, a, distractors]) => {
        const [before, after] = s.split("___");
        return {
          topic: "agree",
          key: s,
          head: c(L === 2 ? "q.fillHeadAgree" : "q.fillHead"),
          body: (
            <div className="sentence">
              {before}
              <span className="blank">?</span>
              {after}
            </div>
          ),
          opts: shuffle([a, ...distractors]),
          ans: a,
          after: `<div class="sentence" style="font-size:19px;margin:6px 0">${before}<span class="hl">${a}</span>${after}</div>` + c(`q.fillAfter${L}`, { a }),
        };
      });
  },
} satisfies Record<string, (L: number) => Question[]>;

export type QuizId = keyof typeof GENERATORS;

/** A round that mixes the multiple-choice topics, without asking about the same word twice. */
export function mixedQuestions(level: number, perTopic: number): Question[] {
  const seen = new Set<string>();
  const take = (list: Question[]) => list.filter((q) => !seen.has(q.key) && seen.add(q.key)).slice(0, perTopic);
  return shuffle([...take(GENERATORS.isnoun(level)), ...take(GENERATORS.gender(level)), ...take(GENERATORS.plural(level)), ...take(GENERATORS.kind(level))]);
}
export const isQuizId = (id: string): id is QuizId => id in GENERATORS;
