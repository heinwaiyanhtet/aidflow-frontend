import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Button } from "@heroui/react";
import {
  LuArrowUpRight,
  LuBoxes,
  LuClipboardList,
  LuHeartHandshake,
  LuLayoutDashboard,
  LuMenu,
  LuPlus,
  LuX,
} from "react-icons/lu";

const navigation = [
  { to: "/dashboard", label: "Overview", icon: LuLayoutDashboard, end: true },
  {
    to: "/dashboard/record-list",
    label: "Distribution records",
    icon: LuClipboardList,
    end: false,
  },
  {
    to: "/dashboard/create-record",
    label: "Add distribution",
    icon: LuPlus,
    end: false,
  },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const wasMenuOpen = useRef(false);
  const { pathname } = useLocation();
  const current =
    navigation.find((item) => item.to === pathname)?.label || "Overview";

  useEffect(() => {
    if (!menuOpen) {
      if (wasMenuOpen.current) menuButton.current?.focus();
      wasMenuOpen.current = false;
      return;
    }
    wasMenuOpen.current = true;
    navigationRef.current?.querySelector("a")?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
      if (event.key === "Tab") {
        const controls = sidebarRef.current?.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        );
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const resize = () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("resize", resize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
      window.removeEventListener("resize", resize);
    };
  }, [menuOpen]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <aside
        ref={sidebarRef}
        role={menuOpen ? "dialog" : undefined}
        aria-modal={menuOpen || undefined}
        aria-label={menuOpen ? "Workspace navigation" : undefined}
        className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}
        id="workspace-navigation"
      >
        {menuOpen && (
          <Button
            className="sidebar-close"
            isIconOnly
            variant="ghost"
            aria-label="Close workspace navigation"
            onPress={() => setMenuOpen(false)}
          >
            <LuX aria-hidden="true" />
          </Button>
        )}
        <NavLink
          className="brand"
          to="/dashboard"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-mark">
            <LuBoxes aria-hidden="true" />
          </span>
          <span>
            Impact Tracker<small>Distribution workspace</small>
          </span>
        </NavLink>
        <div className="sidebar-group-label">WORKSPACE</div>
        <nav ref={navigationRef} aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`
              }
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">
          <LuHeartHandshake aria-hidden="true" />
          <strong>Every delivery matters.</strong>
          <p>Keep a clear record of the support reaching your communities.</p>
          <NavLink
            to="/dashboard/create-record"
            onClick={() => setMenuOpen(false)}
          >
            Record a distribution <LuArrowUpRight aria-hidden="true" />
          </NavLink>
        </div>
        <div className="sidebar-footer">
          <span className="workspace-dot" /> Aid operations workspace
        </div>
      </aside>
      {menuOpen && (
        <button
          className="nav-backdrop"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="main-shell" inert={menuOpen}>
        <header className="workspace-bar">
          <div className="workspace-breadcrumb">
            <Button
              ref={menuButton}
              className="mobile-menu"
              isIconOnly
              variant="ghost"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="workspace-navigation"
              onPress={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <LuX /> : <LuMenu />}
            </Button>
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{current}</strong>
          </div>
          <span className="workspace-tag">
            <LuHeartHandshake aria-hidden="true" /> Community impact
          </span>
        </header>
        <main id="main-content" className="page-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
