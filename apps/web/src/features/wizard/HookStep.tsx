import { findHookConflict, hookWordCount, MAX_HOOK_WORDS, type HookSuggestion } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Button, Card } from '../../components/ui';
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
    <div className="stack">
      <h2>Pick the hook</h2>
      <p className="muted small">The first 3 seconds. Rank contrast + a teasing statement works best; no medical question, no spoiler, max {MAX_HOOK_WORDS} words.</p>
      <div className="stack" style={{ gap: 10 }}>
        {suggestions.map((s) => (
          <button key={s.rank} type="button" className="chip" aria-pressed={text === s.text} disabled={readOnly} onClick={() => setText(s.text)} style={{ padding: 14 }}>
            <strong>{s.text}</strong>
            <span className="sub">{s.reason}{s.retention3s !== undefined ? ` · similar hooks: 3 s retention ${s.retention3s.toFixed(0)}%` : ''}</span>
            {s.problem && <span className="sub" style={{ color: 'var(--warn-ink)' }}>⚠ {s.problem}</span>}
          </button>
        ))}
      </div>
      <Card className="stack" style={{ gap: 8 }}>
        <label htmlFor="own-hook" className="label">Your own hook</label>
        <input id="own-hook" className="field" value={text} disabled={readOnly} onChange={(e) => setText(e.target.value)} placeholder="Type a hook…" />
        <span className="small muted">{words}/{MAX_HOOK_WORDS} words</span>
        {conflict && <div className="warn" role="alert">Already posted: “{conflict.with}” ({conflict.kind === 'exact' ? 'same hook' : '4+ words in a row match'}). Pick something new.</div>}
        {tooLong && <div className="warn" role="alert">Max {MAX_HOOK_WORDS} words. This one has {words}.</div>}
      </Card>
      {!readOnly && (
        <div className="row">
          <Button onClick={onApprove} disabled={busy || !posted || !text.trim() || !!conflict || tooLong}>Approve hook</Button>
          {!posted && <span className="small muted">Checking past hooks…</span>}
          {error && <span className="warn" role="alert">{error}</span>}
        </div>
      )}
    </div>
  );
}
