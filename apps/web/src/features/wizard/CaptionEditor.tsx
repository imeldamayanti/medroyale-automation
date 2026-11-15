import type { Caption, Edl, Question } from '@mr/contracts';
import { Button, Card, Chip, EmptyState, Icon, SectionLabel } from '../../components/ui';

type Props = { edl: Edl; readOnly: boolean; now: number; onChange(edl: Edl): void };

const num = (v: string) => Math.max(0, Math.round(Number(v) * 10) / 10 || 0);
const timeInput = (label: string, value: number, disabled: boolean, on: (n: number) => void) => (
  <input aria-label={label} className="field field-sm" type="number" step="0.1" min={0} value={value} disabled={disabled} onChange={(e) => on(num(e.target.value))} />
);
const removeButton = (label: string, on: () => void) => (
  <Button variant="ghost" className="btn-icon" aria-label={label} onClick={on}><Icon name="x" size={18} /></Button>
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
      <Card className="stack" style={{ gap: 12 }}>
        <SectionLabel>Questions · type them exactly as in the question bank</SectionLabel>
        {edl.questions.map((q, i) => (
          <div key={i} className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
            <strong>{q.number}.</strong>
            <input aria-label={`Question ${i + 1} text`} className="field" style={{ flex: 1, minWidth: 160 }} value={q.text} disabled={readOnly} onChange={(e) => setQuestion(i, { text: e.target.value })} />
            {timeInput(`Question ${i + 1} start`, q.start, readOnly, (n) => setQuestion(i, { start: n }))}
            {timeInput(`Question ${i + 1} end`, q.end, readOnly, (n) => setQuestion(i, { end: n }))}
            {!readOnly && removeButton(`Remove question ${i + 1}`, () => onChange({ ...edl, questions: edl.questions.filter((_, j) => j !== i) }))}
          </div>
        ))}
        {edl.questions.length === 0 && <EmptyState>No questions yet.</EmptyState>}
        {!readOnly && (
          <div>
            <Button variant="secondary" onClick={() => onChange({ ...edl, questions: [...edl.questions, { start: at, end: at + 5, number: Math.max(0, ...edl.questions.map((q) => q.number)) + 1, text: '' }] })}>
              + Add question
            </Button>
          </div>
        )}
      </Card>

      <Card className="stack" style={{ gap: 14 }}>
        <SectionLabel>Captions · fix the words, who spoke, and right/wrong</SectionLabel>
        {edl.captions.map((c, i) => (
          <div key={i} className="caption-item">
            <div className="row" style={{ gap: 8 }}>
              {timeInput(`Caption ${i + 1} start`, c.start, readOnly, (n) => setCaption(i, { start: n }))}
              {timeInput(`Caption ${i + 1} end`, c.end, readOnly, (n) => setCaption(i, { end: n }))}
              <Chip
                label={c.speaker === 'left' ? <span className="speaker"><Icon name="chevron-left" size={16} />left</span> : <span className="speaker">right<Icon name="chevron-right" size={16} /></span>}
                onClick={() => !readOnly && setCaption(i, { speaker: c.speaker === 'left' ? 'right' : 'left' })}
              />
              {!readOnly && removeButton(`Remove caption ${i + 1}`, () => onChange({ ...edl, captions: edl.captions.filter((_, j) => j !== i) }))}
            </div>
            <input aria-label={`Caption ${i + 1} text`} className="field" value={c.text} disabled={readOnly} onChange={(e) => setCaption(i, { text: e.target.value })} placeholder="What they said" />
            {c.answer ? (
              <div className="row" style={{ gap: 8 }}>
                <input aria-label={`Caption ${i + 1} answer`} className="field" style={{ flex: 1, minWidth: 120 }} value={c.answer.text} disabled={readOnly} onChange={(e) => setCaption(i, { answer: { ...c.answer!, text: e.target.value } })} />
                <Chip
                  label={
                    <span className={`verdict verdict-${c.answer.verdict}`}>
                      <Icon name={c.answer.verdict === 'correct' ? 'check-circle' : 'x-circle'} size={16} />
                      {c.answer.verdict === 'correct' ? 'correct' : 'wrong'}
                    </span>
                  }
                  onClick={() => !readOnly && setCaption(i, { answer: { ...c.answer!, verdict: c.answer!.verdict === 'correct' ? 'wrong' : 'correct' } })}
                />
                {!readOnly && <Button variant="ghost" onClick={() => setCaption(i, { answer: null })}>Not an answer</Button>}
              </div>
            ) : (
              !readOnly && (
                <div>
                  <Button variant="secondary" aria-label={`Make caption ${i + 1} an answer`} onClick={() => setCaption(i, { answer: { text: c.text, verdict: 'wrong' } })}>
                    Mark as answer
                  </Button>
                </div>
              )
            )}
          </div>
        ))}
        {edl.captions.length === 0 && <EmptyState>No captions yet. Play the video and add one at the playhead.</EmptyState>}
        {!readOnly && (
          <div>
            <Button variant="secondary" onClick={() => onChange({ ...edl, captions: [...edl.captions, { start: at, end: at + 3, text: '', speaker: 'left', answer: null }] })}>
              + Add caption
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}
