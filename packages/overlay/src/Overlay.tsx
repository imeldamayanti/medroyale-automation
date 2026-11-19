import { overlayAt, type Edl, type StyleId } from '@mr/contracts';
import type { CSSProperties, ReactNode } from 'react';
import { fitSize, inkOn, outlineShadow, STYLE_TOKENS, type StyleTokens } from './styles';

/** White text with a round outside outline, like CapCut's outline text. */
function outlined(s: StyleTokens, size: number, weight: number, strokeW: number, color = s.ink): CSSProperties {
  return {
    fontFamily: s.font,
    fontWeight: weight,
    fontSize: `${size}cqw`,
    lineHeight: 1.12,
    color,
    textShadow: outlineShadow(strokeW, s.stroke),
  };
}

/**
 * Absolutely placed text block. `size` sets the block's own font size so the line box (strut) matches
 * the text inside; otherwise the page's 15px/1.5 line height spreads multi-line captions apart.
 */
function Abs({ top, x, inset, width, size, nowrap, children, testId, align = 'center' }: { top: number; x?: number; inset?: { left: number; right: number }; width?: number; size: number; nowrap?: boolean; children: ReactNode; testId?: string; align?: 'center' | 'left' | 'right' }) {
  const style: CSSProperties = { position: 'absolute', top: `${top}%`, textAlign: 'center', fontSize: `${size}cqw`, lineHeight: 1.12, whiteSpace: nowrap ? 'nowrap' : 'normal' };
  if (x === undefined) Object.assign(style, { left: `${inset?.left ?? 5}%`, right: `${inset?.right ?? 5}%` });
  else Object.assign(style, { left: `${x}%`, transform: 'translateX(-50%)', width: width ? `${width}cqw` : undefined });
  if (align !== 'center') Object.assign(style, { textAlign: align });
  return <div data-testid={testId} style={style}>{children}</div>;
}

function splitAround(text: string, word: string): [string, string] {
  const i = text.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return [text, ''];
  return [text.slice(0, i), text.slice(i + word.length)];
}

/** `hideSfxHint` drops the editor-only "♪ ting" label: in the exported MP4 the sound itself is mixed in. */
export function Overlay({ edl, styleId, t, hookColorIndex, hideSfxHint }: { edl: Edl; styleId: StyleId; t: number; hookColorIndex?: number; hideSfxHint?: boolean }) {
  const s = STYLE_TOKENS[styleId];
  const o = overlayAt(edl, t);
  const hookBg = s.hookBg[hookColorIndex ?? edl.hook.colorIndex] ?? s.hookBg[0]!;
  const ting = !hideSfxHint && edl.sfx.find((x) => x.kind === 'correct' && t >= x.t && t < x.t + 0.6);
  const answer = o.caption?.answer ?? null;
  const [before, after] = o.caption && answer ? splitAround(o.caption.text, answer.text) : [o.caption?.text ?? '', ''];

  const answerEl = answer && (
    <span data-verdict={answer.verdict} data-place={o.placement} style={outlined(s, s.answer.size, 800, s.speech.strokeW, answer.verdict === 'correct' ? s.answer.correct : s.answer.wrong)}>
      {answer.text}
    </span>
  );
  const nameBlock = (side: 'left' | 'right') => {
    const name = edl.players[side];
    const role = side === 'left' ? edl.players.leftRole : edl.players.rightRole;
    if (!name) return null;
    const longest = s.names.layout === 'stacked' ? [name, role ?? ''].sort((a, b) => b.length - a.length)[0]! : role ? `${name} ${role}` : name;
    const st = outlined(s, fitSize(longest, s.names.size, s.names.maxWidth), s.names.weight, s.names.strokeW);
    return (
      <div data-testid={`name-${side}`}>
        {s.names.layout === 'stacked' ? (
          <>
            <div data-line style={st}>{name}</div>
            {role && <div data-line style={st}>{role}</div>}
          </>
        ) : (
          <div data-line style={st}>{role ? `${name} ${role}` : name}</div>
        )}
      </div>
    );
  };
  const hasPlayers = !!(edl.players.left || edl.players.right);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Name and score are one column, so the score always sits right under the name (no gap when the role line is missing). */}
      {hasPlayers &&
        (['left', 'right'] as const).map((side) => (
          <Abs key={side} top={s.names.top} x={side === 'left' ? s.names.xLeft : s.names.xRight} size={s.names.size} nowrap testId={`player-${side}`}>
            {nameBlock(side)}
            <div data-testid={`score-${side}`} style={{ marginTop: `${s.score.gap}cqw`, fontSize: `${s.score.size}cqw`, lineHeight: 1.12 }}>
              <span style={outlined(s, s.score.size, s.score.weight, s.score.strokeW)}>{o.score[side]}</span>
            </div>
          </Abs>
        ))}

      {o.hookVisible && edl.hook.text && (
        <div style={{ position: 'absolute', top: `${edl.hook.top ?? s.hook.top}%`, left: `${s.hook.left}%`, right: `${s.hook.right}%`, ...(edl.hook.height ? { height: `${edl.hook.height}%`, boxSizing: 'border-box' as const, display: 'flex', alignItems: 'center', justifyContent: 'center' } : {}), background: hookBg, color: inkOn(hookBg), borderRadius: '2cqw', padding: '1.6cqw 2cqw', textAlign: 'center', fontFamily: s.font, fontWeight: 800, fontSize: `${edl.hook.size ?? s.hook.size}cqw`, lineHeight: 1.15 }}>
          {edl.hook.text}
        </div>
      )}

      {ting && (
        <div style={{ position: 'absolute', top: '52%', left: 0, right: 0, textAlign: 'center', ...outlined(s, 3.4, 800, 0.4, s.answer.correct) }}>♪ ting</div>
      )}

      {o.question && (
        <Abs top={s.question.top} inset={{ left: s.question.left, right: s.question.right }} size={s.question.size}>
          <span
            data-testid="question"
            data-treatment={s.question.treatment}
            style={
              s.question.treatment === 'box'
                ? { fontFamily: s.font, fontWeight: s.question.weight, fontSize: `${s.question.size}cqw`, lineHeight: 1.45, color: s.ink, background: s.question.boxBg, borderRadius: '1.4cqw', padding: '0.4cqw 1.6cqw', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }
                : outlined(s, s.question.size, s.question.weight, s.question.strokeW)
            }
          >
            {o.question.number}. {o.question.text}
          </span>
        </Abs>
      )}

      {o.caption && o.placement && (
        <Abs
          top={s.speech.top}
          x={50}
          width={s.speech.width}
          size={s.speech.size}
          testId="speech"
        >
          <div style={outlined(s, s.speech.size, s.speech.weight, s.speech.strokeW)}>
            {before}
            {answerEl}
            {after}
          </div>
        </Abs>
      )}
    </div>
  );
}
