import { Link, Outlet, useMatch } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useClassUnits, useSignOut } from "../../app/session";
import { AppShell, BottomTab, SideHeading, SideLink } from "../../components/AppShell";
import { useDialogs } from "../../components/ui";
import type { Session } from "../../data";
import { MuteButton } from "../../rewards/MuteButton";
import { RewardsProvider } from "../../rewards/RewardsProvider";
import { subjectsWithUnits } from "../../units/registry";

/** The sidebar's subjects and the units that are on for the student's class. */
function UnitLinks({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classUnits = useClassUnits(session.classRoom?.id ?? "");
  const groups = subjectsWithUnits((classUnits.data ?? []).map((cu) => cu.unitId));
  return groups.map(({ subject, units }) => (
    <div key={subject.id} className="side-group">
      {groups.length > 1 ? (
        <SideLink to={`/subject/${subject.id}`} icon={subject.icon}>
          {t(`subjects.${subject.id}`)}
        </SideLink>
      ) : (
        <SideHeading>{t(`subjects.${subject.id}`)}</SideHeading>
      )}
      <div className="side-subs">
        {units.map((unit) => (
          <SideLink key={unit.id} to={`/unit/${unit.id}`} sub icon={unit.icon}>
            <span lang={unit.contentLocale} dir={unit.contentDir}>
              {unit.title()}
            </span>
          </SideLink>
        ))}
      </div>
    </div>
  ));
}

/** The frame around every student page: the way home, the units, the album, sound, who is signed in, and the way out. */
export default function StudentLayout({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const dialogs = useDialogs();
  const name = session.profile.displayName;
  // A unit and a subject are reached from home, so on the phone's bar they count as home.
  const inUnitOrSubject = !!useMatch("/unit/*") || !!useMatch("/subject/*");
  return (
    <RewardsProvider allowed={session.classRoom?.soundOn !== false}>
      <AppShell
        brand={
          <Link to="/" className="brand" aria-label={t("nav.home")}>
            <span aria-hidden="true">🏠</span> <span>{t("appName")}</span>
          </Link>
        }
        nav={
          <>
            <SideLink to="/" end icon="🏠">
              {t("nav.home")}
            </SideLink>
            <UnitLinks session={session} />
            <SideLink to="/stickers" icon="🎖️">
              {t("nav.stickers")}
            </SideLink>
          </>
        }
        tabs={
          <>
            <BottomTab to="/" end icon="🏠" active={inUnitOrSubject}>
              {t("nav.home")}
            </BottomTab>
            <BottomTab to="/stickers" icon="🎖️">
              {t("nav.stickersShort")}
            </BottomTab>
          </>
        }
        quick={<MuteButton />}
        foot={
          <>
            <div className="side-who">
              <span className="avatar small" aria-hidden="true">
                {name.charAt(0)}
              </span>
              <span className="whoname">
                <b dir="auto">{name}</b>
                {session.classRoom && (
                  <small className="sub">
                    <bdi>{t("home.classLine", { cls: classLabel(t, session.classRoom) })}</bdi>
                  </small>
                )}
              </span>
            </div>
            <button type="button" className="btn small" onClick={() => dialogs.confirm(t("home.notMeConfirm", { name }), () => void signOut())}>
              {t("nav.notMe")}
            </button>
          </>
        }
      >
        <Outlet />
      </AppShell>
      {dialogs.node}
    </RewardsProvider>
  );
}
