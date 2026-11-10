import type { Caption, Edl, Question } from '@mr/contracts';
import { Button, Card, Chip } from '../../components/ui';

type Props = { edl: Edl; readOnly: boolean; now: number; onChange(edl: Edl): void };

const num = (v: string) => Math.max(0, Math.round(Number(v) * 10) / 10 || 0);
const timeInput = (label: string, value: number, disabled: boolean, on: (n: number) => void) => (
  <input aria-label={label} className="field" style={{ width: 68, padding: '4px 6px' }} type="number" step="0.1" min={0} value={value} disabled={disabled} onChange={(e) => on(num(e.target.value))} />
);

/**
 * Hand-editing for everything the AI writes on screen. Speech-to-text mishears medical terms
 * (Aamir's concern), so every caption, answer and question can be retyped before approval.
 */
export function CaptionEditor({ edl, readOnly, now, onChange }: Props) {
  const setCaption = (i: number, patch: Partial<Caption>) => onChange({ ...edl, captions: edl.captions.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const setQuestion = (i: number, patch: Partial<Question>) => onChange({ ...edl, questions: edl.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  const at = Math.round(now * 10) / 10;

  return (
    <>
      <Card className="stack" style={{ gap: 10 }}>
        <div className="label">Questions · type them exactly as in the question bank</div>
        {edl.questions.map((q, i) => (
          <div key={i} className="row small" style={{ gap: 6 }}>
            <strong>{q.number}.</strong>
            <input aria-label={`Question ${i + 1} text`} className="field" style={{ flex: 1, minWidth: 160 }} value={q.text} disabled={readOnly} onChange={(e) => setQuestion(i, { text: e.target.value })} />
            {timeInput(`Question ${i + 1} start`, q.start, readOnly, (n) => setQuestion(i, { start: n }))}
            {timeInput(`Question ${i + 1} end`, q.end, readOnly, (n) => setQuestion(i, { end: n }))}
            {!readOnly && <Button variant="ghost" aria-label={`Remove question ${i + 1}`} onClick={() => onChange({ ...edl, questions: edl.questions.filter((_, j) => j !== i) })}>✕</Button>}
          </div>
        ))}
        {edl.questions.length === 0 && <span className="small muted">No questions yet.</span>}
        {!readOnly && (
          <div>
            <Button variant="ghost" onClick={() => onChange({ ...edl, questions: [...edl.questions, { start: at, end: at + 5, number: Math.max(0, ...edl.questions.map((q) => q.number)) + 1, text: '' }] })}>
              + Add question
            </Button>
          </div>
        )}
      </Card>

      <Card className="stack" style={{ gap: 12 }}>
        <div className="label">Captions · fix the words, who spoke, and right/wrong</div>
        {edl.captions.map((c, i) => (
          <div key={i} className="stack small" style={{ gap: 6, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
            <div className="row" style={{ gap: 6 }}>
              {timeInput(`Caption ${i + 1} start`, c.start, readOnly, (n) => setCaption(i, { start: n }))}
              {timeInput(`Caption ${i + 1} end`, c.end, readOnly, (n) => setCaption(i, { end: n }))}
              <Chip label={c.speaker === 'left' ? '◀ left' : 'right ▶'} onClick={() => !readOnly && setCaption(i, { speaker: c.speaker === 'left' ? 'right' : 'left' })} />
              {!readOnly && <Button variant="ghost" aria-label={`Remove caption ${i + 1}`} onClick={() => onChange({ ...edl, captions: edl.captions.filter((_, j) => j !== i) })}>✕</Button>}
            </div>
            <input aria-label={`Caption ${i + 1} text`} className="field" value={c.text} disabled={readOnly} onChange={(e) => setCaption(i, { text: e.target.value })} placeholder="What they said" />
            {c.answer ? (
              <div className="row" style={{ gap: 6 }}>
                <input aria-label={`Caption ${i + 1} answer`} className="field" style={{ flex: 1, minWidth: 120 }} value={c.answer.text} disabled={readOnly} onChange={(e) => setCaption(i, { answer: { ...c.answer!, text: e.target.value } })} />
                <Chip
                  label={<span style={{ color: c.answer.verdict === 'correct' ? '#1d8c3a' : '#c4271d' }}>{c.answer.verdict === 'correct' ? '✓ correct' : '✗ wrong'}</span>}
                  onClick={() => !readOnly && setCaption(i, { answer: { ...c.answer!, verdict: c.answer!.verdict === 'correct' ? 'wrong' : 'correct' } })}
                />
                {!readOnly && <Button variant="ghost" onClick={() => setCaption(i, { answer: null })}>Not an answer</Button>}
              </div>
            ) : (
              !readOnly && (
                <div>
                  <Button variant="ghost" aria-label={`Make caption ${i + 1} an answer`} onClick={() => setCaption(i, { answer: { text: c.text, verdict: 'wrong' } })}>
                    Mark as answer
                  </Button>
                </div>
              )
            )}
          </div>
        ))}
        {edl.captions.length === 0 && <span className="small muted">No captions yet. Play the video and add one at the playhead.</span>}
        {!readOnly && (
          <div>
            <Button variant="ghost" onClick={() => onChange({ ...edl, captions: [...edl.captions, { start: at, end: at + 3, text: '', speaker: 'left', answer: null }] })}>
              + Add caption
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}
