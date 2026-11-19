import { createContext, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useCurrentUser } from '../data/DataProvider';
import { Avatar, AvatarStack } from './Avatar';
import { Breadcrumb, type Crumb } from './Breadcrumb';
import { Button } from './Button';
import { Icon, type IconName } from './icons';

const NAME = { imelda: 'Imelda', aamir: 'Aamir' } as const;
const STORE = 'mr-web-editor-sidebar';

/** A page with a dynamic last crumb (the video wizard) calls this with the title. */
const CrumbTitleCtx = createContext<(t: string | null) => void>(() => {});
export function useCrumbTitle(title: string | null | undefined) {
  const set = useContext(CrumbTitleCtx);
  useEffect(() => {
    set(title ?? null);
    return () => set(null);
  }, [title, set]);
}

/**
 * A page can portal its own head row (title + picker) into the app header. The header turns
 * sticky when the slot is filled, so that row stays on screen while the page scrolls.
 */
const HeaderSlotCtx = createContext<HTMLElement | null>(null);
export function useHeaderSlot(): HTMLElement | null {
  return useContext(HeaderSlotCtx);
}

function greeting(d = new Date()): string {
  const h = d.getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function crumbsFor(path: string, title: string | null): Crumb[] {
  const home: Crumb = { label: 'Home', to: '/' };
  if (path === '/plan') return [home, { label: 'Weekly plan', icon: 'doc' }];
  if (path === '/calendar') return [home, { label: 'Calendar', icon: 'calendar' }];
  if (path === '/recap') return [home, { label: 'Recap', icon: 'chart' }];
  if (path === '/styles') return [home, { label: 'Styles', icon: 'palette' }];
  if (path === '/videos/new') return [home, { label: 'Board', to: '/' }, { label: 'Drop video', icon: 'video' }];
  if (path.startsWith('/videos/')) return [home, { label: 'Board', to: '/' }, { label: title ?? 'Video', icon: 'video' }];
  return [home, { label: 'Board', icon: 'board' }];
}

function readCollapsed(): boolean {
  try {
    const v = localStorage.getItem(STORE);
    if (v === '1' || v === '0') return v === '1';
  } catch {
    /* storage unavailable: fall through to the width default */
  }
  return typeof window !== 'undefined' && window.innerWidth < 1100;
}

function NavItem({ to, icon, end, children }: { to: string; icon: IconName; end?: boolean; children: string }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'on' : '')} aria-label={children}>
      <Icon name={icon} />
      <span className="t">{children}</span>
    </NavLink>
  );
}

export function Layout() {
  const { user, setUser } = useCurrentUser();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [title, setTitle] = useState<string | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(STORE, c ? '0' : '1');
      } catch {
        /* per-viewer convenience only */
      }
      return !c;
    });

  return (
    <div className="app">
      <aside className={`side${collapsed ? ' rail' : ''}`} aria-label="Sidebar">
        <div className="side-top">
          <Link to="/" className="logo-tile" aria-label="MedRoyale home">
            <img src="/medroyale-logo.webp" alt="MedRoyale" />
          </Link>
          <Button variant="ghost" className="btn-icon collapse" onClick={toggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}>
            <Icon name="sidebar" />
          </Button>
        </div>
        <Link to="/videos/new" className="btn btn-primary btn-full" aria-label="Drop video">
          <Icon name="upload" size={20} />
          <span className="t">Drop video</span>
        </Link>
        <div className="nav-section">
          <div className="sec-lbl label">Main menu</div>
          <nav className="nav" aria-label="Main menu">
            <NavItem to="/" end icon="board">Board</NavItem>
            <NavItem to="/plan" icon="doc">Weekly plan</NavItem>
            <NavItem to="/calendar" icon="calendar">Calendar</NavItem>
            <NavItem to="/recap" icon="chart">Recap</NavItem>
          </nav>
        </div>
        <div className="nav-section">
          <div className="sec-lbl label">Admin</div>
          <nav className="nav" aria-label="Admin">
            <NavItem to="/styles" icon="palette">Styles</NavItem>
          </nav>
        </div>
        <div className="side-foot">
          {user && (
            <div className="user-chip">
              <Avatar name={NAME[user]} size={40} />
              <span className="user-meta">
                <span className="b6 small">{NAME[user]}</span>
                <span className="cap muted">Signed in</span>
              </span>
            </div>
          )}
          <button type="button" className="logout" onClick={() => setUser(null)} aria-label="Log out">
            <Icon name="log-out" />
            <span className="t">Log out</span>
          </button>
          <span className="cap muted proto" style={{ textAlign: 'center' }}>Prototype · mock data</span>
        </div>
      </aside>
      <div className="main">
        <div className="main-inner">
          <header className="hdr">
            <p className="disp">{greeting()}{user ? `, ${NAME[user]}` : ''}</p>
            <hr className="hr" />
            <div className="crumb-row">
              <Breadcrumb items={crumbsFor(pathname, title)} />
              <AvatarStack names={['Imelda', 'Aamir']} size={40} label="Team" />
            </div>
            <div className="hdr-slot" ref={setSlot} />
          </header>
          <main>
            <CrumbTitleCtx.Provider value={setTitle}>
              <HeaderSlotCtx.Provider value={slot}>
                <Outlet />
              </HeaderSlotCtx.Provider>
            </CrumbTitleCtx.Provider>
          </main>
        </div>
      </div>
    </div>
  );
}
