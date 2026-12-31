import { useState } from "react";
import { Link } from "react-router";
import { Html } from "../../../components/ui";
import {
  BIRDS,
  EXTEND_A,
  EXTEND_C,
  FLOOR1_LESSON_HTML,
  KETA_TAHARLEV,
  MARKERS_HTML,
  MEDIA,
  PEER_FEEDBACK,
  PEER_RUBRIC,
  PERSONIFICATION_REVEAL,
  Q1_PARTS_HTML,
  Q1_REVEALS,
  Q2_PARTS_HTML,
  Q2_REVEALS,
  RESEARCH_ROLES,
  SONG_REVEALS,
  SONG_REVEALS_EASY,
  STORY_STRUCTURE,
  STRATEGY_HTML,
  WS_C,
  WS_C_PASSAGE,
  PERSONIFICATION_VIDEO,
  REFERENTS_VIDEO,
} from "../../../content/building4";
import { c, cList } from "../../../content/building4/strings";
import { FinishFloor } from "../../kit/building/FinishFloor";
import type { FloorProps } from "../../kit/building/types";
import {
  Checklist,
  Lyrics,
  Note,
  Panel,
  PrintLink,
  Reveal,
  StepLabel,
  Tabs,
  TaskCard,
  VideoCard,
} from "../../kit/building/widgets";
import { REFERENTS_GAME_PATH } from "../config";

const head = (n: number, name: string) =>
  c("steps.head", { n, name: c(`steps.${name}`) });

/** A sub-heading as on the author's site: a small line over the heading. */
function SubHead({ sub, title }: { sub: string; title: string }) {
  return (
    <>
      <p className="sub">{sub}</p>
      <h4>{title}</h4>
    </>
  );
}

/** Floor 1, language: referents. A video and the explanation sheet, practice in three parts and the game, then the pass quiz. */
export function Floor1({ session, base }: FloorProps) {
  return (
    <Tabs
      steps
      tabs={[
        {
          label: <StepLabel n={1} name={c("steps.learn")} />,
          content: (
            <Panel title={head(1, "learn")}>
              <Tabs
                tabs={[
                  {
                    label: c("f1.tabVideo"),
                    content: (
                      <Panel title={c("f1.videoTitle")}>
                        <VideoCard
                          title={c("f1.videoLabel")}
                          {...REFERENTS_VIDEO}
                          playLabel={c("video.play")}
                          credit={c("video.credit")}
                        />
                      </Panel>
                    ),
                  },
                  {
                    label: c("f1.tabLesson"),
                    content: (
                      <Html className="b5-lesson" html={FLOOR1_LESSON_HTML} />
                    ),
                  },
                ]}
              />
            </Panel>
          ),
        },
        {
          label: <StepLabel n={2} name={c("steps.practice")} />,
          content: (
            <Panel title={head(2, "practice")}>
              <Tabs
                tabs={[
                  {
                    label: c("f1.tabA"),
                    content: (
                      <Panel title={c("f1.aTitle")}>
                        <Html html={c("f1.aTask")} />
                        <div className="acts">
                          <TaskCard id="tapr" session={session} base={base} />
                        </div>
                        <Reveal item={EXTEND_A} />
                      </Panel>
                    ),
                  },
                  {
                    label: c("f1.tabB"),
                    content: (
                      <Panel title={c("f1.bTitle")}>
                        <Html html={c("f1.bTask")} />
                        <div className="acts">
                          <TaskCard id="split" session={session} base={base} />
                        </div>
                      </Panel>
                    ),
                  },
                  {
                    label: c("f1.tabC"),
                    content: (
                      <Panel title={c("f1.cTitle")}>
                        <blockquote className="b5-quote">
                          {WS_C_PASSAGE}
                        </blockquote>
                        <Html html={c("f1.cTask")} />
                        {WS_C.map((r, i) => (
                          <Reveal
                            key={r.q}
                            item={{ q: `${i + 1}. ${r.q}`, a: r.a }}
                          />
                        ))}
                        <Reveal item={EXTEND_C} />
                      </Panel>
                    ),
                  },
                  {
                    label: c("f1.tabGame"),
                    content: (
                      <Panel title={c("f1.gameTitle")}>
                        <Note title={c("f1.gameMustTitle")} tone="warning">
                          {c("f1.gameMust")}
                        </Note>
                        <p className="b5-big">
                          <Link
                            className="btn primary"
                            to={REFERENTS_GAME_PATH}
                          >
                            {c("f1.toGame")}
                          </Link>
                        </p>
                        <p className="sub">{c("f1.gameCredit")}</p>
                      </Panel>
                    ),
                  },
                ]}
              />
            </Panel>
          ),
        },
        {
          label: <StepLabel n={3} name={c("steps.pass")} />,
          content: (
            <Panel title={c("f1.passTitle")}>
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

/** Floor 2, strategies: the two markers and personification, taking questions apart, and "I finished". */
export function Floor2({ session, base, done }: FloorProps) {
  return (
    <>
      <Tabs
        steps
        tabs={[
          {
            label: <StepLabel n={1} name={c("steps.learn")} />,
            content: (
              <>
                <Panel title={c("f2.markersTitle")}>
                  <Html className="b5-lesson" html={MARKERS_HTML} />
                </Panel>
                <Panel title={c("f2.videoTitle")}>
                  <VideoCard
                    title={c("f2.videoLabel")}
                    {...PERSONIFICATION_VIDEO}
                    playLabel={c("video.play")}
                    credit={c("video.credit")}
                  />
                  <Reveal item={PERSONIFICATION_REVEAL} />
                </Panel>
              </>
            ),
          },
          {
            label: <StepLabel n={2} name={c("steps.practice")} />,
            content: (
              <Panel title={c("f2.practiceTitle")}>
                <SubHead
                  sub={c("f2.passageSub")}
                  title={c("f2.passageTitle")}
                />
                <blockquote className="b5-quote">{KETA_TAHARLEV}</blockquote>
                <Html className="b5-lesson" html={STRATEGY_HTML} />
                <SubHead sub={c("f2.q1Sub")} title={c("f2.q1Title")} />
                <p>{c("f2.q1")}</p>
                <Html className="tip" html={Q1_PARTS_HTML} />
                {Q1_REVEALS.map((r) => (
                  <Reveal key={r.q} item={r} />
                ))}
                <SubHead sub={c("f2.q2Sub")} title={c("f2.q2Title")} />
                <p>{c("f2.q2")}</p>
                <Html className="tip" html={Q2_PARTS_HTML} />
                {Q2_REVEALS.map((r) => (
                  <Reveal key={r.q} item={r} />
                ))}
              </Panel>
            ),
          },
        ]}
      />
      <FinishFloor
        id="floor2"
        strings="f2"
        session={session}
        base={base}
        done={done}
      />
    </>
  );
}

/** Floor 3, reading and research: Yoram Taharlev's "about me" card, the song, questions on it, then the pass quiz. */
export function Floor3({ session, base }: FloorProps) {
  return (
    <Tabs
      steps
      tabs={[
        {
          label: <StepLabel n={1} name={c("f3.tabMeet")} />,
          content: (
            <Panel title={c("f3.meetTitle")}>
              <small className="sub">{c("f3.meetLabel")}</small>
              <Note title={c("f3.noticeTitle")}>{c("f3.notice")}</Note>
              <Html html={c("f3.sheet")} />
              <div className="b5-project">
                <p className="b5-project-tag">{c("f3.projectTag")}</p>
                <figure className="b5-figure">
                  <img
                    src={MEDIA.aboutMe}
                    alt={c("f3.aboutMeAlt")}
                    loading="lazy"
                    width={632}
                    height={712}
                  />
                </figure>
                <PrintLink primary href={MEDIA.aboutMe}>
                  {c("f3.aboutMe")}
                </PrintLink>
                <p className="sub">{c("f3.liorCredit")}</p>
              </div>
              <SubHead sub={c("f3.howSub")} title={c("f3.howTitle")} />
              <ol>
                {cList("f3.how").map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </Panel>
          ),
        },
        {
          label: <StepLabel n={2} name={c("f3.tabRead")} />,
          content: (
            <Panel title={c("f3.readTitle")}>
              <small className="sub">{c("f3.readLabel")}</small>
              <p className="sub">{c("f3.songBy")}</p>
              <Lyrics />
              <p>
                <strong>{c("f3.cardsLead")}</strong>
              </p>
              <PrintLink href={MEDIA.songCards}>{c("f3.cardsOpen")}</PrintLink>
              <p className="sub">{c("f3.liorCredit")}</p>
            </Panel>
          ),
        },
        {
          label: <StepLabel n={3} name={c("f3.tabQuestions")} />,
          content: (
            <Tabs
              tabs={[
                {
                  label: c("f3.tabQ"),
                  content: (
                    <Panel title={c("f3.qTitle")}>
                      <small className="sub">{c("f3.qLabel")}</small>
                      {SONG_REVEALS.map((r) => (
                        <Reveal key={r.q} item={r} />
                      ))}
                    </Panel>
                  ),
                },
                {
                  label: c("f3.tabEasy"),
                  content: (
                    <Panel title={c("f3.easyTitle")}>
                      <small className="sub">{c("f3.easyLabel")}</small>
                      <Note title={c("f3.easyNoteTitle")}>
                        {c("f3.easyNote")}
                      </Note>
                      {SONG_REVEALS_EASY.map((r) => (
                        <Reveal key={r.q} item={r} />
                      ))}
                      <p>
                        <strong>{c("f3.easyCardsLead")}</strong>
                      </p>
                      <PrintLink href={MEDIA.songCards}>
                        {c("f3.cardsOpen")}
                      </PrintLink>
                      <p className="sub">{c("f3.liorCredit")}</p>
                    </Panel>
                  ),
                },
              ]}
            />
          ),
        },
        {
          label: <StepLabel n={4} name={c("f3.tabPass")} />,
          content: (
            <Panel title={c("f3.passTitle")}>
              <small className="sub">{c("f3.passLabel")}</small>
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

/** Positive feedback for a friend's story. What is typed stays on this screen only. */
function FeedbackFields() {
  const [vals, setVals] = useState<string[]>(() => PEER_FEEDBACK.map(() => ""));
  return (
    <>
      {PEER_FEEDBACK.map((f, i) => (
        <div key={f} className="field">
          <label htmlFor={`b4-fb-${i}`}>
            {c("f4.feedbackN", { n: i + 1, text: f })}
          </label>
          <textarea
            id={`b4-fb-${i}`}
            className="text"
            dir="auto"
            value={vals[i]}
            onChange={(e) =>
              setVals((old) =>
                old.map((v, k) => (k === i ? e.target.value : v)),
              )
            }
          />
        </div>
      ))}
    </>
  );
}

const TINTS = ["yellow", "pink", "teal"];

/** Floor 4, creative writing: goals and story structure, the bird research workshop, the child's story, and peer review. */
export function Floor4({ session, base }: FloorProps) {
  return (
    <>
      <Tabs
        steps
        tabs={[
          {
            label: <StepLabel n={1} name={c("f4.tabLearn")} />,
            content: (
              <Panel title={c("f4.learnTitle")}>
                <small className="sub">{c("f4.learnLabel")}</small>
                <ul>
                  {cList("f4.goals").map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
                <SubHead
                  sub={c("f4.structureSub")}
                  title={c("f4.structureTitle")}
                />
                {STORY_STRUCTURE.map((s, i) => (
                  <Panel
                    key={s.title}
                    tint={TINTS[i]}
                    title={c("f4.structurePart", { n: i + 1, title: s.title })}
                  >
                    <p>{s.body}</p>
                  </Panel>
                ))}
                <Note title={c("f4.tipTitle")}>{c("f4.tip")}</Note>
              </Panel>
            ),
          },
          {
            label: <StepLabel n={2} name={c("f4.tabResearch")} />,
            content: (
              <Panel title={c("f4.researchTitle")}>
                <small className="sub">{c("f4.researchLabel")}</small>
                <p className="b5-project-tag">{c("f4.researchTag")}</p>
                <Html html={c("f4.researchTask")} />
                <ul className="b5-starters">
                  {BIRDS.map((b) => (
                    <li key={b} className="b5-starter">
                      {b}
                    </li>
                  ))}
                </ul>
                <p className="b5-big">
                  <PrintLink primary href={MEDIA.research}>
                    {c("f4.researchOpen")}
                  </PrintLink>
                </p>
                <p className="sub">{c("f3.liorCredit")}</p>
                <SubHead sub={c("f4.rolesSub")} title={c("f4.rolesTitle")} />
                <ul className="b5-roles">
                  {RESEARCH_ROLES.map((r) => (
                    <li key={r.name}>
                      <b>
                        {r.emoji} {r.name}
                      </b>
                      <span>{r.desc}</span>
                    </li>
                  ))}
                </ul>
                <SubHead sub={c("f4.idSub")} title={c("f4.idTitle")} />
                <ul>
                  {cList("f4.id").map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p className="sub">{c("f4.idNote")}</p>
              </Panel>
            ),
          },
          {
            label: <StepLabel n={3} name={c("f4.tabStory")} />,
            content: (
              <Panel title={c("f4.storyTitle")}>
                <small className="sub">{c("f4.storyLabel")}</small>
                <Html html={c("f4.storyTask")} />
                <p className="sub">{c("f4.storyNotSaved")}</p>
                <div className="acts">
                  <TaskCard id="story" session={session} base={base} />
                </div>
              </Panel>
            ),
          },
          {
            label: <StepLabel n={4} name={c("f4.tabPeer")} />,
            content: (
              <Panel title={c("f4.peerTitle")}>
                <small className="sub">{c("f4.peerLabel")}</small>
                <p>{c("f4.peerTask")}</p>
                <SubHead sub={c("f4.rubricSub")} title={c("f4.rubricTitle")} />
                <Checklist items={PEER_RUBRIC} />
                <SubHead
                  sub={c("f4.feedbackSub")}
                  title={c("f4.feedbackTitle")}
                />
                <FeedbackFields />
                <p className="sub">{c("f4.notSaved")}</p>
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
