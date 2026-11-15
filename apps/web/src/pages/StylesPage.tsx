import { fixtureEdl, type StyleId } from '@mr/contracts';
import { Card, CardHeader, Icon, SectionLabel, StatusChip } from '../components/ui';
import { PhonePreview } from '../features/preview/PhonePreview';
import { STYLE_TOKENS } from '../features/preview/styles';

/** A frame in each reference reel where a question is on screen (local file samples/ref-<style>.mp4, not in git). */
const REF_TIME: Record<StyleId, number> = { blue: 9, black: 15 };
const REEL: Record<StyleId, string> = { blue: 'DVV3D81DHUB', black: 'DV1bJFyjDOt' };

export function StylesPage() {
  const ids = Object.keys(STYLE_TOKENS) as StyleId[];
  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Styles</h1>
      <div className="page-head">
        <h2>Styles</h2>
        <StatusChip tone="info" icon="lock">Locked templates</StatusChip>
        <span className="sp" />
        <span className="small muted">Locked templates. The AI only fills the slots (hook text, captions, who spoke, right/wrong); fonts, sizes, positions and colours never change.</span>
      </div>
      <div className="grid-2">
        {ids.map((id) => {
          const s = STYLE_TOKENS[id];
          return (
            <Card key={id}>
              <CardHeader title={s.name} right={<span className="locked-chip">Reel {REEL[id]}</span>} />
              <div className="row nowrap" style={{ alignItems: 'flex-start', gap: 20 }}>
                <PhonePreview edl={fixtureEdl} styleId={id} time={13} width={252} />
                <div className="stack grow" style={{ gap: 16 }}>
                  <div className="stack" style={{ gap: 8 }}>
                    <span className="lab">Hook palette</span>
                    <div className="row" style={{ gap: 8 }}>{s.hookBg.map((c) => <span key={c} className="swatch sw-lg" title={c} style={{ background: c }} />)}</div>
                  </div>
                  <div className="stack" style={{ gap: 8 }}>
                    <span className="lab">Answer colours</span>
                    <div className="row" style={{ gap: 8 }}>
                      <StatusChip tone="success" icon="check-circle">correct</StatusChip>
                      <StatusChip tone="danger" icon="x-circle">wrong</StatusChip>
                    </div>
                    <span className="cap muted">On screen: {s.answer.correct} / {s.answer.wrong}</span>
                  </div>
                  <hr className="hr" />
                  <div className="stack" style={{ gap: 8 }}>
                    <SectionLabel>Locked</SectionLabel>
                    <div className="row" style={{ gap: 8 }}>
                      <span className="locked-chip">Montserrat</span>
                      <span className="locked-chip">Outline {s.stroke}</span>
                      <span className="locked-chip">{s.question.treatment === 'box' ? `Boxes ${s.question.boxBg}` : 'No question box'}</span>
                      <span className="locked-chip">Names {s.names.xLeft} / {s.names.xRight}%</span>
                      <span className="locked-chip">{s.names.layout === 'stacked' ? 'Name and role on two lines' : 'Name and role on one line'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHeader title="Our frame vs the reference reel" right={<StatusChip tone="info" icon="info">Our overlay over the reference reel</StatusChip>} />
        <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
          {ids.map((id) => (
            <div key={id} className="row nowrap" style={{ alignItems: 'flex-start', gap: 16 }}>
              <div className="stack" style={{ gap: 8 }}>
                <span className="label">{STYLE_TOKENS[id].name} · ours</span>
                <PhonePreview edl={fixtureEdl} styleId={id} time={13} width={216} />
              </div>
              <div className="stack" style={{ gap: 8 }}>
                <span className="label">{STYLE_TOKENS[id].name} · over the reference</span>
                <PhonePreview src={`/samples/ref-${id}.mp4`} edl={fixtureEdl} styleId={id} time={6} videoTime={REF_TIME[id]} width={216} />
              </div>
            </div>
          ))}
        </div>
        <div className="row g8 muted cap"><Icon name="info" size={16} /><span>The reference reel's own text shows underneath our overlay. Copy the reference reels to <code>public/samples</code> to compare real frames.</span></div>
      </Card>
    </div>
  );
}
