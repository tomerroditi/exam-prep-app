import { Html } from "../../../components/ui";
import {
  ARTICLE_TITLE,
  COMIC_TITLE,
  FLOOR1_LESSON_HTML,
  HAFNAYA_PASSAGE,
  HAFNAYA_QA,
  KTIVA_CHECKLIST,
  ORDER_FAIL,
  ORDER_STEPS,
  ORDER_STORY,
  ORDER_STORY_FAIL,
  ORDER_STORY_SUCCESS,
  ORDER_SUCCESS,
  Q_AD,
  Q_ART_4,
  Q_ART_7,
  Q_ART_8,
  Q_ARTICLE_AGREE,
  Q_ARTICLE_COMPLETE,
  Q_ARTICLE_CREATIVE,
  Q_ARTICLE_MULTI,
  Q_COMIC,
  Q_COMIC_OPEN,
  Q_STORY_11,
  Q_STORY_12,
  Q_STORY_13A,
  Q_STORY_13B,
  Q_STORY_14,
  Q_STORY_15,
  Q_STORY_16,
  Q_STORY_18,
  Q_STORY_19,
  STARTERS,
  STORY_TITLE,
  STRATEGIES_HTML,
  TABLE_Q,
  VERB_FIND,
  VERB_IMPERATIVE,
  VERB_PERSON,
  VERB_TENSE,
} from "../../../content/hanukkah";
import { c, cList } from "../../../content/hanukkah/strings";
import { FinishFloor } from "../../kit/building/FinishFloor";
import { ChoiceSheet, MultiSelect, OrderGame, PracticeMC } from "../../kit/building/Practice";
import type { FloorProps } from "../../kit/building/types";
import { Checklist, Panel, Reveal, StepLabel, Tabs, TaskCard } from "../../kit/building/widgets";
import { AdCard, ArticleBlock, ComicStrip, StoryBlock } from "./Texts";

const head = (n: number, name: string) => c("steps.head", { n, name: c(`steps.${name}`) });

/** Floor 1, language: verbs. The lessons, four practice sheets, then the pass quiz. */
export function Floor1({ session, base }: FloorProps) {
  return (
    <Tabs
      steps
      tabs={[
        {
          label: <StepLabel n={1} name={c("steps.learn")} />,
          content: (
            <Panel title={head(1, "learn")}>
              <Html className="b5-lesson" html={FLOOR1_LESSON_HTML} />
            </Panel>
          ),
        },
        {
          label: <StepLabel n={2} name={c("steps.practice")} />,
          content: (
            <Tabs
              tabs={[
                {
                  label: c("f1.aTab"),
                  content: (
                    <Panel title={c("f1.aTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <p>{c("f1.aTask")}</p>
                      <ChoiceSheet id="find" session={session} rows={VERB_FIND} options={cList("f1.aOptions")} topic="verb" />
                      <p className="sub">{c("f1.credit")}</p>
                    </Panel>
                  ),
                },
                {
                  label: c("f1.bTab"),
                  content: (
                    <Panel title={c("f1.bTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <p>{c("f1.bTask")}</p>
                      <ChoiceSheet id="tense" session={session} rows={VERB_TENSE} options={cList("f1.bOptions")} topic="tense" />
                      <p className="sub">{c("f1.credit")}</p>
                    </Panel>
                  ),
                },
                {
                  label: c("f1.cTab"),
                  content: (
                    <Panel title={c("f1.cTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <p>{c("f1.cTask")}</p>
                      <ChoiceSheet id="imperative" session={session} rows={VERB_IMPERATIVE} options={cList("f1.cOptions")} topic="imperative" />
                      <p className="sub">{c("f1.credit")}</p>
                    </Panel>
                  ),
                },
                {
                  label: c("f1.dTab"),
                  content: (
                    <Panel title={c("f1.dTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <p>{c("f1.dTask")}</p>
                      <PracticeMC id="person" session={session} questions={VERB_PERSON} labels={cList("f1.dLabels")} topic="person" />
                      <p className="sub">{c("f1.credit")}</p>
                    </Panel>
                  ),
                },
              ]}
            />
          ),
        },
        {
          label: <StepLabel n={3} name={c("steps.pass")} />,
          content: (
            <Panel title={c("f1.passTitle")}>
              <small className="sub">{head(3, "pass")}</small>
              <p>{c("f1.passIntro")}</p>
              <div className="acts">
                <TaskCard id="pass1" session={session} base={base} />
              </div>
            </Panel>
          ),
        },
      ]}
    />
  );
}

/** Floor 2, strategies: the six strategies and their markers, two practices, and "I finished". */
export function Floor2({ session, base, done }: FloorProps) {
  return (
    <>
      <Tabs
        steps
        tabs={[
          {
            label: <StepLabel n={1} name={c("steps.learn")} />,
            content: (
              <Panel title={c("f2.learnTitle")}>
                <small className="sub">{head(1, "learn")}</small>
                <p>{c("f2.learnIntro")}</p>
                <Html className="b5-lesson" html={STRATEGIES_HTML} />
              </Panel>
            ),
          },
          {
            label: <StepLabel n={2} name={c("steps.practice")} />,
            content: (
              <Tabs
                tabs={[
                  {
                    label: c("f2.tabHafnaya"),
                    content: (
                      <Panel title={c("f2.hafnayaTitle")}>
                        <small className="sub">{head(2, "practice")}</small>
                        <p>{HAFNAYA_PASSAGE}</p>
                        {HAFNAYA_QA.map((r) => (
                          <Reveal key={r.q} item={r} />
                        ))}
                      </Panel>
                    ),
                  },
                  {
                    label: c("f2.tabOrder"),
                    content: (
                      <Panel title={c("f2.orderTitle")}>
                        <small className="sub">{head(2, "practice")}</small>
                        <p>{c("f2.orderTask")}</p>
                        <OrderGame id="order" session={session} items={ORDER_STEPS} success={ORDER_SUCCESS} fail={ORDER_FAIL} topic="sequence" />
                      </Panel>
                    ),
                  },
                ]}
              />
            ),
          },
        ]}
      />
      <FinishFloor id="floor2" strings="f2" session={session} base={base} done={done} />
    </>
  );
}

/** Question 14: the table of customs to fill in from the list, then compare. Nothing typed is saved. */
function TableQuestion() {
  return (
    <div className="b5-reveal">
      <p>
        <b>{c("f3.q14", { q: TABLE_Q.q })}</b>
      </p>
      <div className="table-wrap">
        <table className="b5-table">
          <thead>
            <tr>
              <th>{c("f3.q14Custom")}</th>
              <th>{TABLE_Q.column}</th>
            </tr>
          </thead>
          <tbody>
            {TABLE_Q.rows.map((r) => (
              <tr key={r}>
                <td>{r}</td>
                <td className="b5-qtable-blank">___</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Panel tint="yellow" title={c("f3.q14List")}>
        <ul>
          {TABLE_Q.list.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </Panel>
      <Reveal item={{ q: c("f3.q14Reveal"), a: TABLE_Q.a }} />
    </div>
  );
}

/** Floor 3, reading: four texts (a comic, a notice, an article and a story), 24 questions on them, then the pass quiz. */
export function Floor3({ session, base }: FloorProps) {
  return (
    <Tabs
      steps
      tabs={[
        {
          label: <StepLabel n={1} name={c("f3.tabRead")} />,
          content: (
            <Tabs
              tabs={[
                {
                  label: c("f3.tabComic"),
                  content: (
                    <Panel title={c("f3.comicTitle", { title: COMIC_TITLE })}>
                      <small className="sub">{c("steps.head", { n: 1, name: c("f3.tabRead") })}</small>
                      <p>{c("f3.comicTask")}</p>
                      <ComicStrip />
                      <p className="sub">{c("f3.comicCredit")}</p>
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabAd"),
                  content: (
                    <Panel title={c("f3.adTitle")}>
                      <small className="sub">{c("steps.head", { n: 1, name: c("f3.tabRead") })}</small>
                      <p>{c("f3.adTask")}</p>
                      <AdCard />
                      <p className="sub">{c("f3.adCredit")}</p>
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabArticle"),
                  content: (
                    <Panel title={c("f3.articleTitle", { title: ARTICLE_TITLE })}>
                      <small className="sub">{c("steps.head", { n: 1, name: c("f3.tabRead") })}</small>
                      <p>{c("f3.articleTask")}</p>
                      <ArticleBlock />
                      <p className="sub">{c("f3.articleCredit")}</p>
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabStory"),
                  content: (
                    <Panel title={c("f3.storyTitle", { title: STORY_TITLE })}>
                      <small className="sub">{c("steps.head", { n: 1, name: c("f3.tabRead") })}</small>
                      <p>{c("f3.storyTask")}</p>
                      <StoryBlock />
                      <p className="sub">{c("f3.storyCredit")}</p>
                    </Panel>
                  ),
                },
              ]}
            />
          ),
        },
        {
          label: <StepLabel n={2} name={c("f3.tabPractice")} />,
          content: (
            <Tabs
              tabs={[
                {
                  label: c("f3.tabQComic"),
                  content: (
                    <Panel title={c("f3.qComicTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <PracticeMC id="comic" session={session} questions={Q_COMIC} labels={cList("f3.qComicLabels")} topic="comic" />
                      <Reveal item={{ q: c("f3.q5", { q: Q_COMIC_OPEN.q }), a: Q_COMIC_OPEN.a }} />
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabQAd"),
                  content: (
                    <Panel title={c("f3.qAdTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <p>{c("f3.qAdTask")}</p>
                      <PracticeMC id="ad" session={session} questions={Q_AD} labels={cList("f3.qAdLabels")} topic="ad" />
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabQArticle"),
                  content: (
                    <Panel title={c("f3.qArticleTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <PracticeMC id="art9" session={session} questions={Q_ART_4} labels={cList("f3.q9Labels")} topic="article" />
                      <MultiSelect id="art10" session={session} item={{ ...Q_ARTICLE_MULTI, q: c("f3.q10a", { q: Q_ARTICLE_MULTI.q }) }} topic="article" />
                      <Reveal item={{ q: c("f3.q10b", { q: Q_ARTICLE_AGREE.q }), a: Q_ARTICLE_AGREE.a }} />
                      <Panel tint="blue" title={c("f3.q11Title")}>
                        {Q_ARTICLE_COMPLETE.parts.map((t) => (
                          <p key={t}>{t}</p>
                        ))}
                      </Panel>
                      <Reveal item={{ q: c("f3.q11Reveal"), a: Q_ARTICLE_COMPLETE.a }} />
                      <PracticeMC id="art12" session={session} questions={Q_ART_7} labels={cList("f3.q12Labels")} topic="article" />
                      <PracticeMC id="art13" session={session} questions={Q_ART_8} labels={cList("f3.q13Labels")} topic="article" />
                      <TableQuestion />
                      <Reveal item={{ q: c("f3.q15", { q: Q_ARTICLE_CREATIVE.q }), a: Q_ARTICLE_CREATIVE.a }} />
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabQStory"),
                  content: (
                    <Panel title={c("f3.qStoryTitle")}>
                      <small className="sub">{head(2, "practice")}</small>
                      <Reveal item={{ q: c("f3.q16", { q: Q_STORY_11.q }), a: Q_STORY_11.a }} />
                      <PracticeMC id="st17" session={session} questions={Q_STORY_12} labels={cList("f3.q17Labels")} topic="story" />
                      <Reveal item={{ q: c("f3.q18a", { q: Q_STORY_13A.q }), a: Q_STORY_13A.a }} />
                      <Reveal item={{ q: c("f3.q18b", { q: Q_STORY_13B.q }), a: Q_STORY_13B.a }} />
                      <PracticeMC id="st19" session={session} questions={Q_STORY_14} labels={cList("f3.q19Labels")} topic="story" />
                      <PracticeMC id="st20" session={session} questions={Q_STORY_15} labels={cList("f3.q20Labels")} topic="story" />
                      <Reveal item={{ q: c("f3.q21", { q: Q_STORY_16.q }), a: Q_STORY_16.a }} />
                      <h4>{c("f3.q22Title")}</h4>
                      <OrderGame id="st22" session={session} items={ORDER_STORY} success={ORDER_STORY_SUCCESS} fail={ORDER_STORY_FAIL} topic="sequence" />
                      <Reveal item={{ q: c("f3.q23", { q: Q_STORY_18.q }), a: Q_STORY_18.a }} />
                      <Reveal item={{ q: c("f3.q24", { q: Q_STORY_19.q }), a: Q_STORY_19.a }} />
                    </Panel>
                  ),
                },
              ]}
            />
          ),
        },
        {
          label: <StepLabel n={3} name={c("steps.pass")} />,
          content: (
            <Panel title={c("f3.passTitle")}>
              <small className="sub">{head(3, "pass")}</small>
              <p>{c("f3.passIntro")}</p>
              <div className="acts">
                <TaskCard id="pass3" session={session} base={base} />
              </div>
            </Panel>
          ),
        },
      ]}
    />
  );
}

/** Floor 4, writing: what to write and the rules, then the paragraph in four parts and the checklist. */
export function Floor4({ session, base }: FloorProps) {
  return (
    <>
      <Tabs
        steps
        tabs={[
          {
            label: <StepLabel n={1} name={c("f4.tabPrep")} />,
            content: (
              <Panel title={c("f4.prepTitle")}>
                <small className="sub">{c("steps.head", { n: 1, name: c("f4.tabPrep") })}</small>
                <Html html={`<p>${c("f4.prepTask")}</p>`} />
                <Panel tint="yellow" title={c("f4.rulesTitle")}>
                  {cList("f4.rules").map((r) => (
                    <p key={r}>{r}</p>
                  ))}
                </Panel>
                <Panel tint="blue" title={c("f4.startersTitle")}>
                  <ul className="b5-starters">
                    {STARTERS.map((s) => (
                      <li key={s} className="b5-starter">
                        {s}
                      </li>
                    ))}
                  </ul>
                </Panel>
              </Panel>
            ),
          },
          {
            label: <StepLabel n={2} name={c("f4.tabWrite")} />,
            content: (
              <Panel title={c("f4.writeTitle")}>
                <small className="sub">{c("steps.head", { n: 2, name: c("f4.tabWrite") })}</small>
                <p>{c("f4.writeTask")}</p>
                <p className="sub">{c("f4.notSaved")}</p>
                <div className="acts">
                  <TaskCard id="ktiva" session={session} base={base} />
                </div>
                <Panel tint="green" title={c("f4.checklistTitle")}>
                  <Checklist items={KTIVA_CHECKLIST} />
                </Panel>
              </Panel>
            ),
          },
        ]}
      />
      <p className="sub" style={{ textAlign: "center" }}>
        {c("f4.theEnd")}
      </p>
    </>
  );
}
