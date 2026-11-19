import type { Edl, StyleId } from '@mr/contracts';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Banner, Button, Icon } from '../../components/ui';
import { engine } from '../../data/engine';

type Props = {
  engineId?: string;
  edl: Edl;
  styleId: StyleId;
  /** Shown until the real frame is there (the live preview), and when it cannot be made. */
  fallback?: ReactNode;
};
type State = { kind: 'making' } | { kind: 'done'; url: string } | { kind: 'failed'; why: string };

/**
 * The first frame as the render makes it (1080×1920 PNG at 0.5 s, plan step 4), so what is approved is what gets posted.
 * Made again whenever the edit or style changes; the engine takes about 5 s.
 */
export function RealStill({ engineId, edl, styleId, fallback }: Props) {
  const [state, setState] = useState<State>({ kind: 'making' });
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0);
  const key = JSON.stringify([edl.hook, edl.players, edl.trimIn, styleId]);

  useEffect(() => {
    if (!engineId) return;
    const run = ++latest.current;
    setState({ kind: 'making' });
    engine.renderStill(engineId, edl, styleId).then(
      (url) => run === latest.current && setState({ kind: 'done', url }),
      (e: unknown) => run === latest.current && setState({ kind: 'failed', why: e instanceof Error ? e.message : String(e) }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` covers what the frame shows
  }, [engineId, key, attempt]);

  if (!engineId) return <>{fallback}<p className="small muted">No upload on this Mac, so the real frame cannot be made.</p></>;
  return (
    <div className="stack" style={{ gap: 8, width: '100%', alignItems: 'center' }}>
      {state.kind === 'done' ? <img src={state.url} alt="Rendered first frame, 1080 × 1920" style={{ width: '100%', aspectRatio: '9 / 16', borderRadius: 8, display: 'block' }} /> : fallback}
      {state.kind === 'making' && <p className="small muted">Making the real frame (about 5 s)…</p>}
      {state.kind === 'failed' && (
        <>
          <Banner tone="error" role="alert">{state.why}</Banner>
          <Button variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)} icon={<Icon name="redo" />}>Try again</Button>
        </>
      )}
    </div>
  );
}
