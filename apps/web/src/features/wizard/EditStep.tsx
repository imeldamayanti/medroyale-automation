import type { Caption, Edl } from '@mr/contracts';
import { useEffect, useMemo, useState } from 'react';
import { Button, Card, Chip } from '../../components/ui';
import { useCurrentUser, useData } from '../../data/DataProvider';
import { PhonePreview } from '../preview/PhonePreview';
import { blankEdl, fakeEditRun } from './fakeEditRun';
import type { StepProps } from './types';

export const EDIT_STEP_MS = 700;

export function EditStep({ video, readOnly, onDone }: StepProps) {
  const data = useData();
  const { user } = useCurrentUser();
  const source = video.edl!;
  const steps = useMemo(() => fakeEditRun(source), [source]);
  const alreadyDone = video.status !== 'editing';
  const [done, setDone] = useState(alreadyDone ? steps.length : 0);
  const [draft, setDraft] = useState<Edl>(() => (alreadyDone ? source : blankEdl(source)));
  const [log, setLog] = useState<string[]>(() => (alreadyDone ? steps.map((s) => s.label) : []));
  const [ask, setAsk] = useState('');

  useEffect(() => {
    if (done >= steps.length) return;
    const id = setTimeout(() => {
      setDraft((d) => steps[done]!.apply(d));
      setLog((l) => [...l, steps[done]!.label]);
      setDone((n) => n + 1);
    }, EDIT_STEP_MS);
    return () => clearTimeout(id);
  }, [done, steps]);

  const running = done < steps.length;
  const setCaption = (i: number, patch: Partial<Caption>) =>
    setDraft((d) => ({ ...d, captions: d.captions.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));

  const approve = async () => {
    if (!user) return;
    await data.updateVideo(video.videoId, { edl: draft });
    onDone(await data.approve(video.videoId, user));
  };

  return (
    <div className="wizard">
      <PhonePreview src={video.src} poster={video.poster} edl={draft} styleId={video.styleId} />
      <div className="stack">
        <h2>AI edit</h2>
        <Card className="stack" style={{ gap: 6 }}>
          <div className="label">What the AI is doing {running && '· working…'}</div>
          <ol className="small" style={{ margin: 0, paddingLeft: 18 }} aria-live="polite">
            {log.map((l, i) => <li key={i}>{l}</li>)}
          </ol>
        </Card>
        <Card className="stack" style={{ gap: 10 }}>
          <div className="label">Captions · fix who spoke and right/wrong</div>
          {draft.captions.map((c, i) => (
            <div key={i} className="row small" style={{ justifyContent: 'space-between' }}>
              <span>{c.start.toFixed(0)}s · {c.text}</span>
              <span className="row" style={{ gap: 6 }}>
                <Chip label={c.speaker === 'left' ? '◀ left' : 'right ▶'} onClick={() => !readOnly && setCaption(i, { speaker: c.speaker === 'left' ? 'right' : 'left' })} />
                {c.answer && (
                  <Chip
                    label={<span style={{ color: c.answer.verdict === 'correct' ? '#1d8c3a' : '#c4271d' }}>{c.answer.verdict === 'correct' ? '✓ correct' : '✗ wrong'}</span>}
                    onClick={() => !readOnly && setCaption(i, { answer: { ...c.answer!, verdict: c.answer!.verdict === 'correct' ? 'wrong' : 'correct' } })}
                  />
                )}
              </span>
            </div>
          ))}
          {draft.captions.length === 0 && <span className="small muted">Captions appear as the AI adds them.</span>}
        </Card>
        <Card className="row">
          <label className="small">Start <input className="field" style={{ width: 90 }} type="number" step="0.1" min={0} value={draft.trimIn} disabled={readOnly} onChange={(e) => setDraft({ ...draft, trimIn: Math.max(0, Number(e.target.value)) })} /></label>
          <label className="small">End <input className="field" style={{ width: 90 }} type="number" step="0.1" min={0} value={draft.trimOut} disabled={readOnly} onChange={(e) => setDraft({ ...draft, trimOut: Math.max(0, Number(e.target.value)) })} /></label>
          <Button variant="ghost" disabled title="Coming in T16">Advanced (HyperFrames Studio)</Button>
        </Card>
        {!readOnly && (
          <>
            <Card className="row">
              <input className="field" style={{ flex: 1, minWidth: 180 }} aria-label="Ask for a change" placeholder="Ask for a change, e.g. start at 10 s" value={ask} onChange={(e) => setAsk(e.target.value)} />
              <Button variant="ghost" disabled={!ask.trim()} onClick={() => { setLog((l) => [...l, `You asked: “${ask.trim()}”`, 'AI: noted (mock; real edits arrive in T16)']); setAsk(''); }}>Send</Button>
            </Card>
            <div className="row"><Button onClick={approve} disabled={running}>Approve edit</Button></div>
          </>
        )}
      </div>
    </div>
  );
}
