import { describe, expect, it } from 'vitest';
import { cleanTranscript, parseWhisperJson, whisperArgs } from './whisper';

describe('whisperArgs', () => {
  const args = whisperArgs('/m.bin', '/a.wav', '/out/transcript', 'MedRoyale quiz');

  it('does not carry the previous line into the next one, so short player answers after a long question are not swallowed', () => {
    const i = args.indexOf('-mc');
    expect(i).toBeGreaterThan(-1);
    expect(args[i + 1]).toBe('0');
  });

  it('lets quiet or short speech through instead of treating it as silence', () => {
    expect(args[args.indexOf('-nth') + 1]).toBe('0.2');
  });

  it('keeps the model, file, json output and spelling prompt', () => {
    expect(args).toEqual(expect.arrayContaining(['-m', '/m.bin', '-f', '/a.wav', '-ojf', '-of', '/out/transcript', '--prompt', 'MedRoyale quiz']));
  });
});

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

describe('cleanTranscript', () => {
  const segments = [
    { start: 0, end: 3, text: 'Okay, you guys ready?' },
    { start: 20, end: 25, text: 'What is the typical management of pleurisy?' },
    { start: 25, end: 26, text: 'Um,' },
    { start: 26, end: 28, text: 'Uh, pleurodesis?' },
  ];

  it('drops filler words and lines that were only filler', () => {
    expect(cleanTranscript(segments, 0).map((s) => s.text)).toEqual(['Okay, you guys ready?', 'What is the typical management of pleurisy?', 'Pleurodesis?']);
  });

  it('drops everything said before the cut (question 1 is the start)', () => {
    expect(cleanTranscript(segments, 19.7).map((s) => s.start)).toEqual([20, 26]);
  });
});
