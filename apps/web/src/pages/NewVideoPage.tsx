import { fixtureEdl, type StyleId } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Banner, Button, Card, Chip, Icon, SectionLabel } from '../components/ui';
import { useCurrentUser, useData } from '../data/DataProvider';
import { PhonePreview } from '../features/preview/PhonePreview';
import { STYLE_TOKENS } from '../features/preview/styles';
import { analyzeBody } from '../data/analyzeBody';
import { engine } from '../data/engine';
import { readDuration } from '../lib/media';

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
    <div className="stack" style={{ maxWidth: 900, gap: 24 }}>
      <div className="page-head">
        <h1>Drop a raw 1v1 video</h1>
      </div>
      <Card className="stack">
        <SectionLabel htmlFor="file">Raw full game</SectionLabel>
        <label htmlFor="file" className="drop-zone">
          <Icon name="upload" size={28} />
          {file ? `${file.name} · ${(file.size / 1e6).toFixed(1)} MB` : engineOk ? 'Click to choose the video. It is saved on this Mac and the AI analyses it' : 'Click to choose the video. It plays in every step (AI engine not running, so captions are typed by hand; gone after a refresh)'}
          <input id="file" type="file" accept="video/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <SectionLabel htmlFor="episode">Episode / players</SectionLabel>
        <input id="episode" className="field" value={episode} onChange={(e) => setEpisode(e.target.value)} placeholder="e.g. Dr Ash vs Dr Murshid (names go on screen)" />
      </Card>
      <Card className="stack">
        <h2>Style</h2>
        <div className="row" style={{ alignItems: 'stretch' }}>
          {(Object.keys(STYLE_TOKENS) as StyleId[]).map((id) => (
            <Chip
              key={id}
              className="style-choice"
              selected={style === id}
              onClick={() => setStyle(id)}
              label={
                <span className="stack" style={{ gap: 8, alignItems: 'center' }}>
                  <PhonePreview edl={fixtureEdl} styleId={id} time={13} width={170} />
                  {STYLE_TOKENS[id].name}
                </span>
              }
              sub={style === id ? 'current choice' : 'locked template'}
            />
          ))}
        </div>
      </Card>
      <div className="row">
        <Button onClick={start} disabled={!file && !episode.trim()} loading={busy}>{busy ? 'Uploading…' : engineOk ? 'Start · AI analyses the video' : 'Start'}</Button>
        <span className="small muted">{engineOk === null ? 'Checking the AI engine…' : engineOk ? 'AI engine: running on this Mac' : 'AI engine: off (run pnpm dev in web-editor)'}</span>
      </div>
      {error && <Banner tone="error" role="alert">{error}</Banner>}
    </div>
  );
}
