import type { Edl } from '@mr/contracts';
import { useEffect, useMemo, useState } from 'react';
import { Banner, Button, Card, CardHeader, Icon, StatusChip, Switch } from '../../components/ui';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import { reviseEdit } from '../../data/reviseApi';
import { AskForChange } from './AskForChange';
import { blankEdl, fakeEditRun, stepDelay } from './fakeEditRun';
import { CaptionEditor } from './CaptionEditor';
import { ExportMp4 } from './ExportMp4';
import { PLAYER_W, type StepProps } from './types';
import { useApprove } from './useApprove';


export function EditStep(props: StepProps) {
  if (!props.video.edl) {
    return (
      <div className="wiz-main">
        <h2>AI edit</h2>
        <p className="muted">The AI is starting the edit. Steps will appear here as it works.</p>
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

  // The new edit replaces the draft; the log says what changed. A failure throws, and the card shows it.
  const askClaude = async (instruction: string) => {
    const r = await reviseEdit({ edl: draft, instruction, durationS: video.durationS ?? draft.trimOut });
    setDraft(r.edl);
    setLog((l) => [...l, `You asked: “${instruction}”`, r.note || 'AI: changed the edit']);
    return { note: r.note };
  };

  return (
    <div className="wiz">
      <Card className="pcard">
        <PhonePreview src={video.src} poster={video.poster} edl={draft} styleId={video.styleId} onTime={setNow} showSafeZone={safe} width={PLAYER_W} />
        <div className="row sb" style={{ width: '100%' }}>
          <span className="label">Live preview</span>
          <span className="locked-chip">{STYLE_TOKENS[video.styleId].name} style</span>
        </div>
      </Card>
      <div className="wiz-main">
        <h2 className="sr-only">AI edit</h2>
        <Card>
          <CardHeader title="What the AI did" right={running ? <StatusChip tone="info" spinner>Working…</StatusChip> : <StatusChip tone="info" icon="spark">{log.length} steps</StatusChip>} />
          <div className="stack" style={{ gap: 12 }} aria-live="polite">
            {log.map((l, i) => (
              <div key={i} className="logi"><span className="ck"><Icon name="check" size={14} /></span><span className="small b6">{l}</span></div>
            ))}
          </div>
        </Card>
        {video.corrections && video.corrections.length > 0 && (
          <Card>
            <CardHeader title="Check what the AI fixed" right={<StatusChip tone="success" icon="check">{video.corrections.length} fixed</StatusChip>} />
            <span className="cap muted">Speech-to-text heard → written on screen</span>
            <div className="stack" style={{ gap: 12 }}>
              {video.corrections.map((c, i) => (
                <div key={i} className="corr">
                  {c.at.toFixed(0)}s · <span className="muted">“{c.heard}”</span> → <strong>{c.fixed}</strong>
                </div>
              ))}
            </div>
          </Card>
        )}
        <CaptionEditor edl={draft} readOnly={readOnly} now={now} onChange={setDraft} />
        <Card>
          <CardHeader title="Trim" right={<span className="cap muted tn">Source {video.durationS ? `${video.durationS.toFixed(1)} s` : '—'}</span>} />
          <div className="row">
            <label className="row small" style={{ gap: 8 }}>Start <input className="field field-md" type="number" step="0.1" min={0} value={draft.trimIn} disabled={readOnly} onChange={(e) => setDraft({ ...draft, trimIn: Math.max(0, Number(e.target.value)) })} /></label>
            <label className="row small" style={{ gap: 8 }}>End <input className="field field-md" type="number" step="0.1" min={0} value={draft.trimOut} disabled={readOnly} onChange={(e) => setDraft({ ...draft, trimOut: Math.max(0, Number(e.target.value)) })} /></label>
            <span className="cap muted tn">Kept {Math.max(0, draft.trimOut - draft.trimIn).toFixed(1)} s</span>
          </div>
        </Card>
        {!readOnly && (
          <AskForChange onAsk={askClaude} />
        )}
        <Card>
          <div className="row sb">
            <div className="row" style={{ gap: 12 }}>
              <Icon name="shield" className="muted" />
              <div className="stack" style={{ gap: 0 }}><span className="small b6">Show safe zone</span><span className="cap muted">Shades the areas Instagram covers.</span></div>
            </div>
            <Switch checked={safe} onChange={setSafe} label="Show safe zone" />
          </div>
          <hr className="hr" />
          <div className="row sb">
            <Button variant="secondary" disabled title="Coming in T16" icon={<Icon name="term" />}>Advanced (HyperFrames Studio)</Button>
            <span className="cap muted">Opens HyperFrames Studio</span>
          </div>
        </Card>
        {!readOnly && (
          <div className="wiz-actions">
            {error && <Banner tone="error" role="alert">{error}</Banner>}
            <Button onClick={() => approve({ edl: draft })} disabled={running} loading={busy} icon={<Icon name="check" />}>Approve edit</Button>
          </div>
        )}
        <Card>
          <CardHeader title="Export" right={<span className="cap muted">The reel as a 1080×1920 MP4</span>} />
          <ExportMp4 engineId={video.engineId} videoId={video.videoId} finalDriveId={video.finalDriveId} edl={draft} styleId={video.styleId} />
        </Card>
      </div>
    </div>
  );
}
