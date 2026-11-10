import { describe, expect, it } from 'vitest';
import { AnalysisSchema, analysisToEdl, finishAnalysis, screenHooks } from './analysis';
import { fixtureAnalysis as sampleAnalysis } from './fixtures';
import { EdlSchema } from './edl';
import type { Video } from './video';


describe('AnalysisSchema', () => {
  it('accepts a full analysis', () => {
    expect(AnalysisSchema.parse(sampleAnalysis).corrections).toHaveLength(1);
  });
  it('rejects an analysis with a bad speaker', () => {
    expect(() => AnalysisSchema.parse({ ...sampleAnalysis, captions: [{ ...sampleAnalysis.captions[0], speaker: 'middle' }] })).toThrow();
  });
});

describe('analysisToEdl', () => {
  it('builds a valid EDL with the first usable hook', () => {
    const edl = analysisToEdl(sampleAnalysis, 'Two F3s. One forgot their antibiotics.');
    expect(() => EdlSchema.parse(edl)).not.toThrow();
    expect(edl.trimIn).toBe(0.5);
    expect(edl.hook.text).toBe('Two F3s. One forgot their antibiotics.');
    expect(edl.questions[0]!.number).toBe(1);
  });
});

describe('screenHooks', () => {
  it('marks hooks that repeat a posted one or run over 8 words', () => {
    const out = screenHooks(
      [
        { text: 'When in doubt, ask the consultant.', reason: '' },
        { text: 'one two three four five six seven eight nine', reason: '' },
        { text: 'Two F3s. One forgot their antibiotics.', reason: '' },
      ],
      ['When in doubt... ask the consultant.'],
    );
    expect(out.map((h) => h.problem)).toEqual(['Already posted: “When in doubt... ask the consultant.”', 'Over 8 words', null]);
  });
});

describe('finishAnalysis', () => {
  const v = { videoId: 'v', status: 'analyzing' } as Video;
  it('moves an analyzing video to hook_pending', () => {
    expect(finishAnalysis(v).status).toBe('hook_pending');
  });
  it('refuses a video that is not analyzing', () => {
    expect(() => finishAnalysis({ ...v, status: 'scheduled' })).toThrow();
  });
});
