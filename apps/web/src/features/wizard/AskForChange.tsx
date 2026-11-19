import { useRef, useState } from 'react';
import { Banner, Button, Card, CardHeader, Icon, StatusChip } from '../../components/ui';

type Request = { id: number; text: string; state: 'sending' | 'done' | 'failed'; note?: string; error?: string };

/**
 * "Ask for a change": every request is listed with where it is. Working while Claude answers (10 to 30 s),
 * Done with a line on what changed, or Failed with the reason and a way to try again. One request at a time,
 * because each answer is built on the edit the previous one left.
 */
export function AskForChange({ onAsk }: { onAsk(instruction: string): Promise<{ note: string }> }) {
  const [text, setText] = useState('');
  const [requests, setRequests] = useState<Request[]>([]);
  const nextId = useRef(1);
  const busy = requests.some((r) => r.state === 'sending');

  const patch = (id: number, p: Partial<Request>) => setRequests((all) => all.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const send = (id: number, instruction: string) => {
    patch(id, { state: 'sending', error: undefined });
    onAsk(instruction).then(
      (r) => patch(id, { state: 'done', note: r.note }),
      (e: unknown) => patch(id, { state: 'failed', error: e instanceof Error ? e.message : String(e) }),
    );
  };

  const submit = () => {
    const instruction = text.trim();
    if (!instruction || busy) return;
    const id = nextId.current++;
    setRequests((all) => [...all, { id, text: instruction, state: 'sending' }]);
    setText('');
    send(id, instruction);
  };

  return (
    <Card>
      <CardHeader title="Ask for a change" />
      <div className="row nowrap">
        <input
          className="field"
          style={{ flex: 1, minWidth: 180 }}
          aria-label="Ask for a change"
          placeholder="Ask for a change, e.g. start at 10 s"
          value={text}
          disabled={busy}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <Button variant="secondary" icon={<Icon name="send" />} disabled={!text.trim() || busy} onClick={submit}>Send</Button>
      </div>
      {requests.length > 0 && (
        <div className="stack" style={{ gap: 12 }} aria-live="polite">
          {requests.map((r) => (
            <div key={r.id} className="stack" style={{ gap: 6 }}>
              <div className="row sb" style={{ flexWrap: 'wrap', gap: 8 }}>
                <span className="small b6">You asked: “{r.text}”</span>
                {r.state === 'sending' && <StatusChip tone="info" spinner>Working…</StatusChip>}
                {r.state === 'done' && <StatusChip tone="success" icon="check">Done</StatusChip>}
                {r.state === 'failed' && <StatusChip tone="danger" icon="x-circle">Failed</StatusChip>}
              </div>
              {r.state === 'sending' && <span className="cap muted">Sent to Claude. This usually takes 10 to 30 seconds.</span>}
              {r.state === 'done' && r.note && <span className="small">{r.note}</span>}
              {r.state === 'failed' && (
                <Banner tone="error" role="alert">
                  <span>{r.error} </span>
                  <Button variant="secondary" size="sm" disabled={busy} onClick={() => send(r.id, r.text)}>Try again</Button>
                </Banner>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
