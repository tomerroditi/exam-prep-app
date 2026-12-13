import { NavLink, Outlet, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { useSchoolRequests } from "../../app/session";

const tabClass = ({ isActive }: { isActive: boolean }) => `btn ${isActive ? "sel" : ""}`;

/** The control panel: the admin's pages for teachers and schools. */
export default function AdminLayout() {
  const { t } = useTranslation();
  // A class is reached from its teacher, so its page belongs to the Teachers section.
  const inClass = useLocation().pathname.startsWith("/admin/classes/");
  const openRequests = (useSchoolRequests().data ?? []).filter((r) => r.status === "pending").length;
  return (
    <>
      <h1 style={{ marginBlockEnd: 12 }}>{t("admin.title")}</h1>
      <nav className="tabs start" aria-label={t("admin.sections")}>
        <NavLink to="teachers" className={({ isActive }) => tabClass({ isActive: isActive || inClass })}>
          {t("admin.teachers")}
        </NavLink>
        <NavLink to="schools" className={tabClass}>
          {t("admin.schools")}
          {openRequests > 0 && (
            <>
              {" "}
              <span className="pill" aria-label={t("admin.openRequests", { count: openRequests })}>
                {openRequests}
              </span>
            </>
          )}
        </NavLink>
      </nav>
      <Outlet />
    </>
  );
}
