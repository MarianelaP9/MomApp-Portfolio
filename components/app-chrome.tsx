"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons";
import { TextSizeControl, useUiPreferences } from "@/components/ui-preferences";
import { logout } from "@/features/auth/actions";

type ShellProps = { group: { id: string; name: string }; name: string; children: React.ReactNode; page?: string };
type NavigationItem = { href: string; label: string; icon: "home" | "people" | "plus" | "heart"; active: boolean };

function NavigationLink({ item, collapsed, onNavigate }: { item: NavigationItem; collapsed: boolean; onNavigate?: () => void }) {
  const tooltipId = useId();
  const [tooltipTop, setTooltipTop] = useState<number | null>(null);
  useEffect(() => {
    if (!collapsed || tooltipTop === null) return;
    const dismiss = (event: KeyboardEvent) => { if (event.key === "Escape") setTooltipTop(null); };
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [collapsed, tooltipTop]);
  function showTooltip(target: HTMLAnchorElement) {
    if (collapsed) { const bounds = target.getBoundingClientRect(); setTooltipTop(bounds.top + bounds.height / 2); }
  }
  return <Link href={item.href} className={`nav-link${item.active ? " active" : ""}`} aria-label={item.label} aria-current={item.active ? "page" : undefined}
    aria-describedby={collapsed && tooltipTop !== null ? tooltipId : undefined}
    onClick={onNavigate} onFocus={event => showTooltip(event.currentTarget)} onBlur={() => setTooltipTop(null)}
    onMouseEnter={event => showTooltip(event.currentTarget)} onMouseLeave={() => setTooltipTop(null)}
    onKeyDown={event => { if (event.key === "Escape") setTooltipTop(null); }}>
    <Icon name={item.icon} size={24} /><span className="nav-label">{item.label}</span>
    {collapsed && tooltipTop !== null ? <span id={tooltipId} role="tooltip" className="nav-tooltip" style={{ top: tooltipTop }}>{item.label}</span> : null}
  </Link>;
}

export function AppChrome({ group, name, children, page = "inicio" }: ShellProps) {
  const { collapsed, setCollapsed } = useUiPreferences();
  const drawer = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const query = `?grupo=${encodeURIComponent(group.id)}`;
  const items: NavigationItem[] = [
    { href: `/${query}`, label: "Inicio", icon: "home", active: page === "inicio" },
    { href: `/integrantes${query}`, label: "Integrantes", icon: "people", active: page === "integrantes" },
    { href: "/invitaciones", label: "Invitaciones", icon: "plus", active: page === "invitaciones" },
    { href: "/sesion", label: "Mi cuenta", icon: "heart", active: page === "sesion" },
  ];
  useEffect(() => { drawer.current?.close(); }, [pathname]);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (media.matches) drawer.current?.close(); };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);
  function containDrawerFocus(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(control => control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
  const brand = <Link href={`/${query}`} className="brand" aria-label="MomApp, ir a Inicio" title="MomApp, ir a Inicio"><span className="brand-icon"><Icon name="leaf" size={26} /></span><span className="nav-label">MomApp</span></Link>;
  return <div className={`app-layout${collapsed ? " sidebar-collapsed" : ""}`}>
    <aside className="sidebar" aria-label="Menú lateral">
      {brand}
      <button className="sidebar-toggle" aria-label={collapsed ? "Expandir menú" : "Contraer menú"} aria-expanded={!collapsed} aria-controls="desktop-navigation" title={collapsed ? "Expandir menú" : "Contraer menú"} onClick={() => setCollapsed(!collapsed)}><Icon name={collapsed ? "panelOpen" : "panelClose"} size={24} /><span className="nav-label">Contraer menú</span></button>
      <div className="family-label" title={group.name}><span className="avatar forest" aria-hidden="true">{group.name.slice(8, 9) || "F"}</span><div className="nav-label"><span className="field-help">Tu grupo familiar</span><strong>{group.name}</strong></div></div>
      <nav id="desktop-navigation" aria-label="Navegación principal">{items.map(item => <NavigationLink item={item} collapsed={collapsed} key={item.label} />)}</nav>
      <div className="sidebar-bottom"><Link href="/sesion" className="user-card" aria-label={collapsed ? `Mi cuenta, ${name}` : undefined} title={name}><span className="avatar sand" aria-hidden="true">{name.slice(0, 1)}</span><span className="nav-label"><strong>{name}</strong><span>Cuenta personal</span></span></Link><form action={logout}><button className="nav-link logout" aria-label="Cerrar sesión" title="Cerrar sesión"><Icon name="logout" size={24} /><span className="nav-label">Cerrar sesión</span></button></form></div>
    </aside>
    <div className="app-content"><header className="topbar"><div className="topbar-heading"><button className="mobile-menu-button" aria-haspopup="dialog" aria-expanded={drawerOpen} aria-controls="mobile-menu" onClick={() => { drawer.current?.showModal(); setDrawerOpen(true); }}><Icon name="menu" size={24} />Menú</button><span className="mobile-brand"><Icon name="leaf" size={24} />MomApp</span><span className="topbar-family"><Icon name="people" size={22} />{group.name}</span></div><TextSizeControl /></header><main id="contenido" className="page-content">{children}</main></div>
    <nav className="mobile-nav" aria-label="Navegación móvil">{items.map(item => <Link href={item.href} key={item.label} aria-current={item.active ? "page" : undefined}><Icon name={item.icon} size={24} /><span>{item.label}</span></Link>)}</nav>
    <dialog id="mobile-menu" className="mobile-drawer" ref={drawer} aria-labelledby="drawer-title" onKeyDown={containDrawerFocus} onClose={() => setDrawerOpen(false)} onClick={event => { if (event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX > bounds.right || event.clientY > bounds.bottom) drawer.current?.close(); } }}>
      <div className="drawer-header"><h2 id="drawer-title">Menú de MomApp</h2><button className="icon-button" aria-label="Cerrar menú" onClick={() => drawer.current?.close()}><Icon name="close" size={24} /></button></div>
      <p className="drawer-family">{group.name}</p><nav aria-label="Navegación del menú móvil">{items.map(item => <NavigationLink item={item} collapsed={false} onNavigate={() => drawer.current?.close()} key={item.label} />)}</nav>
      <div className="drawer-account"><strong>{name}</strong><form action={logout}><button className="button secondary wide"><Icon name="logout" size={22} />Cerrar sesión</button></form></div>
    </dialog>
  </div>;
}
