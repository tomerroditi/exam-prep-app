import { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../app/labels";
import { useMyProgress } from "../app/session";
import { Content } from "../components/ui";
import type { Session } from "../data";
import { LEVEL_COUNT } from "../units/nouns/config";
import { reportText } from "../units/nouns/report";

export default function Report({ session }: { session: Session }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { progress, isPending } = useMyProgress(session);
  const [copied, setCopied] = useState(false);
  if (isPending) return <p className="sub">{t("common.loading")}</p>;

  const levelNames = Array.from({ length: LEVEL_COUNT }, (_, i) => t(`levels.${i}`, { lng: "he" }));
  const text = reportText(progress, { name: session.profile.displayName, className: session.classRoom ? classLabel(t, session.classRoom, "he") : "", unlockAll: session.classRoom?.unlockAll ?? false }, levelNames);

  return (
    <>
      <div className="row" style={{ marginBlockEnd: 12 }}>
        <h2>{t("report.title")}</h2>
        <button type="button" className="btn home" onClick={() => void navigate("/")}>
          {t("common.home")}
        </button>
      </div>
      <div className="card">
        <p className="sub" style={{ marginBlockStart: 0 }}>
          {t("report.teacherSees")}
        </p>
        <Content>
          <pre className="report">{text}</pre>
        </Content>
        <div className="footer" style={{ marginBlockStart: 14 }}>
          {/* Web Share keeps the child's name and scores out of any URL. */}
          {typeof navigator.share === "function" && (
            <button type="button" className="btn wa" onClick={() => void navigator.share({ text }).catch(() => undefined)}>
              {t("report.share")}
            </button>
          )}
          <button
            type="button"
            className="btn primary"
            onClick={() =>
              void navigator.clipboard.writeText(text).then(
                () => setCopied(true),
                () => setCopied(false),
              )
            }
          >
            {t("report.copy")}
          </button>
        </div>
        <div className="sub" style={{ textAlign: "center" }} role="status">
          {copied ? t("report.copied") : ""}
        </div>
      </div>
    </>
  );
}
