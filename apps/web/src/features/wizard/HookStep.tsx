import { findHookConflict, firstFrameTime, hookWordCount, MAX_HOOK_WORDS, type HookSuggestion } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Banner, Button, Card, CardHeader, Icon, StatusChip } from '../../components/ui';
import { useData } from '../../data/DataProvider';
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

  const conflict = text.trim() && posted ? findHookConflict(text, posted) : null;
  const words = hookWordCount(text);
  const tooLong = words > MAX_HOOK_WORDS;
  const fromAi = suggestions.some((s) => s.text === text);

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
      <div className="wiz-main" style={preview ? undefined : { gridColumn: '1 / -1', maxWidth: 860 }}>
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
