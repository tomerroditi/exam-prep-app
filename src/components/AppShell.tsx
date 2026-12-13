import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation, type NavLinkProps } from "react-router";
import { useTranslation } from "react-i18next";

/**
 * The frame around every signed-in page: a sidebar beside the page on a wide screen, and on a
 * narrow one a bar at the bottom whose Menu button opens the same sidebar as a drawer.
 *
 * - `brand`: the way home, shown at the top of the sidebar and in the top bar.
 * - `nav`: the sidebar's links (`SideLink`, `SideHeading`).
 * - `quick`: what must stay one tap away on a phone too (sound); shown in the top bar and the sidebar's foot.
 * - `foot`: who is signed in and the way out, at the bottom of the sidebar.
 * - `tabs`: on a phone, the few main places (`BottomTab`) in a bar at the bottom, in thumb's reach,
 *   beside the Menu button that opens the whole sidebar.
 */
export function AppShell({ brand, nav, quick, foot, tabs, children }: { brand: ReactNode; nav: ReactNode; quick?: ReactNode; foot: ReactNode; tabs: ReactNode; children: ReactNode }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  // The drawer is open for the page it was opened on: following any link closes it.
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
    <div className={`shell ${open ? "nav-open" : ""}`}>
      <header className="mobilebar">
        <div className="mobilebar-brand">{brand}</div>
        {quick}
      </header>
      {open && <button type="button" className="side-backdrop" aria-label={t("nav.closeMenu")} onClick={close} />}
      <aside id="sidenav" className="sidenav">
        <div className="side-brand">{brand}</div>
        <nav className="side-nav" aria-label={t("nav.main")}>
          {nav}
        </nav>
        <div className="side-foot">
          {quick && <div className="side-quick">{quick}</div>}
          {foot}
        </div>
      </aside>
      <main className="shell-main">{children}</main>
      <nav className="bottombar" aria-label={t("nav.main")}>
        {tabs}
        <button type="button" className={`bottom-tab ${open ? "active" : ""}`} aria-expanded={open} aria-controls="sidenav" onClick={() => setOpenOn(open ? null : pathname)}>
          <span className="bottom-ic" aria-hidden="true">
            {open ? "✕" : "☰"}
          </span>
          <span className="bottom-label">{t(open ? "nav.closeMenuShort" : "nav.menu")}</span>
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
