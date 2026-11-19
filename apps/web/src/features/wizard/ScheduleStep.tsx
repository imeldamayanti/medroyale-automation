import { findHookConflict, hookWordCount, MAX_HOOK_WORDS, TRIAL_HOOK_BOX } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { useData } from '../../data/DataProvider';
import { Banner, Button, Card, CardHeader, Icon, Segmented, StatusChip } from '../../components/ui';
import { engine } from '../../data/engine';
import { formatPostTime, isoToUkWall, ukWallToIso } from '../../lib/time';
import { ExportMp4 } from './ExportMp4';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import { PLAYER_W, type StepProps } from './types';
import { useApprove } from './useApprove';

export function ScheduleStep({ video, readOnly, onDone }: StepProps) {
  const [when, setWhen] = useState(video.postAtUk);
  const [caption, setCaption] = useState(video.caption);
  const [trial, setTrial] = useState(video.trialStrategy);

  // A trial reel is rendered on this Mac: the reel already on Instagram with the new hook on top.
  // The new hook box has to cover the logo and title baked into that reel, so where it sits can be moved.
  const [hookTop, setHookTop] = useState<number>(TRIAL_HOOK_BOX.top);
  const [hookHeight, setHookHeight] = useState<number>(TRIAL_HOOK_BOX.height);
  const [hookSize, setHookSize] = useState<number>(TRIAL_HOOK_BOX.size);
  // The hook text can still be changed here (the Hook step is locked once approved). Same rules as there: 8 words, never a repeat of a posted hook.
  const data = useData();
  const [hookText, setHookText] = useState(video.hookText);
  const [posted, setPosted] = useState<string[] | null>(null);
  useEffect(() => {
    if (video.trial) data.postedHooks().then(setPosted, () => undefined);
  }, [data, video.trial]);
  // A trial reel is a reel already on Instagram: until someone writes another, its caption is the one to post with.
  useEffect(() => {
    if (!video.trial || video.caption.trim()) return;
    data.listReels().then(
      (reels) => {
        const t = video.trial!;
        const own = reels.find((r) => r.igMediaId === t.reelId || (!!t.reelCode && r.permalink.includes(`/${t.reelCode}`)))?.caption;
        if (own) setCaption((c) => c || own);
      },
      () => undefined,
    );
  }, [data, video.trial, video.caption]);
  const [copied, setCopied] = useState(false);
  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The browser blocked the clipboard: the text is still in the box to copy by hand.
    }
  };
  const hookWords = hookWordCount(hookText);
  const hookConflict = hookText.trim() && posted ? findHookConflict(hookText, posted.filter((p) => p !== video.hookText)) : null;
  const hookProblem = !hookText.trim() ? 'Type a hook first' : hookWords > MAX_HOOK_WORDS ? `Max ${MAX_HOOK_WORDS} words. This one has ${hookWords}.` : hookConflict ? `Repeats a posted hook: “${hookConflict.with}”` : null;
  const renderTrial = video.trial
    ? async () => {
        if (hookProblem) throw new Error(hookProblem);
        const text = hookText.trim();
        if (text !== video.hookText) await data.updateVideo(video.videoId, { hookText: text, hookSource: 'manual' });
        await engine.exportTrial(video.videoId, { reelCode: video.trial!.reelCode, hookText: text, rank: video.trial!.rank, styleId: video.styleId, hookTop, hookHeight, hookSize });
      }
    : undefined;
  // An uploaded video: the final MP4 is made from the approved edit (plan step 7). The engine then sends it to Drive and marks it ready.
  const renderUpload = !video.trial && video.engineId && video.edl ? () => engine.exportReel(video.engineId!, video.edl!, video.styleId) : undefined;
  // Approve starts the render at once (the card below shows its progress); a failure is shown there, from the engine's status.
  const { approve, busy, error } = useApprove(video, (v) => {
    (renderTrial ?? renderUpload)?.().catch(() => undefined);
    onDone(v);
  });

  return (
    <div className="wiz">
      {video.edl && (
        <Card className="pcard">
          <PhonePreview src={video.src} poster={video.poster} edl={video.edl} styleId={video.styleId} width={PLAYER_W} />
          <div className="row sb" style={{ width: '100%' }}>
            <span className="label">Approved edit</span>
            <span className="locked-chip">{STYLE_TOKENS[video.styleId].name} style</span>
          </div>
        </Card>
      )}
      <div className="wiz-main" style={video.edl ? undefined : { gridColumn: '1 / -1', maxWidth: 760 }}>
        <h2 className="sr-only">Schedule the post</h2>
        <Card>
          <CardHeader title="Post time" right={<StatusChip tone="info" icon="spark">AI suggestion</StatusChip>} />
          <p style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500, letterSpacing: '-0.02em' }}>{formatPostTime(when)}</p>
          <p className="small muted">AI suggestion: {formatPostTime(video.postAtUk)}, when @medroyaleuk followers are most online.</p>
          <div className="field-wrap">
            <label htmlFor="when">Post at (UK time)</label>
            <input id="when" type="datetime-local" className="field" value={isoToUkWall(when)} disabled={readOnly} onChange={(e) => { const iso = ukWallToIso(e.target.value); if (iso) setWhen(iso); }} />
          </div>
          <span className="hint"><Icon name="info" size={16} />UK time comes first, WITA (UTC+8) follows.</span>
        </Card>
        <Card>
          <CardHeader title="Caption" right={<span className="cap muted tn">{caption.length} / 2,200</span>} />
          <div className="field-wrap">
            <label htmlFor="caption">Caption</label>
            <textarea id="caption" className="field" rows={8} value={caption} disabled={readOnly} onChange={(e) => setCaption(e.target.value)} />
          </div>
          <div className="row g8">
            <Button variant="secondary" size="sm" icon={<Icon name={copied ? 'check' : 'copy'} size={16} />} onClick={copyCaption} disabled={!caption.trim()}>{copied ? 'Copied' : 'Copy caption'}</Button>
          </div>
        </Card>
        <Card>
          <CardHeader title="Trial reel mode" />
          <div>
            <Segmented<typeof trial>
              label="Trial reel mode"
              value={trial}
              disabled={readOnly}
              onChange={setTrial}
              options={[{ value: 'SS_PERFORMANCE', label: 'SS_PERFORMANCE' }, { value: 'MANUAL', label: 'MANUAL' }]}
            />
          </div>
          <div className="stack small" style={{ gap: 8 }}>
            <div className="row g8 nowrap" style={{ alignItems: 'flex-start' }}><Icon name="check" size={16} style={{ marginTop: 2, color: 'var(--b600)' }} /><span><span className="b6">SS_PERFORMANCE</span> auto-shares if it performs · nobody opens the app.</span></div>
            <div className="row g8 nowrap muted" style={{ alignItems: 'flex-start' }}><Icon name="clock" size={16} style={{ marginTop: 2 }} /><span><span className="b6">MANUAL</span> someone shares it from the app.</span></div>
          </div>
        </Card>
        {renderTrial && (
          <Card>
            <CardHeader title="Hook" right={<span className="cap muted tn">{hookWords} / {MAX_HOOK_WORDS} words</span>} />
            <div className="field-wrap">
              <label htmlFor="trial-hook">Hook text</label>
              <input id="trial-hook" className="field" value={hookText} onChange={(e) => setHookText(e.target.value)} placeholder="Type a hook…" aria-invalid={!!hookProblem || undefined} />
            </div>
            {hookProblem && <Banner tone="warn" role="alert">{hookProblem}</Banner>}
            <p className="small muted">Covers the title already in the video. The small picture is only a guide: press Render again below after a change, and the real reel plays there.</p>
            <div className="row g8" style={{ alignItems: 'flex-start' }}>
              <div aria-hidden style={{ position: 'relative', width: 108, aspectRatio: '9 / 16', flex: 'none', borderRadius: 8, overflow: 'hidden', background: video.poster ? `center / cover url(${video.poster})` : 'var(--n200, #ddd)' }}>
                <div style={{ position: 'absolute', top: `${hookTop}%`, height: `${hookHeight}%`, left: '7.5%', right: '6.5%', borderRadius: 4, background: '#64D2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 3, boxSizing: 'border-box', fontSize: hookSize * 1.08, fontWeight: 800, lineHeight: 1.15, textAlign: 'center', color: '#111', overflow: 'hidden' }}>{hookText}</div>
              </div>
              <div className="stack" style={{ gap: 10, flex: 1 }}>
                <div className="field-wrap">
                  <label htmlFor="hook-size">Text size {hookSize}</label>
                  <input id="hook-size" type="range" min={4} max={12} step={0.5} value={hookSize} onChange={(e) => setHookSize(Number(e.target.value))} />
                </div>
                <div className="field-wrap">
                  <label htmlFor="hook-top">Box starts at {hookTop}% from the top</label>
                  <input id="hook-top" type="range" min={0} max={40} step={1} value={hookTop} onChange={(e) => setHookTop(Number(e.target.value))} />
                </div>
                <div className="field-wrap">
                  <label htmlFor="hook-height">Box is {hookHeight}% tall</label>
                  <input id="hook-height" type="range" min={5} max={40} step={1} value={hookHeight} onChange={(e) => setHookHeight(Number(e.target.value))} />
                </div>
              </div>
            </div>
          </Card>
        )}
        {renderTrial && (
          <Card>
            <CardHeader title="Reel to post" right={<span className="cap muted">The reel with the new hook · 1080×1920 MP4</span>} />
            <ExportMp4 engineId={video.videoId} videoId={video.videoId} finalDriveId={video.finalDriveId} startExport={renderTrial} settingsKey={JSON.stringify([hookText.trim(), hookTop, hookHeight, hookSize])} />
          </Card>
        )}
        {readOnly ? (
          <p className="small muted">Approved{video.scheduleApprovedBy ? ` by ${video.scheduleApprovedBy === 'aamir' ? 'Aamir' : 'Imelda'}` : ''}.</p>
        ) : (
          <div className="wiz-actions">
            {error && <Banner tone="error" role="alert">{error}</Banner>}
            <Button onClick={() => approve({ postAtUk: when, caption, trialStrategy: trial })} loading={busy} icon={<Icon name="check" />}>Approve schedule</Button>
          </div>
        )}
      </div>
    </div>
  );
}
