import { findHookConflict, hookWordCount, MAX_HOOK_WORDS, type HookSuggestion } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Banner, Button, Card, Chip, Icon, SectionLabel } from '../../components/ui';
import { useData } from '../../data/DataProvider';
import type { StepProps } from './types';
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

  return (
    <div className="wizard-panels" style={{ maxWidth: 860 }}>
      <div className="page-head">
        <h2>Pick the hook</h2>
        <p className="muted small" style={{ margin: 0 }}>The first 3 seconds. Rank contrast + a teasing statement works best; no medical question, no spoiler, max {MAX_HOOK_WORDS} words.</p>
      </div>
      {(video.contextSummary || video.transcript?.length) && (
        <Card className="stack" style={{ gap: 8 }}>
          <SectionLabel>What the AI understood · read this before picking</SectionLabel>
          {video.contextSummary && <p className="small" style={{ margin: 0 }}>{video.contextSummary}</p>}
          {video.transcript && video.transcript.length > 0 && (
            <details>
              <summary className="small muted" style={{ cursor: 'pointer' }}>Transcript as heard ({video.transcript.length} lines, before the AI fixed medical terms)</summary>
              <div className="small transcript">
                {video.transcript.map((l, i) => (
                  <div key={i}><span className="muted">{l.start.toFixed(0)}s</span> {l.text}</div>
                ))}
              </div>
            </details>
          )}
        </Card>
      )}
      <div className="hook-list">
        {suggestions.map((s) => (
          <Chip
            key={s.rank}
            className="hook-option"
            selected={text === s.text}
            disabled={readOnly}
            onClick={() => setText(s.text)}
            label={<strong>{s.text}</strong>}
            sub={
              <>
                {s.reason}
                {s.retention3s !== undefined ? ` · similar hooks: 3 s retention ${s.retention3s.toFixed(0)}%` : ''}
                {s.problem && <span className="hook-problem"><Icon name="alert" size={14} /> {s.problem}</span>}
              </>
            }
          />
        ))}
      </div>
      <Card className="stack" style={{ gap: 8 }}>
        <SectionLabel htmlFor="own-hook">Your own hook</SectionLabel>
        <input id="own-hook" className="field" value={text} disabled={readOnly} onChange={(e) => setText(e.target.value)} placeholder="Type a hook…" aria-invalid={!!conflict || tooLong || undefined} />
        <span className="small muted">{words}/{MAX_HOOK_WORDS} words</span>
        {conflict && <Banner tone="warn" role="alert">Already posted: “{conflict.with}” ({conflict.kind === 'exact' ? 'same hook' : '4+ words in a row match'}). Pick something new.</Banner>}
        {tooLong && <Banner tone="warn" role="alert">Max {MAX_HOOK_WORDS} words. This one has {words}.</Banner>}
      </Card>
      {!readOnly && (
        <div className="row">
          <Button onClick={onApprove} disabled={!posted || !text.trim() || !!conflict || tooLong} loading={busy}>Approve hook</Button>
          {!posted && <span className="small muted">Checking past hooks…</span>}
          {error && <Banner tone="error" role="alert">{error}</Banner>}
        </div>
      )}
    </div>
  );
}
