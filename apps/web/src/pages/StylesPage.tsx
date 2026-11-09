import { fixtureEdl, type StyleId } from '@mr/contracts';
import { Card } from '../components/ui';
import { PhonePreview } from '../features/preview/PhonePreview';
import { STYLE_TOKENS } from '../features/preview/styles';

/** A frame in each reference reel where a question is on screen (local file samples/ref-<style>.mp4, not in git). */
const REF_TIME: Record<StyleId, number> = { blue: 9, black: 15 };

export function StylesPage() {
  return (
    <div className="stack">
      <h1>Styles</h1>
      <p className="muted small">Locked templates. The AI only fills the slots (hook text, captions, who spoke, right/wrong); fonts, sizes, positions and colours never change. Measured from the reference reels: Blue = DVV3D81DHUB, Black = DV1bJFyjDOt.</p>
      <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
        {(Object.keys(STYLE_TOKENS) as StyleId[]).map((id) => {
          const s = STYLE_TOKENS[id];
          return (
            <Card key={id} className="stack" style={{ width: 420, maxWidth: '100%' }}>
              <h2>{s.name}</h2>
              <div className="row" style={{ flexWrap: 'nowrap', gap: 8 }}>
                <PhonePreview src={`/samples/ref-${id}.mp4`} edl={fixtureEdl} styleId={id} time={6} videoTime={REF_TIME[id]} width="50%" />
                <PhonePreview edl={fixtureEdl} styleId={id} time={13} width="50%" />
              </div>
              <div className="small muted">Left: our overlay over the reference reel (its own text shows underneath) · right: correct answer</div>
              <div className="label">Text</div>
              <div className="small">White Montserrat with a {s.stroke === '#000000' ? 'black' : 'navy'} outline · names {s.names.layout === 'stacked' ? 'on two lines (name, role)' : 'on one line (name + role)'} · question {s.question.treatment === 'box' ? `in ${s.question.boxBg} boxes` : 'as outlined text'}</div>
              <div className="label">Hook palette</div>
              <div className="row">{s.hookBg.map((c) => <span key={c} title={c} style={{ width: 26, height: 26, borderRadius: 8, background: c, border: '1px solid var(--line)' }} />)}</div>
              <div className="label">Answer colours</div>
              <div className="row small">
                <span className="pill" style={{ background: s.answer.correct, color: '#000' }}>correct</span>
                <span className="pill" style={{ background: s.answer.wrong, color: '#fff' }}>wrong</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
