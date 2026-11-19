import type { Assignment, PlanData, SourceReel } from './types';

/**
 * A snapshot of the real IG Sources and Assignments (1) tables as of 9 Nov 2026, partial: 29 of 177 reels
 * (the numbers are real, the list is not complete, so the account median here is higher than the real 6.1K).
 * The Weekly plan screen shows this only when the engine or Notion is not connected, and says so.
 */
const SYNCED = '2026-11-09T06:02:00.000+00:00';

const r = (code: string, id: string, pub: string, views: number, reach: number, wt: number, skip: number, shares: number, saved: number, dur: number, name: string, caption = name): SourceReel => ({
  id, code, name, caption, permalink: `https://www.instagram.com/reel/${code}/`, publishedAt: `${pub}T12:00:00.000+00:00`, metricsUpdatedAt: SYNCED,
  views, reach, avgWatchTimeS: wt, skipRate: skip, shares, saved, durationS: dur,
});

const reels: SourceReel[] = [
  r('DWUR-44jPZE', '18115546849646261', '2026-03-25', 134241, 87973, 56.9, 26.4, 554, 546, 119.2, '16-Doctor Medic vs Medic Tournament Round of 16:'),
  r('DVbn_SPDFzx', '18076013381551453', '2026-03-03', 104820, 70388, 30.41, 32.9, 269, 254, 54.9, 'SHO vs Registrar Doctor vs Doctor Would you have'),
  r('DXpIRpMjOXw', '18042694736563325', '2026-04-27', 80414, 50594, 15.72, 23.3, 47, 78, 19.6, 'Did you answer this Q faster than the doctors?'),
  r('Db_M800Bqpz', '17981011314114538', '2026-08-13', 63543, 35335, 34.2, 28.4, 1221, 183, 39.6, '16-Doctor Tournament NIGERIA 🇳🇬📍 THE FINAL IS HERE'),
  r('DdCF66LBTjw', '17979886065092328', '2026-09-08', 61819, 48729, 47.45, 29.1, 181, 161, 142.9, '16-doctor medic vs medic tournament Now you can'),
  r('DVgdq_GjBnz', '18162349816418392', '2026-03-05', 59612, 39343, 43.34, 30.1, 104, 114, 82, '16-doctor medic vs medic tournament Round of 16:'),
  r('DV1bJFyjDOt', '18108654547834773', '2026-03-13', 44415, 31959, 54.38, 30.1, 112, 147, 143, '16-doctor medic vs medic tournament Round of 16: Match 5'),
  r('DZK-_qFMWk3', '17881827957436786', '2026-06-04', 40546, 26930, 38.75, 26.3, 140, 126, 67.5, '16-Doctor Tournament hosted in Nigeria 🇳🇬 (at FM'),
  r('DYE2s6eMRaf', '18100341089049172', '2026-05-08', 37743, 21463, 10.32, 36.2, 21, 16, 10.3, 'We have all been there... But what if there was'),
  r('DXCgwSiDDu9', '18070792760363226', '2026-04-12', 28048, 19134, 42.05, 37.4, 62, 85, 101, '16-Doctor Medic vs Medic Tournament Quarter-finals, Match 1',
    '16-Doctor Medic vs Medic Tournament\nQuarter-finals, Match 1 🥊🥊\n\nThe quarter-finals kick off with a big game 👀\nFollow along for the rest of the tournament.\n\nEnjoy gamified medicine?\n\nDownload MedRoyale and start competing.\n\nThanks to the participants @dr_deniro and @amaann_s !!'),
  r('DXRSVsEjKoD', '18460344712107186', '2026-04-18', 27355, 19401, 30.52, 38.1, 68, 131, 59.5, 'Dr. Aamir vs Dr. Chris (bonus game). Revision gets different when it’s'),
  r('DVO8MlBjLCZ', '17861928240599934', '2026-02-26', 23108, 16119, 77.48, 30.4, 94, 78, 134, '16-doctor medic vs medic tournament £100 Amazon gift card prize',
    '16-doctor medic vs medic tournament\n\n£100 Amazon gift card prize\n\nBrought to you by MedRoyale - The 1v1 game for medicine'),
  r('DXw4XYpsbOQ', '18105134581745056', '2026-04-30', 22988, 15178, 38.85, 35.7, 37, 60, 79.4, '16-Doctor Medic vs Medic Tournament Quarter-finals'),
  r('DWhDbrFDFXE', '18121171147547016', '2026-03-30', 21826, 14936, 35.3, 32.2, 45, 57, 72.8, '16-Doctor Medic vs Medic Tournament Round of 16: Match 8',
    '16-Doctor Medic vs Medic Tournament\nRound of 16: Match 8\n\nThe first round of 16 is over! On to the quarter finals!\n\nEnjoy gamified medicine?\nDownload Medroyale now and start competing.'),
  r('DXXGXIojKkB', '18101117084070958', '2026-04-20', 21051, 14401, 29.25, 36.3, 32, 47, 57, '16-Doctor Medic vs Medic Tournament Quarter-finals, Match 2'),
  r('DX9uGPhMpE3', '18082147721414044', '2026-05-05', 17724, 11837, 23.41, 36.8, 24, 43, 44.7, '16-Doctor Medic vs Medic Tournament Quarter-finals, Match 4',
    '16-Doctor Medic vs Medic Tournament\nQuarter-finals, Match 4🥊🥊\n\nThe quarter-finals are over! \nFinals are fast approaching, stay tuned!'),
  r('DYKp8VPM0zV', '18168632593424579', '2026-05-10', 17305, 11152, 36.55, 40, 32, 46, 66.2, 'The Finals of the 16-Doctor Tournament are here!'),
  r('DWmNPYyDIYU', '18077990738415876', '2026-04-01', 14620, 11528, 20.8, 35.2, 14, 16, 78.1, 'The 16-doctor 1v1 tournament continues. First round of 16 is complete.'),
  r('DdyfgcPoK7Z', '18122326765901237', '2026-09-27', 13563, 8349, 18.49, 38.2, 26, 22, 29.8, '8 Doctors battle it out in this tournament FINAL'),
  r('DWE6gKojL_R', '17880516861508020', '2026-03-19', 12903, 8793, 35.34, 45.8, 32, 39, 77.5, '16-Doctor Medic vs Medic Tournament Round of 16: Match 6'),
  r('DTX4bx4DAdg', '18103711153685776', '2026-01-11', 12281, 8358, 40.71, 39.7, 35, 38, 85.2, 'Would you have won this 1v1? 1v1 anyone around the world now.'),
  r('DeuZlvFMtsE', '18219886375349057', '2026-10-20', 9918, 7595, 49.9, 29.9, 19, 36, 142.9, '16-doctor medic vs medic tournament Round of 16: Match 5',
    '16-doctor medic vs medic tournament\nRound of 16: Match 5\n\nMedRoyale is back and better than before!\nSorry we were away for a while while we worked behind the scenes to improve the app.'),
  r('DVV3D81DHUB', '17963051352043497', '2026-03-01', 6115, 3893, 60.12, 23.3, 33, 16, 90.6, '16-doctor medic vs medic tournament Round of 16: Match 2'),
  r('DZSugv0M6Mw', '18114943723880544', '2026-06-07', 6110, 3941, 30.34, 35.9, 4, 9, 55.3, '16-Doctor Tournament hosted in Nigeria 🇳🇬 (at FM'),
  r('DeFSrVcsr-m', '17905957857591902', '2026-10-04', 5862, 4635, 35.53, 39, 5, 15, 100.6, '16-Doctor Medic vs Medic Tournament Quarter-finals, Match 1'),
  r('Ddlpm9RoYmX', '17903031633351508', '2026-09-22', 5966, 3789, 13.42, 40.3, 15, 4, 23.4, '8 Doctors battle it out in the new tournament Match 1'),
  r('DWoyxSQDEVz', '17862320211553415', '2026-04-02', 30365, 17944, 9.51, 34, 16, 45, 11.6, 'Did you answer the question correctly? Let us know'),
  r('DWjmeFZDE78', '18099335968981558', '2026-03-31', 37395, 25425, 12.76, 32.9, 44, 25, 18.6, 'Did you answer this question faster than the doctors'),
];

let n = 0;
const a = (title: string, phase: string, type: 'Full' | 'Clip' | null, rank: number | null, weekStart: string | null, post: string | null, hook: string, hookChoices = ''): Assignment => ({
  id: `sample-${++n}`, title, phase, type, rank, weekStart, post, hook, hookChoices, whyPicked: '', postedUrl: '', note: '', sourceCodes: [],
});

const assignments: Assignment[] = [
  a('SHO vs Registrar [Dr Ash & Dr Murshid] — 104.8K (36w)', 'Done', 'Full', 1, '2026-11-09', '2026-11-10T18:00:00.000Z', 'F2 vs Registrar. Guess who revised longer.',
    "not tested, new (chosen) | F2 vs Registrar. Guess who revised longer.\nnot tested, new | F2 vs Registrar. The F2 kept smiling though.\nnot tested, new | F2 vs Registrar. Experience shows early.\nDO NOT REUSE: 'When in doubt... ask the consultant.' already posted on this video (trial DdPLBrxhd7Z, 14 Sep)"),
  a('8-Doctor Tournament, Match 4 [Dr Sam & Dr Iain] — 6.0K (7w)', 'Change', 'Full', 2, '2026-11-09', '2026-11-12T18:00:00.000Z', 'Two F2s. Same training. Only one scores.',
    "not tested, new (chosen) | Two F2s. Same training. Only one scores.\nnot tested, new | F2 vs F2. Same training, different answers.\nDO NOT REUSE: 'Only one of 8 doctors wins.' already posted (trial De1778KswNC, 23 Oct)"),
  a('16-Doctor Tournament FINAL [Dr Wood & Dr Prethi] — 17.3K (26w)', 'Done', 'Full', 3, '2026-11-09', '2026-11-14T18:00:00.000Z', 'The final. F1 vs F3 for £100.',
    'not tested, new (chosen) | The final. F1 vs F3 for £100.\nnot tested, new | F1 vs F3. Winner takes £100.'),
  a('16-doctor Round of 16, Match 4 [Dr Deniro & Dr Booth] — 59.6K (35w)', 'Done', 'Full', 4, '2026-11-09', '2026-11-15T18:00:00.000Z', 'F2 vs Registrar. Nobody saw this coming.',
    "not tested, new (chosen) | F2 vs Registrar. Nobody saw this coming.\nnot tested, new | F2 vs Registrar. The F2 came prepared.\nDO NOT REUSE: 'VAR was required.' already posted on this video (trial DdjzxlvBliw, 22 Sep)"),
  a('16-Doctor Quarter-finals, Match 2 [Dr Akomolafe & Dr Murshid] — 21.0K (28w)', 'Upload IG', 'Clip', 4, '2026-11-02', '2026-11-06T18:00:00.000Z', '0-4 down. "I quit!"',
    'not scored (chosen) | 0-4 down. "I quit!"\nnot scored | LED vs Registrar. It gets one-sided.'),
  a('Med student beats doctor for £20 [UCL] — 4.6K (28w)', 'Upload IG', 'Full', 5, '2026-11-02', '2026-11-05T18:00:00.000Z', 'Doctor starts at -40. Can they still win?',
    'not scored (chosen) | Doctor starts at -40. Can they still win?\nnot scored | Med student vs doctor. £20 on it.'),
  a('16-Doctor Nigeria, Match 5 [Dr Nmesoma & Dr Ajulibe] — 6.1K (21w)', 'Upload IG', 'Clip', 6, '2026-11-02', '2026-11-07T18:00:00.000Z', "Most common skin cancer? It's not melanoma.",
    "not scored (chosen) | Most common skin cancer? It's not melanoma.\nnot scored | Nmesoma vs Ajulibe. Who pulls away?"),
  a('16-Doctor Round of 16, Match 7 [Dr Akomolafe & Dr Adarsh] — 134.2K (30w)', 'Upload IG', 'Clip', 2, '2026-10-26', '2026-10-27T18:00:00.000Z', 'Ptosis, miosis, anhidrosis. Name it.',
    '39.2 WEAK (chosen, concrete question on screen) | Ptosis, miosis, anhidrosis. Name it.\n66.2 OK | Akomolafe vs Adarsh. Who blinks first?\n50.6 OK | Down 4-1. Watch what happens.'),
  a('Tertiary syphilis eye sign [Dr Aamir & Dr Ash] — 30.4K (29w)', 'Upload IG', 'Full', 3, '2026-10-26', '2026-10-28T18:00:00.000Z', 'Holmes-Adie or Argyll Robertson?',
    "39.8 WEAK (chosen, choice question from the video) | Holmes-Adie or Argyll Robertson?\n59.6 OK | F1 vs F2. Who knows eyes?\n39.2 WEAK | Tertiary syphilis. What's the eye sign?"),
  a('16-doctor medic vs medic [Dr Sandy & Dr Ben] — 60.9K (6w)', 'Upload IG', 'Clip', 4, '2026-10-26', '2026-10-29T18:00:00.000Z', 'Tied 3-3. Who cracks first?',
    '62.6 OK | Tied 3-3. Who cracks first?\n59.6 OK | F3 vs F3. Who takes it?\n39.2 WEAK | Both said SIADH. Both scored.'),
  a('Nigeria Round 2, first match [Dr Chinyere & Dr Ajulibe] — 6.2K (16w)', 'Upload IG', 'Full', 5, '2026-10-26', '2026-10-30T18:00:00.000Z', 'Round 2 opens: Chinyere vs Ajulibe.',
    '62.6 OK | Round 2 opens: Chinyere vs Ajulibe.\n62.6 OK | Nigeria. Round 2. First match.\n47.0 WEAK | Chinyere or Ajulibe? Round 2 starts.'),
  a('16-Doctor Quarter-finals, Match 3 [Dr Sandy & Dr Wood] — 23.0K (25w)', 'Upload IG', 'Clip', 6, '2026-10-26', '2026-10-31T18:00:00.000Z', 'Quarter-finals. Sandy vs Wood.',
    '60.2 OK | Quarter-finals. Sandy vs Wood.\n62.6 OK | Sandy vs Wood. Quarter-finals start.\n39.2 WEAK | Reactive arthritis. Which HLA allele?'),
  a('Did you answer this Q faster than the doctors? — 80.3K (25w)', 'Upload IG', 'Full', 1, '2026-10-19', '2026-10-25T17:00:00.000Z', 'Can you beat the doctors?',
    "77.8 STRONG | You versus the doctors. Who's faster?\n59.6 OK | Beat the doctors. Answer fast.\n52.2 OK | Can you beat the doctors?"),
  a('16-Doctor Tournament Nigeria, Match 4 [Dr. Uche & Dr. Precious] — 40.5K (19w)', 'Upload IG', 'Clip', 4, '2026-10-19', '2026-10-22T17:00:00.000Z', 'Match 4: Uche vs Precious. Winner?',
    '66.2 OK | Uche vs Precious. Who cracks first?\n59.6 OK | Uche vs Precious: lead keeps changing.\n50.6 OK | Match 4: Uche or Precious?'),
  a('16-doctor Round of 16, Match 2 [Dr Franceska & Dr Sajid] — 6.1K (33w)', 'Upload IG', 'Clip', 6, '2026-10-19', '2026-10-24T17:00:00.000Z', 'Round of 16, Match 2: Winner?',
    "59.6 OK | Crohn's or colitis? Don't guess.\n58.4 OK | Round of 16, Match 2: your pick?\n50.0 OK | Colitis or Crohn's? You decide."),
  a('16-doctor medic vs medic [Dr Deniro & Booth ] 59.5K (26w)', 'Upload IG', null, null, null, '2026-09-22T12:00:00.000Z', 'VAR was required.'),
  a('SHO vs Registrar — 104.8K (26w) [Dr Asshal & Murshid]', 'Upload IG', null, null, null, '2026-09-13T19:00:00.000Z', '"When in doubt... ask the consultant."'),
  a('16-doctor medic vs medic — 44.3K (25w) [Dr Sandy & Ben] (1)', 'Upload IG', null, null, null, '2026-09-06T16:00:00.000Z', '"F3 vs F3. Neither of them expected this."'),
];

export const SAMPLE_PLAN_DATA: PlanData = { reels, assignments, syncedAt: SYNCED };
