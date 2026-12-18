import { Suspense, useState } from "react";
import { App, Button, Drawer, Spin } from "antd";
import {
  ChartNoAxesCombined, ExternalLink, FolderKanban, Gauge, LayoutGrid, Link2,
  LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Settings, Shield, Sun, UserRound, Wrench,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useLogout } from "../hooks/useAuth";
import { publicSiteUrl } from "../site";
import type { AdminAppearance } from "../styles/admin-theme";

const sections = [
  {
    title: "Overview",
    links: [
      { path: "/", label: "Dashboard", icon: Gauge },
      { path: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
      { path: "/search-console", label: "Google Search", icon: Search },
      { path: "/login-sessions", label: "Login Sessions", icon: Shield },
    ],
  },
  {
    title: "Content",
    links: [
      { path: "/profile", label: "Profile", icon: UserRound },
      { path: "/projects", label: "Projects", icon: FolderKanban },
      { path: "/skills", label: "Skills", icon: Wrench },
      { path: "/services", label: "Services", icon: LayoutGrid },
      { path: "/social", label: "Social links", icon: Link2 },
      { path: "/site-settings", label: "Site settings", icon: Settings },
    ],
  },
];

function Navigation({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <>
      <Link className="admin-brand" to="/" onClick={onNavigate} aria-label="Portfolio dashboard">
        <span className="admin-brand__mark" aria-hidden="true">OA</span>
        {!collapsed && <span><strong>Osama Ali</strong><small>Portfolio admin</small></span>}
      </Link>
      <nav className="admin-nav" aria-label="Admin navigation">
        {sections.map(({ title, links }) => (
          <div className="admin-nav__group" key={title}>
            {!collapsed && <p className="admin-nav__label">{title}</p>}
            {links.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} end={path === "/"} onClick={onNavigate} aria-label={collapsed ? label : undefined} title={collapsed ? label : undefined}>
                <Icon size={18} aria-hidden="true" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}

export function AdminLayout({ appearance, toggleAppearance }: { appearance: AdminAppearance; toggleAppearance: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const signOut = useLogout();
  const { message } = App.useApp();
  const { pathname } = useLocation();
  const pageTitle = sections.flatMap(({ links }) => links).find(({ path }) => path === pathname)?.label ?? "Admin";
  const themeLabel = appearance === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <div className={collapsed ? "admin-shell admin-shell--compact" : "admin-shell"}>
      <a className="admin-skip-link" href="#admin-main">Skip to content</a>
      <aside className="admin-sidebar">
        <Navigation collapsed={collapsed} />
      </aside>

      <Drawer title="Admin menu" placement="left" open={drawerOpen} onClose={() => setDrawerOpen(false)} size={272} className="admin-mobile-drawer">
        <Navigation onNavigate={() => setDrawerOpen(false)} />
      </Drawer>

      <div className="admin-main">
        <header className="admin-layout-header">
          <div className="admin-header__start">
            <Button className="admin-header__mobile-menu" type="text" aria-label="Open navigation" icon={<Menu size={20} />} onClick={() => setDrawerOpen(true)} />
            <Button className="admin-header__sidebar-toggle" type="text" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              icon={collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />} onClick={() => setCollapsed((value) => !value)} />
            <nav className="admin-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Workspace</Link><span aria-hidden="true">/</span><span aria-current="page">{pageTitle}</span>
            </nav>
          </div>
          <div className="admin-header__actions">
            <a className="admin-public-link" href={publicSiteUrl} target="_blank" rel="noreferrer" aria-label="View portfolio">
              <ExternalLink size={16} aria-hidden="true" /><span>View portfolio</span>
            </a>
            <Button aria-label={themeLabel} title={themeLabel} type="text" icon={appearance === "dark" ? <Sun size={18} /> : <Moon size={18} />} onClick={toggleAppearance} />
            <Button
              aria-label="Sign out"
              title="Sign out"
              type="text"
              icon={<LogOut size={18} />}
              loading={signOut.isPending}
              onClick={() => signOut.mutate(undefined, {
                onError: () => { void message.error("Couldn’t sign out. Please try again."); },
              })}
            />
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="admin-layout-content">
          <Suspense fallback={<div className="admin-route-loading"><Spin aria-label="Loading page" /></div>}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
