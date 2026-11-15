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

function greeting(d = new Date()): string {
  const h = d.getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function crumbsFor(path: string, title: string | null): Crumb[] {
  const home: Crumb = { label: 'Home', to: '/' };
  if (path === '/calendar') return [home, { label: 'Calendar' }];
  if (path === '/recap') return [home, { label: 'Recap' }];
  if (path === '/styles') return [home, { label: 'Styles' }];
  if (path === '/videos/new') return [home, { label: 'Board', to: '/' }, { label: 'Drop video' }];
  if (path.startsWith('/videos/')) return [home, { label: 'Board', to: '/' }, { label: title ?? 'Video' }];
  return [home, { label: 'Board' }];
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
    <NavLink to={to} end={end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`} aria-label={children}>
      <Icon name={icon} />
      <span className="nav-text">{children}</span>
    </NavLink>
  );
}

export function Layout() {
  const { user, setUser } = useCurrentUser();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [title, setTitle] = useState<string | null>(null);
  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(STORE, c ? '0' : '1');
      } catch {
        /* per-viewer convenience only */
      }
      return !c;
    });
  const other = user === 'imelda' ? 'aamir' : 'imelda';

  return (
    <div className={`app${collapsed ? ' collapsed' : ''}`}>
      <aside className="sidebar" aria-label="Sidebar">
        <div className="brand-row">
          <Link to="/" className="logo-tile" aria-label="MedRoyale home">
            <img src="/medroyale-logo.webp" alt="MedRoyale" width={168} height={44} />
          </Link>
          <Button variant="ghost" className="btn-icon" onClick={toggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed}>
            <Icon name="sidebar" />
          </Button>
        </div>
        <Link to="/videos/new" className="btn btn-primary drop-btn" aria-label="Drop video">
          <Icon name="upload" size={18} />
          <span className="nav-text">Drop video</span>
        </Link>
        <nav aria-label="Main" className="nav-section">
          <span className="label">Main menu</span>
          <NavItem to="/" end icon="board">Board</NavItem>
          <NavItem to="/calendar" icon="calendar">Calendar</NavItem>
          <NavItem to="/recap" icon="chart">Recap</NavItem>
        </nav>
        <nav aria-label="Admin" className="nav-section">
          <span className="label">Admin</span>
          <NavItem to="/styles" icon="palette">Styles</NavItem>
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-foot stack" style={{ gap: 10 }}>
          {user && (
            <div className="user-card">
              <div className="user-line">
                <Avatar name={NAME[user]} size={36} />
                <span className="user-meta">
                  <strong>{NAME[user]}</strong>
                  <span className="small muted">Signed in</span>
                </span>
              </div>
              <div className="user-actions">
                <Button variant="secondary" onClick={() => setUser(other)} aria-label={`Switch to ${NAME[other]}`} icon={<Icon name="switch" size={16} />}>
                  <span>Switch to {NAME[other]}</span>
                </Button>
                <Button variant="secondary" onClick={() => setUser(null)} aria-label="Log out" icon={<Icon name="log-out" size={16} />}>
                  <span>Log out</span>
                </Button>
              </div>
            </div>
          )}
          <span className="small muted" style={{ textAlign: 'center' }}>Prototype · mock data</span>
        </div>
      </aside>
      <div className="main">
        <div className="main-inner">
          <header className="stack" style={{ gap: 16 }}>
            <p className="greeting">{greeting()}{user ? `, ${NAME[user]}` : ''}</p>
            <hr className="header-rule" />
            <div className="crumb-row">
              <Breadcrumb items={crumbsFor(pathname, title)} />
              <AvatarStack names={['Imelda', 'Aamir']} size={36} label="Team" />
            </div>
          </header>
          <main>
            <CrumbTitleCtx.Provider value={setTitle}>
              <Outlet />
            </CrumbTitleCtx.Provider>
          </main>
        </div>
      </div>
    </div>
  );
}
