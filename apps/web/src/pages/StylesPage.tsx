import { fixtureEdl, type StyleId } from '@mr/contracts';
import { Card } from '../components/ui';
import { PhonePreview } from '../features/preview/PhonePreview';
import { STYLE_TOKENS } from '../features/preview/styles';

export function StylesPage() {
  return (
    <div className="stack">
      <h1>Styles</h1>
      <p className="muted small">Locked templates. The AI only fills the slots (hook text, captions, who spoke, right/wrong); fonts, sizes, positions and colours never change. Placeholder look until the example videos arrive.</p>
      <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
        {(Object.keys(STYLE_TOKENS) as StyleId[]).map((id) => {
          const s = STYLE_TOKENS[id];
          return (
            <Card key={id} className="stack" style={{ width: 340, maxWidth: '100%' }}>
              <h2>{s.name}</h2>
              <PhonePreview edl={fixtureEdl} styleId={id} time={13} width="100%" />
              <div className="label">Hook palette</div>
              <div className="row">{s.hookBg.map((c) => <span key={c} title={c} style={{ width: 26, height: 26, borderRadius: 8, background: c, border: '1px solid var(--line)' }} />)}</div>
              <div className="label">Answer colours</div>
              <div className="row small">
                <span className="pill" style={{ background: s.correct, color: '#fff' }}>correct</span>
                <span className="pill" style={{ background: s.wrong, color: '#fff' }}>wrong</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
