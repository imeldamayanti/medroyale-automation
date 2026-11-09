import { NavLink, Outlet } from 'react-router';
import { useCurrentUser } from '../data/DataProvider';

const NAME = { imelda: 'Imelda', aamir: 'Aamir' } as const;

export function Layout() {
  const { user, setUser } = useCurrentUser();
  return (
    <div className="shell">
      <header className="topbar">
        <strong style={{ fontFamily: 'var(--font-head)', fontSize: 20 }}>MedRoyale · Editor</strong>
        <nav aria-label="Main">
          <NavLink to="/" end>Board</NavLink>
          <NavLink to="/calendar">Calendar</NavLink>
          <NavLink to="/recap">Recap</NavLink>
          <NavLink to="/styles">Styles</NavLink>
        </nav>
        {user && (
          <span className="me small">
            {NAME[user]} ·{' '}
            <button type="button" className="chip" style={{ padding: '2px 8px' }} onClick={() => setUser(user === 'imelda' ? 'aamir' : 'imelda')}>
              switch
            </button>
          </span>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">Prototype · mock data</footer>
    </div>
  );
}
