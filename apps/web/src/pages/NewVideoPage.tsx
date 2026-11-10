import { fixtureEdl, type StyleId } from '@mr/contracts';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Card } from '../components/ui';
import { useCurrentUser, useData } from '../data/DataProvider';
import { PhonePreview } from '../features/preview/PhonePreview';
import { STYLE_TOKENS } from '../features/preview/styles';
import { readDuration } from '../lib/media';

export function NewVideoPage() {
  const data = useData();
  const { user } = useCurrentUser();
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [episode, setEpisode] = useState('');
  const [style, setStyle] = useState<StyleId>('blue');
  const [busy, setBusy] = useState(false);

  const start = async () => {
    if (!user) return;
    setBusy(true);
    const src = file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : undefined;
    const durationS = src ? await readDuration(src) : undefined;
    const v = await data.createVideo({ episode: episode.trim() || file?.name || '', styleId: style, by: user, src, durationS });
    nav(`/videos/${v.videoId}/hook`);
  };

  return (
    <div className="stack" style={{ maxWidth: 900 }}>
      <h1>Drop a raw 1v1 video</h1>
      <Card className="stack">
        <label className="label" htmlFor="file">Raw full game</label>
        <label htmlFor="file" style={{ border: '1.5px dashed var(--line)', borderRadius: 14, padding: 28, textAlign: 'center', cursor: 'pointer' }}>
          {file ? `${file.name} · ${(file.size / 1e6).toFixed(1)} MB` : 'Click to choose the video. It stays on this computer and plays in every step (gone after a refresh)'}
          <input id="file" type="file" accept="video/*" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <label className="label" htmlFor="episode">Episode / players</label>
        <input id="episode" className="field" value={episode} onChange={(e) => setEpisode(e.target.value)} placeholder="e.g. Dr Ash vs Dr Murshid (names go on screen)" />
      </Card>
      <h2>Style</h2>
      <div className="row" style={{ alignItems: 'stretch' }}>
        {(Object.keys(STYLE_TOKENS) as StyleId[]).map((id) => (
          <button key={id} type="button" className="chip" aria-pressed={style === id} onClick={() => setStyle(id)} style={{ padding: 12 }}>
            <PhonePreview edl={fixtureEdl} styleId={id} time={13} width={170} />
            <div style={{ marginTop: 8, fontWeight: 500 }}>{STYLE_TOKENS[id].name}</div>
            <span className="sub">{style === id ? 'current choice' : 'locked template'}</span>
          </button>
        ))}
      </div>
      <div className="row"><Button onClick={start} disabled={busy || (!file && !episode.trim())}>Start · AI suggests hooks</Button></div>
    </div>
  );
}
