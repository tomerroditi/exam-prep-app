import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { Html } from "../../../components/ui";
import KitBuildingPages from "../building/BuildingPages";
import FieldsForm from "../building/FieldsForm";
import { FinishFloor } from "../building/FinishFloor";
import PassQuiz from "../building/PassQuiz";
import { ChoiceSheet, MultiSelect, OrderGame, PracticeMC } from "../building/Practice";
import type { BuildingDef, FloorProps } from "../building/types";
import { Checklist, Reveal, StepLabel, Tabs, TaskCard } from "../building/widgets";
import KitClassProgress from "../ClassProgress";
import type { ActivityProps, UnitKit } from "../types";
import type { UnitClassProgressProps, UnitPagesProps } from "../../types";
import { holidayRules, type HolidayStrings } from "./unit";
import type { Block, HolidayContent, Step } from "./types";

/** The unit's HTML with its comic pictures in place. A picture the unit does not have is left out. */
const withMedia = (html: string, media: Record<string, string>) =>
  html.replace(/<img([^>]*?)src="@(\w+)"([^>]*)>/g, (_all, before: string, name: string, after: string) => (media[name] ? `<img${before}src="${media[name]}"${after}>` : ""));

function Blocks({ blocks, content, floor }: { blocks: Block[]; content: HolidayContent; floor: FloorProps }) {
  const { session, base } = floor;
  return (
    <>
      {blocks.map((b, i) => {
        if ("html" in b) return <Html key={i} className="b5-lesson" html={withMedia(b.html, content.media)} />;
        switch (b.c) {
          case "reveal":
            return <Reveal key={i} item={b} />;
          case "choice":
            return <ChoiceSheet key={i} id={b.id} session={session} rows={b.rows} options={b.options} topic={b.topic} />;
          case "mc":
            return <PracticeMC key={i} id={b.id} session={session} questions={b.questions} labels={b.labels} topic={b.topic} />;
          case "multi":
            return <MultiSelect key={i} id={b.id} session={session} item={b.item} topic={b.topic} />;
          case "order":
            return <OrderGame key={i} id={b.id} session={session} items={b.items} success={b.success} fail={b.fail} shown={b.shown} topic={b.topic} />;
          case "task":
            return (
              <div key={i} className="acts">
                <TaskCard id={b.id} session={session} base={base} />
              </div>
            );
          case "checklist":
            return <Checklist key={i} items={b.items} />;
          case "group": {
            const Tag = b.tag;
            return (
              <Tag key={i} className={b.className}>
                <Blocks blocks={b.blocks} content={content} floor={floor} />
              </Tag>
            );
          }
        }
      })}
    </>
  );
}

function StepPanel({ blocks, ...props }: { blocks: Block[]; content: HolidayContent; floor: FloorProps }) {
  return (
    <section className="card b5-panel">
      <Blocks blocks={blocks} {...props} />
    </section>
  );
}

/** One floor of a holiday unit: its steps as tabs, as on the author's site. */
function HolidayFloor({ steps, content, index, end, ...floor }: FloorProps & { steps: Step[]; content: HolidayContent; index: number; end: string }) {
  return (
    <>
      <Tabs
        steps
        tabs={steps.map((s, n) => ({
          label: <StepLabel n={n + 1} name={s.label} />,
          content: s.subtabs ? (
            <Tabs tabs={s.subtabs.map((t) => ({ label: t.label, content: <StepPanel blocks={t.blocks} content={content} floor={floor} /> }))} />
          ) : (
            <StepPanel blocks={s.blocks ?? []} content={content} floor={floor} />
          ),
        }))}
      />
      {index === 1 && <FinishFloor id="floor2" strings="f2" {...floor} />}
      {index === content.floors.length - 1 && (
        <p className="sub" style={{ textAlign: "center" }}>
          {end}
        </p>
      )}
    </>
  );
}

/** The building, kit and floor pages of one holiday unit. */
export function holidayBuilding(content: HolidayContent, strings: HolidayStrings): BuildingDef {
  const { c } = strings;
  const Texts = ({ open }: { open: boolean }) => (
    <details className="b5-fold" open={open}>
      <summary>{c("f3.textsShow")}</summary>
      <Html className="b5-lesson" html={withMedia(content.texts.map((b) => ("html" in b ? b.html : "")).join(""), content.media)} />
    </details>
  );
  const PLAYED: Record<string, ComponentType<ActivityProps>> = {
    pass1: (props) => <PassQuiz {...props} questions={content.pass1} passKey="pass.pass1" failKey="pass.fail1" />,
    pass3: (props) => <PassQuiz {...props} questions={content.pass3} passKey="pass.pass3" failKey="pass.fail3" fold={(first) => <Texts open={first} />} />,
    ktiva: (props) => <FieldsForm {...props} fields={content.writing} topic="writing" />,
  };
  const kit: UnitKit = {
    id: content.unitId,
    icon: strings.icon,
    locale: "he",
    dir: "rtl",
    rules: holidayRules,
    activities: content.activities,
    c,
    cList: strings.cList,
    Learn: ({ base }: { base: string }) => <Navigate to={base} replace />,
    levelName: (level) => c("floors.name", { n: level + 1 }),
    mapOnly: true,
    renderActivity(a, props) {
      const Played = PLAYED[a.id];
      const def = content.activities.find((x) => x.id === a.id);
      // A task belongs to one floor: an address with another floor plays nothing.
      return Played && def?.floor === props.level ? <Played {...props} /> : null;
    },
    mixedQuestions: () => [],
    resultUnit: (id) => c(id === "ktiva" ? "finish.unitFields" : content.activities.find((a) => a.id === id)?.topic === "sequence" ? "finish.unitInPlace" : "finish.unitCorrect"),
  };
  return {
    kit,
    activities: content.activities,
    floors: content.floors.map((steps, index) => (props: FloorProps) => <HolidayFloor {...props} steps={steps} content={content} index={index} end={c("f4.theEnd")} />),
    picture: content.picture,
  };
}

/** A holiday unit's screens and class progress, for its lazy page module. */
export function holidayScreens(content: HolidayContent, strings: HolidayStrings) {
  const def = holidayBuilding(content, strings);
  return {
    Pages: (props: UnitPagesProps) => <KitBuildingPages def={def} {...props} />,
    ClassProgress: (props: UnitClassProgressProps) => <KitClassProgress kit={def.kit} {...props} />,
  };
}
