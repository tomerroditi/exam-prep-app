import { useCallback, useState } from "react";
import { Content, HelpModal } from "../../../components/ui";
import { UNIT_ID, type Topic } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";
import BonusPlay from "../../../games/BonusPlay";
import type { BonusRound } from "../../../games/types";
import type { UnitPagesProps } from "../../types";
import { QuestionCard } from "../activities/QuestionCard";
import { mixedQuestions } from "../generators";
import { RULES } from "../rules";

// The multiple-choice topics a mixed round draws from.
const TOPICS = 4;

/** A bonus game in this unit: the shared game shell around the unit's own questions, explanations and help. */
export default function Bonus(props: UnitPagesProps) {
  const [helpTopic, setHelpTopic] = useState<Topic | null>(null);

  const makeRound = useCallback((level: number, count: number): BonusRound => {
    const questions = mixedQuestions(level, Math.ceil(count / TOPICS)).slice(0, count);
    return {
      length: questions.length,
      topicOf: (i) => questions[i].topic,
      card: (i, { onAnswer, onNext, last }) => (
        <Content>
          <div className="row">
            <div className="sub">{c("q.counter", { i: i + 1, n: questions.length })}</div>
            <button type="button" className="btn help" onClick={() => setHelpTopic(questions[i].topic)}>
              {c("q.help")}
            </button>
          </div>
          <QuestionCard q={questions[i]} onHelp={() => setHelpTopic(questions[i].topic)} onAnswer={onAnswer} onNext={onNext} nextLabel={c(last ? "q.toSummary" : "q.next")} />
        </Content>
      ),
    };
  }, []);

  return (
    <>
      <BonusPlay {...props} unitId={UNIT_ID} rules={RULES} makeRound={makeRound} />
      {helpTopic && <HelpModal topic={helpTopic} onClose={() => setHelpTopic(null)} />}
    </>
  );
}
