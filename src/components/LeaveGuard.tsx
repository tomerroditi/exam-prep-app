import { useBlocker } from "react-router";
import { useTranslation } from "react-i18next";
import { Modal } from "./ui";

/**
 * While `active`, any move to another page (a link, the sidebar, the browser's Back button) first
 * asks `message`. Changing only the query on the same page is not a move. Render the returned node.
 */
export function useLeaveGuard(active: boolean, message: string) {
  const { t } = useTranslation();
  const blocker = useBlocker(({ currentLocation, nextLocation }) => active && currentLocation.pathname !== nextLocation.pathname);
  if (blocker.state !== "blocked") return null;
  return (
    <Modal onClose={() => blocker.reset()}>
      <p style={{ marginBlockStart: 0 }}>{message}</p>
      <div className="row">
        <button type="button" className="btn primary" onClick={() => blocker.proceed()}>
          {t("common.yes")}
        </button>
        <button type="button" className="btn" onClick={() => blocker.reset()}>
          {t("common.cancel")}
        </button>
      </div>
    </Modal>
  );
}
