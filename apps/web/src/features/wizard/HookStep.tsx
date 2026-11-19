import { findHookConflict, firstFrameTime, hookWordCount, MAX_HOOK_WORDS, screenHooks, type HookSuggestion } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Banner, Button, Card, CardHeader, Icon, StatusChip } from '../../components/ui';
import { useData } from '../../data/DataProvider';
import { rewriteHooks } from '../../data/hookApi';
import { VideoCover } from '../../components/VideoCover';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import { PLAYER_W, type StepProps } from './types';
import { useApprove } from './useApprove';

export function HookStep({ video, readOnly, onDone }: StepProps) {
  const data = useData();
  const [suggestions, setSuggestions] = useState<HookSuggestion[]>([]);
  const [posted, setPosted] = useState<string[] | null>(null);
  const [text, setText] = useState(video.hookText);

  useEffect(() => {
    data.getHookSuggestions(video.videoId).then(setSuggestions);
    data.postedHooks().then(setPosted);
  }, [data, video.videoId]);

  // Claude rewrites: kept on screen until the page is left; picking one fills the hook like any suggestion.
  const [instruction, setInstruction] = useState('');
  const [written, setWritten] = useState<{ text: string; reason: string; problem: string | null }[]>([]);
  const [writing, setWriting] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);
  const context = [video.episode, video.trial?.why, video.contextSummary].filter(Boolean).join('\n');
  const rewrite = async () => {
    setWriting(true);
    setWriteError(null);
    try {
      const used = posted ?? [];
      const hooks = await rewriteHooks({ context, current: text, instruction, used, n: 3 });
      setWritten(screenHooks(hooks, used));
    } catch (e) {
      setWriteError(e instanceof Error ? e.message : String(e));
    } finally {
      setWriting(false);
    }
  };

  const conflict = text.trim() && posted ? findHookConflict(text, posted) : null;
  const words = hookWordCount(text);
  const tooLong = words > MAX_HOOK_WORDS;
  const fromAi = suggestions.some((s) => s.text === text) || written.some((w) => w.text === text);

  const { approve, busy, error } = useApprove(video, onDone);
  const onApprove = () =>
    approve({ hookText: text, hookSource: fromAi ? 'ai' : 'manual', edl: video.edl ? { ...video.edl, hook: { ...video.edl.hook, text } } : undefined });

  const preview = video.edl ? { ...video.edl, hook: { ...video.edl.hook, text } } : null;

  return (
    <div className="wiz">
      {preview && (
        <Card className="pcard">
          <PhonePreview src={video.src} poster={video.poster} edl={preview} styleId={video.styleId} time={firstFrameTime(preview)} width={PLAYER_W} />
          <div className="row sb" style={{ width: '100%' }}>
            <span className="label">Preview at 0.5 s</span>
            <span className="locked-chip">{STYLE_TOKENS[video.styleId].name} style</span>
          </div>
        </Card>
      )}
      {!preview && video.trial && (
        <Card className="pcard">
          <div style={{ width: 220 }}><VideoCover video={video} /></div>
          <div className="stack" style={{ gap: 4, width: '100%' }}>
            <span className="label">Trial reel · {video.trial.tier}</span>
            <span className="cap muted">
              Reuses {video.trial.permalink ? <a href={video.trial.permalink} target="_blank" rel="noreferrer">{video.trial.reelCode}</a> : video.trial.reelCode}. Only the hook changes.
            </span>
          </div>
        </Card>
      )}
      <div className="wiz-main" style={preview || video.trial ? undefined : { gridColumn: '1 / -1', maxWidth: 860 }}>
        <h2 className="sr-only">Pick the hook</h2>
        {(video.contextSummary || video.transcript?.length) && (
          <Card>
            <CardHeader title="Context summary" right={<StatusChip tone="info" icon="spark">From the AI</StatusChip>} />
            <span className="cap muted">What the AI understood · read this before picking</span>
            {video.contextSummary && <p>{video.contextSummary}</p>}
          </Card>
        )}
        {video.transcript && video.transcript.length > 0 && (
          <Card>
            <CardHeader title="Transcript" right={<StatusChip icon="doc">{video.transcript.length} lines</StatusChip>} />
            <span className="cap muted">As heard, before the AI fixed medical terms</span>
            <div className="stack transcript" style={{ gap: 12 }}>
              {video.transcript.map((l, i) => (
                <div key={i} className="t-line"><span className="at">{l.start.toFixed(0)}s</span><span>{l.text}</span></div>
              ))}
            </div>
          </Card>
        )}
        <Card>
          <CardHeader title="Suggested hooks" right={<span className="cap muted">The first 3 seconds · no medical question, no spoiler, max {MAX_HOOK_WORDS} words</span>} />
          {suggestions.map((s) => (
            <button key={s.rank} type="button" className="hkc" aria-pressed={text === s.text} disabled={readOnly} onClick={() => setText(s.text)}>
              <span className="row sb">
                <StatusChip>Option {s.rank}</StatusChip>
                <span className="cap muted">{hookWordCount(s.text)} words</span>
              </span>
              <span className="q">{s.text}</span>
              <span className="row g8 small muted nowrap" style={{ alignItems: 'flex-start' }}><Icon name="spark" size={16} style={{ marginTop: 1, flex: 'none' }} /><span>{s.reason}</span></span>
              {s.retention3s !== undefined && <span className="ev">Similar hooks: 3 s retention {s.retention3s.toFixed(0)}%</span>}
              {s.problem && <span className="ev" style={{ color: 'var(--warn-ink)', background: 'var(--warn-bg)' }}><Icon name="alert" size={14} style={{ verticalAlign: -2 }} /> {s.problem}</span>}
            </button>
          ))}
        </Card>
        {video.trial && (
          <Card>
            <CardHeader title="Why this reel" right={<StatusChip tone="info" icon="spark">Weekly plan</StatusChip>} />
            <p className="small">{video.trial.why}</p>
          </Card>
        )}
        {!readOnly && (
          <Card>
            <CardHeader title="Rewrite with Claude" right={<span className="cap muted">Takes 10 to 30 seconds</span>} />
            <div className="field-wrap">
              <label htmlFor="hook-instruction">What should change? (optional)</label>
              <input id="hook-instruction" className="field" value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="e.g. more tension, open with F3 vs F3" />
            </div>
            <div className="row">
              <Button variant="secondary" onClick={rewrite} loading={writing} disabled={!posted} icon={<Icon name="spark" />}>Rewrite with Claude</Button>
            </div>
            {writeError && <Banner tone="error" role="alert">{writeError}</Banner>}
            {written.map((w, i) => (
              <button key={`${i}-${w.text}`} type="button" className="hkc" aria-pressed={text === w.text} onClick={() => setText(w.text)}>
                <span className="row sb">
                  <StatusChip tone="info" icon="spark">Claude {i + 1}</StatusChip>
                  <span className="cap muted">{hookWordCount(w.text)} words</span>
                </span>
                <span className="q">{w.text}</span>
                <span className="small muted">{w.reason}</span>
                {w.problem && <span className="ev" style={{ color: 'var(--warn-ink)', background: 'var(--warn-bg)' }}><Icon name="alert" size={14} style={{ verticalAlign: -2 }} /> {w.problem}</span>}
              </button>
            ))}
          </Card>
        )}
        <Card>
          <CardHeader title="Your own hook" right={<span className="cap muted tn">{words} / {MAX_HOOK_WORDS} words</span>} />
          <div className="field-wrap">
            <label htmlFor="own-hook">Type a hook</label>
            <input id="own-hook" aria-label="Your own hook" className="field" value={text} disabled={readOnly} onChange={(e) => setText(e.target.value)} placeholder="Type a hook…" aria-invalid={!!conflict || tooLong || undefined} />
          </div>
          {conflict && <Banner tone="warn" role="alert" title="This hook repeats a posted one">Already posted: “{conflict.with}” ({conflict.kind === 'exact' ? 'same hook' : '4+ words in a row match'}). Pick something new.</Banner>}
          {tooLong && <Banner tone="warn" role="alert" title="Too many words">Max {MAX_HOOK_WORDS} words. This one has {words}.</Banner>}
        </Card>
        {!readOnly && (
          <div className="wiz-actions">
            {!posted && <span className="small muted">Checking past hooks…</span>}
            {error && <Banner tone="error" role="alert">{error}</Banner>}
            <Button onClick={onApprove} disabled={!posted || !text.trim() || !!conflict || tooLong} loading={busy} icon={<Icon name="check" />}>Approve hook</Button>
          </div>
        )}
      </div>
    </div>
  );
}
