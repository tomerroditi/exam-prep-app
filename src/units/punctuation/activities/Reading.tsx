import { useState } from "react";
import { Html, Modal } from "../../../components/ui";
import { READ, readOptionHtml } from "../../../content/punctuation";
import { c } from "../../../content/punctuation/strings";
import PassageRound, { type SlotChoice } from "../../kit/PassageRound";
import type { ActivityProps } from "../../kit/types";
import { nextInTurn } from "../../kit/util";

/** A slot of the passage: a button that opens the signs to choose from (the author's sign picker). */
function SignChoice({ label, options, value, state, disabled, onChoose }: SlotChoice) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`rbtn${value ? " full" : ""}${state ? ` ${state}` : ""}`} aria-label={label} disabled={disabled} onClick={() => setOpen(true)}>
        {value ? <Html as="span" html={readOptionHtml(value)} /> : c("read.chooseSign")}
      </button>
      {open && (
        <Modal onClose={() => setOpen(false)}>
          <div style={{ textAlign: "center" }}>
            <h3 style={{ marginBlockEnd: 12 }}>{c("read.pickTitle")}</h3>
            <div className="rpick">
              {options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => {
                    onChoose(o);
                    setOpen(false);
                  }}
                >
                  <Html as="span" className="pk-face" html={readOptionHtml(o)} />
                </button>
              ))}
            </div>
            <button type="button" className="btn home" style={{ marginBlockStart: 14 }} onClick={() => setOpen(false)}>
              {c("read.close")}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

/** Reading and understanding: put a passage's signs back, then answer questions about it. A level's passages in turn. */
export default function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`punctuation:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "all"} helpTopic="all" choice={(slot) => <SignChoice {...slot} />} {...props} />;
}
