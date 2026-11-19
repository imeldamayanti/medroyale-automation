import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Banner, Button, Card } from '../components/ui';
import { createLiveDataSource } from '../data/liveBackend';
import type { DataSource } from '../data/DataSource';

type State = { kind: 'loading' } | { kind: 'ready'; source: DataSource } | { kind: 'down'; why: string };

/**
 * Opens the real data before showing the app. The videos live in the engine's store, so without the engine there is
 * nothing to show: say so and how to start it, instead of falling back to demo data.
 */
export function LiveGate({ open = createLiveDataSource, children }: { open?: () => Promise<DataSource>; children: (source: DataSource) => ReactNode }) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ kind: 'loading' });
    open().then(
      (source) => live && setState({ kind: 'ready', source }),
      (e: unknown) => live && setState({ kind: 'down', why: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      live = false;
    };
    // `open` is stable per mount; `attempt` is the retry button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  if (state.kind === 'ready') return <>{children(state.source)}</>;
  return (
    <div className="login-page" style={{ padding: 32, display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      <div className="stack" style={{ gap: 16, maxWidth: 560, width: '100%' }}>
        {state.kind === 'loading' ? (
          <Card aria-live="polite"><p className="small muted">Opening your videos…</p></Card>
        ) : (
          <>
            <Banner tone="error" role="alert" title="The engine is not running">
              Your videos are kept by the engine on this Mac, so it has to be running. Start it in a terminal with <code>pnpm dev</code>, then try again. ({state.why})
            </Banner>
            <div className="row"><Button onClick={retry}>Try again</Button></div>
          </>
        )}
      </div>
    </div>
  );
}
