import type { Segment } from './whisper';

export type PromptInput = {
  episode: string;
  durationS: number;
  segments: Segment[];
  frames: { t: number; path: string }[];
  postedHooks: string[];
  /** Hooks used before with their results, so ideas build on what worked for this account. */
  pastHooks?: { text: string; views: number; retention3s?: number }[];
};

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

const f1 = (n: number) => n.toFixed(1);

/** The analysis brief for one raw MedRoyale 1v1 video. Output shape is enforced by --json-schema. */
export function buildPrompt(i: PromptInput): string {
  return `You are editing a raw MedRoyale "Medic vs Medic" 1v1 video for Instagram. Two UK doctors sit side by side (one on the LEFT of the frame, one on the RIGHT). A host reads numbered medical quiz questions; the players answer out loud; a correct answer scores a point.

Episode / players as typed by the editor: ${i.episode}
Video length: ${f1(i.durationS)} s

## Transcript (automatic speech-to-text, [start–end] seconds)
The speech-to-text often mishears medical terms (e.g. "A hemicolangitis" for "ascending cholangitis", "attention pneumophorex" for "tension pneumothorax") and can invent words in silence or noise. Fix medical terms using your medical knowledge and the question context. Never invent dialogue that is not in the audio. If you are unsure, keep what was heard.

${i.segments.map((s) => `[${f1(s.start)}–${f1(s.end)}] ${s.text}`).join('\n')}

## Frames
Read these images (one every few seconds) to see who is speaking, gestures, and any on-screen text:
${i.frames.map((f) => `- ${f1(f.t)} s: ${f.path}`).join('\n')}

## What to return
- players: names as shown on screen ("Dr Sandy"), and roles if said or shown (e.g. "F2", "F3 (LED)", "Registrar"). Prefer the names the editor typed.
- questions: every quiz question the host asks, numbered 1, 2, 3… in order, with the corrected wording, start/end seconds while it is read.
- captions: the players' spoken lines worth showing: every answer attempt plus short reactions. speaker = "left" or "right" (decide from the frames and the dialogue). answer = { text, verdict } when the line is an answer attempt (verdict "correct" only if the host or game accepts it), otherwise null. Keep each caption under ~8 words and 1–4 s long.
- scoreEvents: one per accepted correct answer, at the moment it is accepted, side of the player who scored.
- sfx: "correct" at each accepted answer, "wrong" at each rejected answer.
- trimIn / trimOut: cut dead time before the first question and after the end (seconds). Keep the whole game.
- hooks: 3 opening hooks for the first 3 seconds, written AFTER you understand this video (who plays, their ranks, what happens). House rules from our retention data: rank contrast between the players plus a teasing statement works best ("F2 vs Registrar. Guess who revised longer."); at most 8 words; no medical question, no score, no spoiler, not just names. Never reuse or closely copy an already posted hook. In each reason, say which past hook pattern below it builds on (and its numbers) and why it fits this video.
- corrections: every term you changed from the transcript: { heard, fixed, at (seconds) }. List all of them, so a human can check.
- contextSummary: 2 sentences: who plays (left/right, roles), and the questions' topics and result.

Hooks that worked before on @medroyaleuk (best 3 s retention first):
${[...(i.pastHooks ?? [])].sort((a, b) => (b.retention3s ?? 0) - (a.retention3s ?? 0) || b.views - a.views).map((h) => `- "${h.text}": ${k(h.views)} views${h.retention3s !== undefined ? `, 3 s retention ${h.retention3s.toFixed(1)}%` : ''}`).join('\n') || '- (none yet)'}

Already posted hooks (do not repeat):
${i.postedHooks.map((h) => `- ${h}`).join('\n') || '- (none)'}`;
}
