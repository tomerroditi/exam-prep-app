import { Html } from "../../components/ui";
import { ALL_IDX, GCOL, GTERM, GUF, NAMES, NUM, PRES_IDX, PRON, T, VERBS, type Tense, type Topic, type Verb } from "../../content/persons";
import { c } from "../../content/persons/strings";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound, pick, shuffle } from "../kit/util";
import { ROUND, type QuizId } from "./config";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

type AnyTense = Tense | "imp";
const TENSES: Tense[] = ["past", "pres", "fut"];

/** "גוף ראשון (מדבר) יחיד": the full name of a pronoun's person and number. */
const gufName = (i: number) => c("guf.name", { guf: GUF[PRON[i].g], term: GTERM[PRON[i].g], num: NUM[PRON[i].n] });
/** The pronoun in its person's colour, with the full name. Explanation HTML. */
const gufBadge = (i: number) => `<b style="color:${GCOL[PRON[i].g]}">${PRON[i].p}</b> – ${gufName(i)}`;
const hl = (word: string) => `<span class="hl">${word}</span>`;
const smallSentence = (html: string) => `<div class="sentence" style="font-size:19px;margin:6px 0">${html}</div>`;
const tenseIdx = (t: Tense) => (t === "pres" ? PRES_IDX : ALL_IDX);

/** The answer with up to `n` different wrong options, shuffled. */
function uniqOpts(ans: string, candidates: string[], n = 3): string[] {
  const out: string[] = [];
  for (const cand of shuffle(candidates)) if (cand !== ans && !out.includes(cand) && out.length < n) out.push(cand);
  return shuffle([ans, ...out]);
}

/** A sentence around a verb form, as HTML: "[time] pronoun verb rest." or, in the imperative, "name, verb rest!". */
function sent(t: AnyTense, i: number, v: Verb, form: string, time: string): string {
  if (t === "imp") return `${pick(NAMES[i])}, ${hl(form)} ${v.o}!`;
  return `${time ? time + " " : ""}${PRON[i].p} ${hl(form)} ${v.o}.`;
}
const Sentence = ({ html }: { html: string }) => <Html className="sentence" html={html} />;

/** A tense's name with its colour dot, as an answer option. */
function tenseLabel(name: string) {
  const key = (Object.keys(T) as AnyTense[]).find((k) => T[k].n === name);
  return (
    <>
      {key && <span className="dot" style={{ background: T[key].c }} />}
      {name}
    </>
  );
}

// The verb forms that give the person away, at the hard level: tense, pronoun index.
const WHO_CLUES: [Tense, number][] = [["past", 0], ["past", 3], ["past", 4], ["past", 5], ["past", 6], ["past", 7], ["fut", 0], ["fut", 2], ["fut", 3], ["fut", 5]];

/** Which of the letters א, י, ת, נ starts the future form? Mixed into "who is the person?". */
function eitan(count: number): Question[] {
  return shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].concat([0, 3, 5]))
    .slice(0, count)
    .map((i) => {
      const v = pick(VERBS);
      const form = v.f.fut[i];
      return {
        topic: "eitan",
        key: `eitan:${i}:${v.r}`,
        head: c("q.eitanHead"),
        body: (
          <div className="sentence">
            {c("q.tomorrow")} {PRON[i].p}{" "}
            <span style={{ whiteSpace: "nowrap" }}>
              <span className="blank" style={{ minWidth: 34 }}>
                ?
              </span>
              {form.slice(1)}
            </span>{" "}
            {v.o}.
          </div>
        ),
        opts: ["א", "י", "ת", "נ"],
        ans: form[0],
        optsClass: "letters",
        after: smallSentence(`${c("q.tomorrow")} ${PRON[i].p} ${hl(form)} ${v.o}.`) + `${c(`q.eitanEx.${i}`)}.`,
      };
    });
}

function whoBase(L: number): Question[] {
  if (L < 2)
    return shuffle(ALL_IDX.concat(shuffle(ALL_IDX)))
      .slice(0, ROUND)
      .map((i) => {
        const { g, n } = PRON[i];
        return {
          topic: "pron",
          key: `who:${i}`,
          head: c(L === 0 ? "q.whoHead0" : "q.whoHead1"),
          body: <div className="bigword">{PRON[i].p}</div>,
          opts: L === 0 ? [1, 2, 3].map((x) => c("q.whoOpt0", { guf: GUF[x], term: GTERM[x] })) : [1, 2, 3].flatMap((x) => [0, 1].map((y) => c("q.whoOpt1", { term: GTERM[x], num: NUM[y] }))),
          ans: L === 0 ? c("q.whoOpt0", { guf: GUF[g], term: GTERM[g] }) : c("q.whoOpt1", { term: GTERM[g], num: NUM[n] }),
          optsClass: L === 0 ? "lines" : undefined,
          after: c("q.whoAfter", { badge: gufBadge(i), note: c(`q.whoNote.${g}`) }),
        };
      });
  return shuffle(WHO_CLUES)
    .slice(0, ROUND)
    .map(([t, i]) => {
      const v = pick(VERBS);
      const form = v.f[t][i];
      const others = ALL_IDX.filter((j) => v.f[t][j] !== form).map((j) => PRON[j].p);
      return {
        topic: "pron",
        key: `who:${t}:${i}`,
        head: c("q.whoFormHead"),
        body: (
          <>
            <div className="bigword">{form}</div>
            <div className="sub" style={{ textAlign: "center", marginBlockStart: -8 }}>
              ({T[t].n})
            </div>
          </>
        ),
        opts: uniqOpts(PRON[i].p, others),
        ans: PRON[i].p,
        after: c("q.whoFormAfter", { p: PRON[i].p, form, clue: c(`q.whoClue.${t}${i}`), guf: gufName(i) }),
      };
    });
}

export const GENERATORS: Record<QuizId, (L: number) => Question[]> = {
  who(L) {
    const letters = L === 0 ? 2 : L === 1 ? 4 : 3;
    return shuffle(
      whoBase(L)
        .slice(0, ROUND - letters)
        .concat(eitan(letters)),
    );
  },

  tense(L) {
    const tenses: AnyTense[] = L === 2 ? ["past", "pres", "fut", "imp", "past", "pres", "fut", "imp"] : ["past", "pres", "fut", "past", "pres", "fut", "past", "fut"];
    return shuffle(tenses).map((t) => {
      const v = pick(VERBS);
      const i = t === "imp" ? pick([1, 2]) : pick(tenseIdx(t));
      const form = t === "imp" ? v.f.imp[i] : v.f[t][i];
      const timeWord = L === 0 && t !== "imp" ? pick(T[t].w) : "";
      const why = timeWord
        ? c("q.tenseWhyWord", { tw: timeWord, tense: T[t].n })
        : t === "past"
          ? c("q.tenseWhyPast", { form })
          : t === "pres"
            ? c("q.tenseWhyPres", { form })
            : t === "fut"
              ? c("q.tenseWhyFut", { form, letter: form[0] })
              : c("q.tenseWhyImp", { form });
      return {
        topic: "tense",
        key: `tense:${t}:${i}:${v.r}`,
        head: c("q.tenseHead"),
        body: <Sentence html={sent(t, i, v, form, timeWord)} />,
        opts: (L === 2 ? ["past", "pres", "fut", "imp"] : TENSES).map((k) => T[k as AnyTense].n),
        ans: T[t].n,
        optLabel: tenseLabel,
        after: why,
      };
    });
  },

  fill(L) {
    const tenses: Tense[] = L === 0 ? ["past", "pres"] : TENSES;
    return Array.from({ length: ROUND }, () => {
      const t = pick(tenses);
      const v = pick(VERBS);
      const pool = L === 2 ? tenseIdx(t) : tenseIdx(t).filter((i) => (L === 0 ? i < 5 || i === 8 : true));
      const i = pick(pool);
      const ans = v.f[t][i];
      const timeWord = pick(T[t].w);
      const otherTenses = TENSES.filter((x) => x !== t).map((x) => v.f[x][i]);
      let candidates: string[];
      if (L === 0) candidates = tenseIdx(t).map((j) => v.f[t][j]);
      else if (L === 1) candidates = [...otherTenses, pick(tenseIdx(t).filter((j) => v.f[t][j] !== ans).map((j) => v.f[t][j]))];
      else candidates = [pick(otherTenses), ...tenseIdx(t).filter((j) => PRON[j].g === PRON[i].g || PRON[j].n === PRON[i].n).map((j) => v.f[t][j])];
      const before = `${timeWord} ${PRON[i].p} `;
      const rest = ` ${v.o}.`;
      return {
        topic: "conj",
        key: `fill:${t}:${i}:${v.r}`,
        head: c("q.fillHead"),
        body: (
          <div className="sentence">
            {before}
            <span className="blank">?</span>
            {rest} <span className="hint">({v.inf})</span>
          </div>
        ),
        opts: uniqOpts(ans, candidates),
        ans,
        after: smallSentence(before + hl(ans) + rest) + c("q.fillAfter", { badge: gufBadge(i), tw: timeWord, tense: T[t].n }),
      };
    });
  },

  command(L) {
    // A: complete the imperative. B: the negative imperative. C: turn a future sentence into an
    // imperative. D: which sentence is an imperative?
    const kinds = L === 0 ? ["A"] : L === 1 ? ["A", "A", "B", "B"] : ["B", "C", "D", "C", "D", "A"];
    return Array.from({ length: ROUND }, (_, k): Question => {
      const kind = kinds[k % kinds.length];
      const v = pick(VERBS);
      const f = v.f;
      if (kind === "A") {
        const i = pick([1, 2, 6, 7]);
        const name = pick(NAMES[i]);
        const ans = f.imp[i];
        return {
          topic: "imp",
          key: `commandA:${i}:${v.r}`,
          head: c("q.commandAHead"),
          body: (
            <div className="sentence">
              {name}, <span className="blank">?</span> {v.o}! <span className="hint">({v.inf})</span>
            </div>
          ),
          opts: uniqOpts(ans, [f.imp[1], f.imp[2], f.imp[6], f.past[4], f.past[3]]),
          ans,
          after: c("q.commandAAfter", { nm: name, badge: gufBadge(i), ans, fut: f.fut[i] }) + (i === 7 ? c("q.commandAGirls", { ans }) : ""),
        };
      }
      if (kind === "B") {
        const i = pick([1, 2, 6]);
        const name = pick(NAMES[i]);
        const ans = `${c("q.al")} ${f.fut[i]}`;
        const otherFuture = f.fut[[1, 2, 6].find((j) => j !== i && f.fut[j] !== f.fut[i]) ?? 6];
        return {
          topic: "imp",
          key: `commandB:${i}:${v.r}`,
          head: c("q.commandBHead", { nm: name, inf: v.inf }),
          body: (
            <div className="sentence">
              {name}, <span className="blank">?</span> {v.o}!
            </div>
          ),
          opts: uniqOpts(ans, [`${c("q.al")} ${f.imp[i]}`, `${c("q.al")} ${otherFuture}`, `${c("q.lo")} ${f.past[i]}`]),
          ans,
          after: c("q.commandBAfter", { badge: gufBadge(i), ans, imp: f.imp[i] }),
        };
      }
      if (kind === "C") {
        const i = pick([1, 2, 6]);
        const ans = `${f.imp[i]} ${v.o}!`;
        const otherImperative = f.imp[[1, 2, 6].find((j) => j !== i) ?? 1];
        return {
          topic: "imp",
          key: `commandC:${i}:${v.r}`,
          head: c("q.commandCHead"),
          body: <Sentence html={`${PRON[i].p} ${hl(f.fut[i])} ${v.o}.`} />,
          opts: uniqOpts(ans, [`${f.past[i]} ${v.o}!`, `${otherImperative} ${v.o}!`, `${f.pres[i]} ${v.o}!`]),
          ans,
          optsClass: "lines",
          after: c("q.commandCAfter", { fut: f.fut[i], imp: f.imp[i], guf: gufName(i) }),
        };
      }
      const i = pick([1, 2]);
      const name = pick(NAMES[i]);
      const third = i === 1 ? 3 : 4;
      const ans = `${name}, ${f.imp[i]} ${v.o}!`;
      const wrong = [`${c("q.yesterday")} ${PRON[i].p} ${f.past[i]} ${v.o}.`, `${PRON[third].p} ${f.pres[third]} ${v.o}.`, `${c("q.tomorrow")} ${PRON[third].p} ${f.fut[third]} ${v.o}.`];
      return {
        topic: "imp",
        key: `commandD:${i}:${v.r}`,
        head: c("q.commandDHead"),
        body: <div style={{ blockSize: 12 }} />,
        opts: shuffle([ans, ...wrong]),
        ans,
        optsClass: "lines",
        after: c("q.commandDAfter", { ans, nm: name }),
      };
    });
  },

  tf(L) {
    const yes = c("q.tfYes");
    const no = c("q.tfNo");
    return Array.from({ length: ROUND }, (): Question => {
      const good = Math.random() < 0.5;
      const v = pick(VERBS);
      const f = v.f;
      if (L === 2 && Math.random() < 0.3) {
        // An imperative said to the wrong person.
        const i = pick([1, 2, 6]);
        const name = pick(NAMES[i]);
        const ok = f.imp[i];
        const shownForm = good ? ok : f.imp[[1, 2, 6].filter((j) => j !== i && f.imp[j] !== ok)[0]];
        return {
          topic: "agree",
          key: `tfImp:${i}:${v.r}:${shownForm}`,
          head: c("q.tfHead"),
          body: <Sentence html={`${name}, ${hl(shownForm)} ${v.o}!`} />,
          opts: [yes, no],
          ans: good ? yes : no,
          after: good ? c("q.tfImpGood", { badge: gufBadge(i), ok }) : c("q.tfImpBad", { nm: name, badge: gufBadge(i), ok, o: v.o }),
        };
      }
      const t = pick<Tense>(L === 0 ? ["past", "pres"] : TENSES);
      const i = pick(tenseIdx(t));
      const timeWord = pick(T[t].w);
      const ok = f[t][i];
      let shownForm = ok;
      let why = "";
      if (!good) {
        if (L > 0 && Math.random() < 0.5) {
          // The right person in the wrong tense.
          const other = pick(TENSES.filter((x) => x !== t));
          shownForm = f[other][i];
          why = c("q.tfWhyTense", { tw: timeWord, tense: T[t].n, w: shownForm, tense2: T[other].n });
        } else {
          // The right tense for the wrong person.
          shownForm = pick(
            tenseIdx(t)
              .filter((j) => f[t][j] !== ok)
              .map((j) => f[t][j]),
          );
          why = c("q.tfWhyGuf", { w: shownForm, p: PRON[i].p });
        }
      }
      return {
        topic: "agree",
        key: `tf:${t}:${i}:${v.r}:${shownForm}`,
        head: c("q.tfHead"),
        body: <Sentence html={sent(t, i, v, shownForm, timeWord)} />,
        opts: [yes, no],
        ans: good ? yes : no,
        after: good ? c("q.tfGood", { p: PRON[i].p, ok, guf: gufName(i), tense: T[t].n }) : c("q.tfBad", { why, sentence: smallSentence(sent(t, i, v, ok, timeWord)) }),
      };
    });
  },
};

export const isQuizId = (id: string): id is QuizId => id in GENERATORS;

/** A round that mixes the five question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound([GENERATORS.who(level), GENERATORS.tense(level), GENERATORS.fill(level), GENERATORS.command(level), GENERATORS.tf(level)], count);
}
