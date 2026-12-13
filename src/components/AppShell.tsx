import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation, type NavLinkProps } from "react-router";
import { useTranslation } from "react-i18next";

/**
 * The frame around every signed-in page: a sidebar beside the page on a wide screen, and on a
 * narrow one a bar at the bottom instead, whose More button opens a small sheet with the rest.
 *
 * - `nav`: the sidebar's links (`SideLink`, `SideHeading`).
 * - `foot`: who is signed in and the way out, at the bottom of the sidebar, and in the More sheet on a phone.
 * - `tabs`: on a phone, the few main places (`BottomTab`) in a bar at the bottom, in thumb's reach,
 *   beside the More button.
 */
export function AppShell({ nav, foot, tabs, children }: { nav: ReactNode; foot: ReactNode; tabs: ReactNode; children: ReactNode }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  // The More sheet is open for the page it was opened on: following any link closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="shell">
      <aside className="sidenav">
        <nav className="side-nav" aria-label={t("nav.main")}>
          {nav}
        </nav>
        <div className="side-foot">{foot}</div>
      </aside>
      <main className="shell-main">{children}</main>
      {open && (
        <>
          <button type="button" className="side-backdrop" aria-label={t("nav.closeMore")} onClick={close} />
          <div id="more-sheet" className="more-sheet" role="dialog" aria-label={t("nav.more")}>
            {foot}
          </div>
        </>
      )}
      <nav className="bottombar" aria-label={t("nav.main")}>
        {tabs}
        <button type="button" className={`bottom-tab ${open ? "active" : ""}`} aria-expanded={open} aria-controls="more-sheet" onClick={() => setOpenOn(open ? null : pathname)}>
          <span className="bottom-ic" aria-hidden="true">
            {open ? "✕" : "⋯"}
          </span>
          <span className="bottom-label">{t(open ? "nav.closeMoreShort" : "nav.more")}</span>
        </button>
      </nav>
    </div>
  );
}

/**
 * One sidebar link. `sub` indents it under the link above (a class's tabs, a subject's units);
 * `active` marks it current on pages below it that its address does not cover.
 */
export function SideLink({ icon, children, sub, active, ...props }: Omit<NavLinkProps, "children" | "className"> & { icon?: ReactNode; children: ReactNode; sub?: boolean; active?: boolean }) {
  return (
    <NavLink {...props} className={({ isActive }) => `side-link ${sub ? "sub" : ""} ${isActive || active ? "active" : ""}`}>
      {icon && (
        <span className="side-ic" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="side-label">{children}</span>
    </NavLink>
  );
}

/** One place in the phone's bottom bar: an icon over a short name. `active` as for `SideLink`. */
export function BottomTab({ icon, children, active, ...props }: Omit<NavLinkProps, "children" | "className"> & { icon: ReactNode; children: ReactNode; active?: boolean }) {
  return (
    <NavLink {...props} className={({ isActive }) => `bottom-tab ${isActive || active ? "active" : ""}`}>
      <span className="bottom-ic" aria-hidden="true">
        {icon}
      </span>
      <span className="bottom-label">{children}</span>
    </NavLink>
  );
}

/** A small title over a group of sidebar links. */
export function SideHeading({ children }: { children: ReactNode }) {
  return <div className="side-head">{children}</div>;
}
