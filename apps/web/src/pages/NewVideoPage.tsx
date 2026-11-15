import { fixtureEdl, type StyleId } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Banner, Button, Card, CardHeader, Icon, Stepper, StatusChip } from '../components/ui';
import { useCurrentUser, useData } from '../data/DataProvider';
import { PhonePreview } from '../features/preview/PhonePreview';
import { STYLE_TOKENS } from '../features/preview/styles';
import { analyzeBody } from '../data/analyzeBody';
import { engine } from '../data/engine';
import { readDuration } from '../lib/media';

const STYLE_NOTE: Record<StyleId, string> = {
  blue: 'One-line names, big scores, bold question on indigo boxes.',
  black: 'Two-line names with role, small scores, outlined question.',
};

export function NewVideoPage() {
  const data = useData();
  const { user } = useCurrentUser();
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [episode, setEpisode] = useState('');
  const [style, setStyle] = useState<StyleId>('blue');
  const [busy, setBusy] = useState(false);
  const [engineOk, setEngineOk] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    engine.available().then(setEngineOk);
  }, []);

  const start = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    const ep = episode.trim() || file?.name || '';
    try {
      if (file && engineOk) {
        // AI path: the file goes to the local engine (saved under web-editor/.data), which transcribes and analyses it.
        const { id, src } = await engine.upload(file);
        const durationS = await readDuration(src);
        const v = await data.createVideo({ episode: ep, styleId: style, by: user, src, durationS, engineId: id });
        await engine.analyze(id, await analyzeBody(data, ep));
        nav(`/videos/${v.videoId}/upload`);
        return;
      }
      const src = file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : undefined;
      const durationS = src ? await readDuration(src) : undefined;
      const v = await data.createVideo({ episode: ep, styleId: style, by: user, src, durationS });
      nav(`/videos/${v.videoId}/hook`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Drop a raw 1v1 video</h1>
      <Stepper
        items={[
          { id: 'upload', label: 'Upload', state: 'active' },
          { id: 'hook', label: 'Hook', state: 'todo' },
          { id: 'first-frame', label: 'First frame', state: 'todo' },
          { id: 'edit', label: 'Edit', state: 'todo' },
          { id: 'schedule', label: 'Schedule', state: 'todo' },
        ]}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 520px)', gap: 24, alignItems: 'start' }}>
        <div className="stack" style={{ gap: 16, minWidth: 0 }}>
          <Card>
            <CardHeader title="Video" right={file ? <StatusChip tone="success" icon="check">Selected</StatusChip> : undefined} />
            <label htmlFor="file" className="lab">Raw full game</label>
            <label htmlFor="file" className="drop">
              <span className="tile"><Icon name="upload" size={24} /></span>
              <span className="b6">{file ? file.name : 'Click to choose the video'}</span>
              <span className="small muted">
                {file
                  ? `${(file.size / 1e6).toFixed(1)} MB`
                  : engineOk
                    ? 'Click to choose the video. It is saved on this Mac and the AI analyses it'
                    : 'Click to choose the video. It plays in every step (AI engine not running, so captions are typed by hand; gone after a refresh)'}
              </span>
              <input id="file" type="file" accept="video/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
          </Card>
          <Card>
            <CardHeader title="Players" right={<StatusChip>Optional</StatusChip>} />
            <div className="field-wrap">
              <label htmlFor="episode">Episode / players</label>
              <input id="episode" className="field" value={episode} onChange={(e) => setEpisode(e.target.value)} placeholder="e.g. Dr Ash vs Dr Murshid (names go on screen)" />
            </div>
          </Card>
        </div>
        <Card>
          <CardHeader title="Style" right={<span className="cap muted">Choose one</span>} />
          {(Object.keys(STYLE_TOKENS) as StyleId[]).map((id) => (
            <button key={id} type="button" className="stc" aria-pressed={style === id} onClick={() => setStyle(id)}>
              <PhonePreview edl={fixtureEdl} styleId={id} time={13} width={108} />
              <span className="stack" style={{ gap: 8, flex: 1 }}>
                <span className="row sb nowrap">
                  <span style={{ fontSize: 16, fontWeight: 500 }}>{STYLE_TOKENS[id].name}</span>
                  {style === id && <StatusChip tone="info" icon="check">Current choice</StatusChip>}
                </span>
                <span className="small muted">{STYLE_NOTE[id]}</span>
              </span>
            </button>
          ))}
          <hr className="hr" />
          <div className="row nowrap">
            <Button variant="ghost" onClick={() => nav('/')}>Cancel</Button>
            <span className="sp" />
            <Button onClick={start} disabled={!file && !episode.trim()} loading={busy} icon={<Icon name="spark" />}>{busy ? 'Uploading…' : engineOk ? 'Start analysis' : 'Start'}</Button>
          </div>
          <span className="hint">{engineOk === null ? 'Checking the AI engine…' : engineOk ? 'AI engine: running on this Mac' : 'AI engine: off (run pnpm dev in web-editor)'}</span>
          {error && <Banner tone="error" role="alert">{error}</Banner>}
        </Card>
      </div>
    </div>
  );
}
