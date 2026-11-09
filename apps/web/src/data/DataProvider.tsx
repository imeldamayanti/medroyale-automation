import type { UserId } from '@mr/contracts';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { DataSource } from './DataSource';
import { MockDataSource } from './MockDataSource';

const DataCtx = createContext<DataSource | null>(null);
const UserCtx = createContext<{ user: UserId | null; setUser(u: UserId | null): void } | null>(null);
const KEY = 'mr-web-editor-user';

function readUser(): UserId | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'imelda' || v === 'aamir' ? v : null;
  } catch {
    return null;
  }
}

export function DataProvider({ children, source, initialUser }: { children: ReactNode; source?: DataSource; initialUser?: UserId | null }) {
  const ds = useMemo(() => source ?? new MockDataSource(), [source]);
  const [user, setUserState] = useState<UserId | null>(initialUser !== undefined ? initialUser : readUser);
  const setUser = (u: UserId | null) => {
    setUserState(u);
    try {
      if (u) localStorage.setItem(KEY, u);
      else localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: keep in memory only */
    }
  };
  return (
    <DataCtx.Provider value={ds}>
      <UserCtx.Provider value={{ user, setUser }}>{children}</UserCtx.Provider>
    </DataCtx.Provider>
  );
}

export function useData(): DataSource {
  const ds = useContext(DataCtx);
  if (!ds) throw new Error('useData must be used inside <DataProvider>');
  return ds;
}

export function useCurrentUser() {
  const u = useContext(UserCtx);
  if (!u) throw new Error('useCurrentUser must be used inside <DataProvider>');
  return u;
}
