import { overlayAt, type Edl, type StyleId } from '@mr/contracts';
import { inkOn, STYLE_TOKENS } from './styles';

function splitAround(text: string, word: string): [string, string] {
  const i = text.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return [text, ''];
  return [text.slice(0, i), text.slice(i + word.length)];
}

export function Overlay({ edl, styleId, t, hookColorIndex }: { edl: Edl; styleId: StyleId; t: number; hookColorIndex?: number }) {
  const s = STYLE_TOKENS[styleId];
  const o = overlayAt(edl, t);
  const hookBg = s.hookBg[hookColorIndex ?? edl.hook.colorIndex] ?? s.hookBg[0]!;
  const answer = o.caption?.answer ?? null;
  const ting = edl.sfx.find((x) => x.kind === 'correct' && t >= x.t && t < x.t + 0.6);
  const [before, after] = o.caption && answer ? splitAround(o.caption.text, answer.text) : [o.caption?.text ?? '', ''];
  const answerColor = answer?.verdict === 'correct' ? s.correct : s.wrong;
  const answerEl = answer && (
    <span
      data-verdict={answer.verdict}
      data-place={o.answerPlacement}
      style={{ background: answerColor, color: '#fff', borderRadius: 8, padding: '1px 7px', fontWeight: 800 }}
    >
      {answer.text}
    </span>
  );

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: 'Inter, sans-serif' }}>
      {o.hookVisible && edl.hook.text && (
        <div style={{ position: 'absolute', top: '8%', left: '5.5%', right: '5.5%', background: hookBg, color: inkOn(hookBg), borderRadius: 14, padding: '10px 12px', textAlign: 'center', fontWeight: 800, fontSize: 'clamp(14px, 4.6cqw, 26px)', lineHeight: 1.15 }}>
          {edl.hook.text}
        </div>
      )}
      {!o.hookVisible && (
        <div data-testid="score" style={{ position: 'absolute', top: '6%', left: '50%', transform: 'translateX(-50%)', background: s.nameBg, color: '#fff', borderRadius: 999, padding: '3px 12px', fontWeight: 800, fontSize: 'clamp(12px, 4cqw, 20px)' }}>
          {o.score.left} – {o.score.right}
        </div>
      )}
      {ting && (
        <div style={{ position: 'absolute', top: '14%', left: '50%', transform: 'translateX(-50%)', color: s.correct, fontWeight: 800, fontSize: 13 }}>
          ♪ ting
        </div>
      )}
      {o.caption && (
        <div style={{ position: 'absolute', top: '68%', left: '4%', right: '4%', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 6 }}>
          <div style={{ justifySelf: 'start' }}>{o.answerPlacement === 'left' && answerEl}</div>
          {/* Caption always sits in the centre column; a correct answer goes to the speaker's side column. */}
          {(before.trim() || after.trim() || o.answerPlacement === 'center') ? (
            <div style={{ background: s.captionBg, color: s.captionInk, borderRadius: 10, padding: '5px 10px', fontWeight: 500, fontSize: 'clamp(11px, 3.6cqw, 18px)', textAlign: 'center', maxWidth: '62cqw' }}>
              {before.trim()}
              {o.answerPlacement === 'center' && <> {answerEl} </>}
              {after.trim()}
            </div>
          ) : <div />}
          <div style={{ justifySelf: 'end' }}>{o.answerPlacement === 'right' && answerEl}</div>
        </div>
      )}
      <div style={{ position: 'absolute', bottom: '4%', left: '4%', right: '4%', display: 'flex', justifyContent: 'space-between' }}>
        {(['left', 'right'] as const).map((side) => (
          <span key={side} style={{ background: s.nameBg, color: '#fff', borderRadius: 8, padding: '3px 9px', fontWeight: 800, fontSize: 'clamp(10px, 3.2cqw, 16px)' }}>
            {edl.players[side]}
          </span>
        ))}
      </div>
    </div>
  );
}
