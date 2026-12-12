import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { PASSAGE, PASSAGE_ITEMS, PASSAGE_OPTIONS } from "../../../content/referents";
import { c } from "../../../content/referents/strings";
import type { TopicTally } from "../../../data/types";
import { QuestionCard } from "../../kit/QuestionCard";
import type { ActivityProps, Question } from "../../kit/types";
import { record, shuffle } from "../../kit/util";
import { Dots } from "./Dots";

/** The passage as HTML: the asked-about words in bold, the current one stronger, and after an answer the words it means in blue. */
function passageHtml(current: number, showMeaning: boolean): string {
  const item = PASSAGE_ITEMS[current];
  const html = PASSAGE.replace(/\[(.+?)\]/g, (_, word: string) => `<b class="${item.w === word ? "now" : ""}">${word}</b>`);
  return showMeaning ? html.replace(item.ref, `<span class="ref">${item.ref}</span>`) : html;
}

/** Part C: read the passage and say who each marked word means. */
export default function PassageWho({ onFinish }: ActivityProps) {
  const [questions] = useState(() =>
    PASSAGE_ITEMS.map(
      (item): Question => ({
        topic: "refer",
        key: `passage:${item.w}`,
        head: c("passage.head", { w: item.w }),
        body: <div style={{ blockSize: 12 }} />,
        opts: shuffle(PASSAGE_OPTIONS),
        ans: PASSAGE_OPTIONS[item.a],
        after: `${item.why} <span class="sub">${c("passage.marked")}</span>`,
      }),
    ),
  );
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const answered = results.length > i;

  return (
    <>
      <Dots total={questions.length} results={results} />
      <div className="card">
        <div className="sub" style={{ marginBlockEnd: 6 }}>
          {c("passage.read")}
        </div>
        <Html className="passage marked" html={passageHtml(i, answered)} />
      </div>
      <div className="card">
        <div className="sub">{c("q.counter", { i: i + 1, n: questions.length })}</div>
        <QuestionCard
          key={i}
          q={questions[i]}
          onHelp={() => {}}
          onAnswer={(ok) => {
            record(tally.current, "refer", ok);
            setResults((r) => [...r, ok]);
          }}
          nextLabel={c(i + 1 < questions.length ? "q.next" : "q.toSummary")}
          onNext={() => (i + 1 < questions.length ? setI(i + 1) : onFinish({ correct: results.filter(Boolean).length, total: questions.length, topics: tally.current }))}
        />
      </div>
    </>
  );
}
