import { useState } from "react";
import { Link } from "react-router";
import { Html } from "../../../components/ui";
import {
  FLOOR1_LESSON_HTML,
  FLOOR3_LESSON_HTML,
  GROUP_ROLES,
  GROUP_RUBRIC,
  MEDIA,
  REFERENT_REVEALS,
  REFERENT_TEXT,
  RHYME_LESSON_HTML,
  RHYME_REVEAL,
  RHYME_VIDEO,
  SLIDES,
  SONG_REVEALS,
  SONG_VIDEO,
  STRATEGIES,
  NOUNS_VIDEO,
} from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import { TRAIL_SHEETS } from "../../../content/building5/trail";
import { usePreview } from "../../../app/session";
import { TrailText } from "../activities/Trail";
import { NOUNS_GAME_UNIT, WORKSHEET } from "../config";
import { emptyWork } from "../groupWork";
import { GroupTask } from "./GroupTask";
import { FinishFloor } from "../../kit/building/FinishFloor";
import type { FloorProps } from "../../kit/building/types";
import {
  AskedPassage,
  Lyrics,
  siblingUnit,
  Panel,
  PrintLink,
  Reveal,
  SideTexts,
  Slideshow,
  StepLabel,
  Tabs,
  TaskCard,
  VideoButton,
  VideoCard,
} from "../../kit/building/widgets";

const head = (n: number, name: string) =>
  c("steps.head", { n, name: c(`steps.${name}`) });

/** Floor 1, language: nouns. A lesson, practice on screen and on the worksheet, then the pass quiz. */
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
                        <p>{c("f1.videoIntro")}</p>
                        <VideoCard
                          title={c("f1.videoLabel")}
                          {...NOUNS_VIDEO}
                          playLabel={c("video.play")}
                          credit={c("video.credit")}
                        />
                      </Panel>
                    ),
                  },
                  {
                    label: c("f1.tabSlides"),
                    content: (
                      <Panel title={c("f1.slidesTitle")}>
                        <p>{c("f1.slidesIntro")}</p>
                        <Slideshow
                          slides={SLIDES}
                          after={
                            <div className="footer">
                              <Link
                                className="btn primary"
                                to={siblingUnit(base, NOUNS_GAME_UNIT)}
                              >
                                {c("f1.toGame")}
                              </Link>
                            </div>
                          }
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
                    label: c("f1.tabTap"),
                    content: (
                      <div className="acts">
                        <TaskCard id="tap" session={session} base={base} />
                      </div>
                    ),
                  },
                  {
                    label: c("f1.tabSheet"),
                    content: (
                      <>
                        <Panel title={c("f1.sheetChoose")}>
                          <small className="sub">
                            {c("f1.sheetChooseLabel")}
                          </small>
                          <p>{c("f1.sheetChooseBody")}</p>
                          <PrintLink href={MEDIA.worksheet}>
                            {c("f1.sheetPrint")}
                          </PrintLink>
                        </Panel>
                        <div className="acts">
                          {WORKSHEET.map((id) => (
                            <TaskCard
                              key={id}
                              id={id}
                              session={session}
                              base={base}
                            />
                          ))}
                        </div>
                        <p className="sub">{c("ws.end")}</p>
                      </>
                    ),
                  },
                  {
                    label: c("f1.tabGame"),
                    to: siblingUnit(base, NOUNS_GAME_UNIT),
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

/** Floor 2, strategies: the six reading markers, practice on referents, and "I finished". */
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
                <p>{c("f2.learnIntro")}</p>
                {STRATEGIES.map((s, i) => (
                  <Panel key={i} tint={s.tint} title={s.title}>
                    <small className="sub">
                      {c("f2.strategy", { n: i + 1 })}
                    </small>
                    <p>{s.body}</p>
                    {s.example && (
                      <Html className="b5-example" html={s.example} />
                    )}
                  </Panel>
                ))}
              </Panel>
            ),
          },
          {
            label: <StepLabel n={2} name={c("steps.practice")} />,
            content: (
              <Tabs
                tabs={[
                  {
                    label: c("f2.tabReferent"),
                    content: (
                      <Panel title={c("f2.practiceTitle")}>
                        <AskedPassage text={REFERENT_TEXT} questions={REFERENT_REVEALS} />
                        {REFERENT_REVEALS.map((r) => (
                          <Reveal key={r.q} item={r} />
                        ))}
                      </Panel>
                    ),
                  },
                  {
                    label: c("f2.tabTimeline"),
                    content: (
                      <Panel title={c("f2.timelineTitle")}>
                        <p>
                          <b>{c("f2.timelineBasedOn")}</b>
                        </p>
                        <div className="acts">
                          <TaskCard
                            id="timeline"
                            session={session}
                            base={base}
                          />
                        </div>
                        <Panel tint="teal" title={c("f2.timelinePrintTitle")}>
                          <p>{c("f2.timelinePrintBody")}</p>
                          <PrintLink primary href={MEDIA.timeline}>
                            {c("f2.timelinePrint")}
                          </PrintLink>
                        </Panel>
                        <p>
                          <strong>{c("f2.timelineFolderLabel")}</strong>{" "}
                          {c("f2.timelineFolder")}
                        </p>
                        <div className="b5-project">
                          <p className="b5-project-tag">{c("f2.projectTag")}</p>
                          <PrintLink href={MEDIA.timeline}>
                            {c("f2.projectLink")}
                          </PrintLink>
                          <p className="sub">{c("f2.projectPrinted")}</p>
                          <p className="sub">{c("f2.projectCredit")}</p>
                        </div>
                      </Panel>
                    ),
                  },
                ]}
              />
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

/** For the class's teacher only (in the preview): both sheets and their answer keys, to print. */
function TrailTeacherFiles() {
  if (!usePreview()) return null;
  return (
    <Panel title={c("trail.teacherTitle")} tint="blue">
      <p>{c("trail.teacherIntro")}</p>
      {(["full", "adapted"] as const).map((v) => (
        <div key={v} className="trail-files">
          <b>{c(`trail.${v}Files`)}</b>
          <PrintLink href={TRAIL_SHEETS[v].pdf}>{c("trail.fileQuestions")}</PrintLink>
          <PrintLink href={TRAIL_SHEETS[v].keyPdf}>{c("trail.fileKey")}</PrintLink>
        </div>
      ))}
    </Panel>
  );
}

/** Floor 3, reading: the song, rhymes, questions on the song, a text with its questions, then the pass quiz. */
export function Floor3({ session, base }: FloorProps) {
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
                    label: c("f3.tabSong"),
                    content: (
                      <Panel title={c("f3.songTitle")}>
                        <p>{c("f3.songIntro")}</p>
                        <VideoButton video={SONG_VIDEO} />
                      </Panel>
                    ),
                  },
                  {
                    label: c("f3.tabLesson"),
                    content: (
                      <Html className="b5-lesson" html={FLOOR3_LESSON_HTML} />
                    ),
                  },
                  {
                    label: c("f3.tabLyrics"),
                    content: (
                      <Panel title={c("f3.lyricsTitle")}>
                        <p className="sub">{c("f3.lyricsBy")}</p>
                        <Lyrics />
                      </Panel>
                    ),
                  },
                  {
                    label: c("f3.tabRhymes"),
                    content: (
                      <Panel title={c("f3.rhymesTitle")}>
                        <p className="sub">{c("f3.rhymesSub")}</p>
                        <Html className="b5-lesson" html={RHYME_LESSON_HTML} />
                        <Reveal item={RHYME_REVEAL} />
                        <Html html={c("f3.rhymesVideos")} />
                        <VideoButton video={RHYME_VIDEO} />
                      </Panel>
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
            <Panel title={c("f3.practiceTitle")}>
              <SideTexts
                texts={[{ label: c("f3.showSong"), content: <Lyrics beside /> }]}
              />
              {SONG_REVEALS.map((r) => (
                <Reveal key={r.q} item={r} />
              ))}
            </Panel>
          ),
        },
        {
          label: <StepLabel n={3} name={c("trail.step")} />,
          content: (
            <>
              <TrailTeacherFiles />
              <Panel title={c("trail.readTitle")}>
                <p>{c("trail.readIntro")}</p>
                <TrailText />
              </Panel>
              <Panel title={c("trail.questionsTitle")}>
                <p>{c("trail.questionsIntro")}</p>
                <div className="acts">
                  <TaskCard id="trail" session={session} base={base} />
                </div>
                <p className="sub">{c("trail.printIntro")}</p>
                <div className="footer">
                  {(["full", "adapted"] as const).map((v) => (
                    <PrintLink key={v} href={TRAIL_SHEETS[v].pdf}>
                      {c(`trail.${v}Print`)}
                    </PrintLink>
                  ))}
                </div>
              </Panel>
            </>
          ),
        },
        {
          label: <StepLabel n={4} name={c("steps.pass")} />,
          content: (
            <Panel title={c("f3.passTitle")}>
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

/** Floor 4, writing: what a travel journal is, the child's own journal, and the group task. */
export function Floor4({ session, base }: FloorProps) {
  // Kept here, so looking at another step does not lose what the group wrote.
  const [work, setWork] = useState(() =>
    emptyWork(GROUP_ROLES.length, GROUP_RUBRIC.length),
  );
  return (
    <>
      <Tabs
        steps
        tabs={[
          {
            label: <StepLabel n={1} name={c("steps.learn")} />,
            content: (
              <Panel title={c("f4.learnTitle")}>
                <p>{c("f4.learnBody")}</p>
              </Panel>
            ),
          },
          {
            label: <StepLabel n={2} name={c("steps.journal")} />,
            content: (
              <>
                <Panel title={c("f4.printTitle")}>
                  <small className="sub">{c("f4.printLabel")}</small>
                  <p>{c("f4.printBody")}</p>
                  <figure className="b5-figure">
                    <img
                      src={MEDIA.journal}
                      alt={c("f4.printAlt")}
                      loading="lazy"
                      width={1400}
                      height={1867}
                    />
                    <figcaption className="sub">
                      {c("f4.printCaption")}
                    </figcaption>
                  </figure>
                  <PrintLink href={MEDIA.journal}>
                    {c("f4.printOpen")}
                  </PrintLink>
                </Panel>
                <Panel title={c("f4.onScreen")}>
                  <p>{c("f4.journalIntro")}</p>
                  <div className="acts">
                    <TaskCard id="journal" session={session} base={base} />
                  </div>
                </Panel>
              </>
            ),
          },
          {
            label: <StepLabel n={3} name={c("steps.group")} />,
            content: (
              <GroupTask session={session} work={work} onChange={setWork} />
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
