import { useEffect, useRef, useState } from 'react';
import { Banner, Button, Card, Icon } from '../../components/ui';
import { useData } from '../../data/DataProvider';
import { analyzeBody } from '../../data/analyzeBody';
import { engine, type EngineStatus } from '../../data/engine';
import { PhonePreview } from '../preview/PhonePreview';
import type { StepProps } from './types';

export const POLL_MS = 1500;

const STAGES: { state: EngineStatus['state']; label: string }[] = [
  { state: 'transcribing', label: 'Listening (speech-to-text)' },
  { state: 'watching', label: 'Looking at frames' },
  { state: 'thinking', label: 'Claude writes captions, questions, hooks' },
];

/** Waits for the local engine; on success the video moves to the hook step. */
export function AnalyzingStep({ video, onChange }: StepProps) {
  const data = useData();
  const [status, setStatus] = useState<EngineStatus | null>(null);
  const [netError, setNetError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const started = useRef(Date.now());
  const [, tick] = useState(0);
  const finishing = useRef(false);
  // Keep the latest onChange without restarting the polling loop on every render.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!video.engineId) return;
    let live = true;
    const poll = async () => {
      try {
        const s = await engine.status(video.engineId!);
        if (!live) return;
        setStatus(s);
        setNetError(null);
        if (s.state === 'done' && s.analysis && !finishing.current) {
          finishing.current = true;
          onChangeRef.current(await data.completeAnalysis(video.videoId, s.analysis, s.transcript));
          return;
        }
        if (s.state === 'failed') return;
      } catch (e) {
        if (live) setNetError(e instanceof Error ? e.message : String(e));
      }
      if (live) setTimeout(poll, POLL_MS);
    };
    void poll();
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [data, video.engineId, video.videoId, attempt]);

  const byHand = async () => onChange(await data.continueByHand(video.videoId));
  const retry = async () => {
    if (!video.engineId) return;
    try {
      await engine.analyze(video.engineId, await analyzeBody(data, video.episode));
      setStatus(null);
      started.current = Date.now();
      setAttempt((n) => n + 1);
    } catch (e) {
      setNetError(e instanceof Error ? e.message : String(e));
    }
  };
  const secs = Math.round((Date.now() - started.current) / 1000);
  const failed = status?.state === 'failed';
  const current = STAGES.findIndex((s) => s.state === status?.state);

  return (
    <div className="wizard">
      <Card className="player-card">
        <PhonePreview src={video.src} edl={video.edl!} styleId={video.styleId} />
      </Card>
      <div className="wizard-panels">
        <div className="page-head">
          <h2>AI is watching</h2>
          <p className="muted small" style={{ margin: 0 }}>Runs on this Mac: whisper for speech, then Claude reads the transcript and frames, fixes medical terms and lists every fix. A 2–3 minute game usually takes 1–3 minutes.</p>
        </div>
        <Card className="stack" style={{ gap: 12 }} aria-live="polite">
          {STAGES.map((s, i) => {
            const done = i < current || status?.state === 'done';
            const now = !done && i === current;
            return (
              <div key={s.state} className={`stage ${done ? 'stage-done' : now ? 'stage-now' : 'stage-todo'}`}>
                <span className="stage-dot">{done ? <Icon name="check" size={14} /> : now ? <span className="spinner" aria-hidden="true" style={{ width: 12, height: 12 }} /> : null}</span>
                {s.label}
              </div>
            );
          })}
          <div className="small muted">{status ? status.step : 'Starting…'} · {secs}s</div>
        </Card>
        {failed && <Banner tone="error" role="alert">The AI could not finish: {status?.error}</Banner>}
        {netError && <Banner tone="error" role="alert">Can't reach the AI engine ({netError}). Is it running? (pnpm dev)</Banner>}
        {(failed || netError) && (
          <div className="row">
            <Button onClick={retry}>Try the AI again</Button>
            <Button variant="secondary" onClick={byHand}>Continue by hand</Button>
          </div>
        )}
      </div>
    </div>
  );
}
