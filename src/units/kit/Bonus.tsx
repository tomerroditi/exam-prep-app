import { useCallback, useState } from "react";
import { Content } from "../../components/ui";
import BonusPlay from "../../games/BonusPlay";
import type { BonusRound } from "../../games/types";
import type { UnitPagesProps } from "../types";
import { useKit } from "./context";
import { KitHelp } from "./Help";
import { QuestionCard } from "./QuestionCard";

/** A bonus game in this unit: the shared game shell around the unit's own questions, explanations and help. */
export default function Bonus(props: UnitPagesProps) {
  const kit = useKit();
  const [helpTopic, setHelpTopic] = useState<string | null>(null);

  const makeRound = useCallback(
    (level: number, count: number): BonusRound => {
      const questions = kit.mixedQuestions(level, count);
      return {
        length: questions.length,
        topicOf: (i) => questions[i].topic,
        card: (i, { onAnswer, onNext, last }) => (
          <Content locale={kit.locale} dir={kit.dir}>
            <div className="row">
              <div className="sub">{kit.c("q.counter", { i: i + 1, n: questions.length })}</div>
              {kit.helpHtml && (
                <button type="button" className="btn help" onClick={() => setHelpTopic(questions[i].topic)}>
                  {kit.c("q.help")}
                </button>
              )}
            </div>
            <QuestionCard q={questions[i]} onHelp={() => setHelpTopic(questions[i].topic)} onAnswer={onAnswer} onNext={onNext} nextLabel={kit.c(last ? "q.toSummary" : "q.next")} />
          </Content>
        ),
      };
    },
    [kit],
  );

  return (
    <>
      <BonusPlay {...props} unitId={kit.id} rules={kit.rules} makeRound={makeRound} />
      {helpTopic && <KitHelp topic={helpTopic} onClose={() => setHelpTopic(null)} />}
    </>
  );
}
