import { Content, Html, Modal } from "../../components/ui";
import { useKit } from "./context";

/** The unit's explanation of one topic, over the page. */
export function KitHelp({ topic, onClose }: { topic: string; onClose: () => void }) {
  const kit = useKit();
  if (!kit.helpHtml) return null;
  return (
    <Modal wide onClose={onClose}>
      <Content locale={kit.locale} dir={kit.dir}>
        <Html html={kit.helpHtml(topic)} />
        <div className="footer" style={{ marginBlockStart: 10 }}>
          <button type="button" className="btn primary" onClick={onClose}>
            {kit.c("q.gotIt")}
          </button>
        </div>
      </Content>
    </Modal>
  );
}
