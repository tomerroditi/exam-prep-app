import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useClassUnits } from "../../app/session";
import type { Session } from "../../data";
import { Mascot } from "../../rewards/Mascot";
import { subjectsWithUnits } from "../../units/registry";
import UnitCard from "./UnitCard";

/**
 * The first page a student sees: their subjects, and the units that are on for their class.
 * With `/subject/<id>` in the address it shows that one subject. A child with a single subject
 * gets its units straight away.
 */
export default function StudentHome({ session }: { session: Session }) {
  const { t } = useTranslation();
  const { subjectId } = useParams();
  const classUnits = useClassUnits(session.classRoom?.id ?? "");
  const name = session.profile.displayName;

  if (classUnits.isPending) return <p className="sub">{t("common.loading")}</p>;
  if (classUnits.isError)
    return (
      <div className="err" role="alert">
        {t("common.error")}
      </div>
    );

  const groups = subjectsWithUnits(classUnits.data.map((cu) => cu.unitId));
  const unlockAll = (unitId: string) => classUnits.data.find((cu) => cu.unitId === unitId)?.unlockAll ?? false;
  // The address is user input: a subject that does not exist, or has nothing on for this class, goes home.
  if (subjectId && !groups.some((g) => g.subject.id === subjectId)) return <Navigate to="/" replace />;
  const shown = subjectId ? groups.filter((g) => g.subject.id === subjectId) : groups;
  const pickSubject = !subjectId && groups.length > 1;

  return (
    <>
      <div className="card hello">
        <Mascot mood="happy" size={84} />
        <div style={{ flex: 1 }}>
          {/* The name is user text: isolate it so a Latin name does not reorder the Hebrew sentence. */}
          <b style={{ fontSize: 20 }} dir="auto">
            {t("home.hello", { name })}
          </b>
          <div className="sub">{t("mascot.hello", { mascot: t("mascot.name") })}</div>
        </div>
      </div>

      {groups.length === 0 && <p className="card sub">{t("studentHome.noUnits")}</p>}

      {pickSubject ? (
        <>
          <h2>{t("studentHome.subjects")}</h2>
          <div className="acts">
            {groups.map(({ subject, units }) => (
              <Link key={subject.id} to={`/subject/${subject.id}`} className="act" style={{ ["--c" as string]: subject.color, ["--bg" as string]: subject.bg }}>
                <span className="ic" aria-hidden="true">
                  {subject.icon}
                </span>
                <h3>{t(`subjects.${subject.id}`)}</h3>
                <p>{t(subject.countKey ?? "studentHome.unitCount", { count: units.length })}</p>
              </Link>
            ))}
          </div>
        </>
      ) : (
        shown.map(({ subject, units }) => (
          <section key={subject.id} style={{ marginBlockEnd: 18 }}>
            {subjectId && groups.length > 1 && (
              <Link to="/" className="link">
                {t("studentHome.allSubjects")}
              </Link>
            )}
            <h2>
              <span aria-hidden="true">{subject.icon}</span> {t(`subjects.${subject.id}`)}
            </h2>
            <div className="acts">
              {units.map((unit) => (
                <UnitCard key={unit.id} session={session} unit={unit} unlockAll={unlockAll(unit.id)} />
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}
