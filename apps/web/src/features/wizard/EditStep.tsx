import type { Edl } from '@mr/contracts';
import { useEffect, useMemo, useState } from 'react';
import { Banner, Button, Card, Chip, SectionLabel } from '../../components/ui';
import { PhonePreview } from '../preview/PhonePreview';
import { blankEdl, fakeEditRun, stepDelay } from './fakeEditRun';
import { CaptionEditor } from './CaptionEditor';
import type { StepProps } from './types';
import { useApprove } from './useApprove';


export function EditStep(props: StepProps) {
  if (!props.video.edl) {
    return (
      <div className="wizard-panels">
        <div className="page-head">
          <h2>AI edit</h2>
          <p className="muted" style={{ margin: 0 }}>The AI is starting the edit. Steps will appear here as it works.</p>
        </div>
      </div>
    );
  }
  return <EditStepInner {...props} source={props.video.edl} />;
}

function EditStepInner({ video, readOnly, onDone, source }: StepProps & { source: Edl }) {
  const steps = useMemo(() => fakeEditRun(source), [source]);
  const alreadyDone = video.status !== 'editing';
  const [done, setDone] = useState(alreadyDone ? steps.length : 0);
  const [draft, setDraft] = useState<Edl>(() => (alreadyDone ? source : blankEdl(source)));
  const [log, setLog] = useState<string[]>(() => (alreadyDone ? steps.map((s) => s.label) : []));
  const [ask, setAsk] = useState('');
  const [now, setNow] = useState(0);
  const [safe, setSafe] = useState(false);

  useEffect(() => {
    if (done >= steps.length) return;
    const id = setTimeout(() => {
      setDraft((d) => steps[done]!.apply(d));
      setLog((l) => [...l, steps[done]!.label]);
      setDone((n) => n + 1);
    }, stepDelay(steps.length));
    return () => clearTimeout(id);
  }, [done, steps]);

  const running = done < steps.length;

  const { approve, busy, error } = useApprove(video, onDone);

  return (
    <div className="wizard">
      <Card className="player-card">
        <PhonePreview src={video.src} poster={video.poster} edl={draft} styleId={video.styleId} onTime={setNow} showSafeZone={safe} />
        <Chip label="Instagram safe zone" sub={safe ? 'shown (approx.)' : 'hidden'} selected={safe} onClick={() => setSafe((x) => !x)} />
      </Card>
      <div className="wizard-panels">
        <div className="page-head">
          <h2>AI edit</h2>
        </div>
        <Card className="stack" style={{ gap: 8 }}>
          <SectionLabel>What the AI is doing {running && '· working…'}</SectionLabel>
          <ol className="log-list" aria-live="polite">
            {log.map((l, i) => <li key={i}>{l}</li>)}
          </ol>
        </Card>
        {video.corrections && video.corrections.length > 0 && (
          <Card className="stack" style={{ gap: 8 }}>
            <SectionLabel>Check what the AI fixed · speech-to-text heard → written on screen</SectionLabel>
            <ul className="log-list">
              {video.corrections.map((c, i) => (
                <li key={i}>
                  {c.at.toFixed(0)}s · <span className="muted">“{c.heard}”</span> → <strong>{c.fixed}</strong>
                </li>
              ))}
            </ul>
          </Card>
        )}
        <CaptionEditor edl={draft} readOnly={readOnly} now={now} onChange={setDraft} />
        <Card className="row">
          <label className="small">Start <input className="field field-md" type="number" step="0.1" min={0} value={draft.trimIn} disabled={readOnly} onChange={(e) => setDraft({ ...draft, trimIn: Math.max(0, Number(e.target.value)) })} /></label>
          <label className="small">End <input className="field field-md" type="number" step="0.1" min={0} value={draft.trimOut} disabled={readOnly} onChange={(e) => setDraft({ ...draft, trimOut: Math.max(0, Number(e.target.value)) })} /></label>
          <Button variant="secondary" disabled title="Coming in T16">Advanced (HyperFrames Studio)</Button>
        </Card>
        {!readOnly && (
          <>
            <Card className="row">
              <input className="field" style={{ flex: 1, minWidth: 180 }} aria-label="Ask for a change" placeholder="Ask for a change, e.g. start at 10 s" value={ask} onChange={(e) => setAsk(e.target.value)} />
              <Button variant="secondary" disabled={!ask.trim()} onClick={() => { setLog((l) => [...l, `You asked: “${ask.trim()}”`, 'AI: noted (mock; real edits arrive in T16)']); setAsk(''); }}>Send</Button>
            </Card>
            <div className="row">
              <Button onClick={() => approve({ edl: draft })} disabled={running} loading={busy}>Approve edit</Button>
              {error && <Banner tone="error" role="alert">{error}</Banner>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
