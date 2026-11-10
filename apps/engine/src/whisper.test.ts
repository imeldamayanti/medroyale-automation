import { describe, expect, it } from 'vitest';
import { parseWhisperJson } from './whisper';

describe('parseWhisperJson', () => {
  it('turns whisper.cpp -ojf output into second-based segments and drops empty lines', () => {
    const json = {
      transcription: [
        { offsets: { from: 2000, to: 6000 }, text: ' The triad of right upper quadrant pain' },
        { offsets: { from: 6000, to: 8000 }, text: ' A hemicolangitis.' },
        { offsets: { from: 8000, to: 8100 }, text: '  ' },
      ],
    };
    expect(parseWhisperJson(json)).toEqual([
      { start: 2, end: 6, text: 'The triad of right upper quadrant pain' },
      { start: 6, end: 8, text: 'A hemicolangitis.' },
    ]);
  });
});
