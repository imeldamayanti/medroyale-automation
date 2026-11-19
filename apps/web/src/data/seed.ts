import type { Edl, HookSuggestion, Reel, Video, Week } from '@mr/contracts';

/** Prototype seed. Hooks, captions and post times are the real 9 Nov 2026 plan; EDL dialogue is mock. */
function quizEdl(o: {
  hook: string; left: string; right: string; leftRole: string; rightRole: string; duration: number; question: string;
  correct: string; correctLine: string; wrong: string; wrongLine: string;
}): Edl {
  return {
    trimIn: 0,
    trimOut: o.duration,
    cuts: [],
    hook: { text: o.hook, colorIndex: 0 },
    players: { left: o.left, right: o.right, leftRole: o.leftRole, rightRole: o.rightRole },
    questions: [{ start: 3.6, end: 9.5, number: 1, text: o.question }],
    captions: [
      { start: 10, end: 13, text: o.wrongLine, speaker: 'right', answer: { text: o.wrong, verdict: 'wrong' } },
      { start: 14, end: 18, text: o.correctLine, speaker: 'left', answer: { text: o.correct, verdict: 'correct' } },
      { start: 19, end: 22, text: 'No way. Next question.', speaker: 'right', answer: null },
    ],
    scoreEvents: [{ t: 15, side: 'left' }, { t: Math.min(o.duration - 2, 30), side: 'right' }],
    sfx: [{ t: 11, kind: 'wrong' }, { t: 15, kind: 'correct' }],
  };
}

const base = { createdAt: '2026-11-09T09:00:00.000Z', createdBy: 'imelda', hookSource: 'ai', trialStrategy: 'SS_PERFORMANCE' } as const;

export const seedVideos: Video[] = [
  {
    ...base, videoId: 'DVbn_SPDFzx', styleId: 'blue', status: 'hook_pending', durationS: 54.9,
    episode: 'SHO vs Registrar · Dr Ash vs Dr Murshid',
    hookText: 'F2 vs Registrar. Guess who revised longer.',
    caption: 'F2 vs Registrar. Guess who revised longer. 😅\n\nWhich drug is first-line for long-term mood stabilisation in bipolar disorder? Answer before the doctors do 👇\n\nDr Ash (F2) 🆚 Dr Murshid (Registrar)\n\nEnjoy gamified medicine? Download MedRoyale and start competing.\n\n#medstudent #medicalschool #medicaleducation #doctor',
    postAtUk: '2026-11-10T18:00:00.000+00:00',
    src: '/samples/DVbn_SPDFzx.mp4', poster: '/samples/DVbn_SPDFzx.png',
    edl: quizEdl({ hook: 'F2 vs Registrar. Guess who revised longer.', left: 'Dr Ash', right: 'Dr Murshid', leftRole: 'F2', rightRole: 'Registrar', duration: 54.9, question: 'Which drug is first-line for long-term mood stabilisation in bipolar disorder?', correct: 'Lithium', correctLine: "It's Lithium.", wrong: 'Valproate', wrongLine: 'Valproate?' }),
  },
  {
    ...base, videoId: 'Ddlpm9RoYmX', styleId: 'black', status: 'edit_pending', durationS: 23.4,
    episode: '8-Doctor Tournament, Match 4 · Dr Sam vs Dr Iain',
    hookText: 'Two F2s. Same training. Only one scores.',
    caption: "Two F2s. Same training. Only one scores. 🏆\n\nWhich blood group is the universal red cell donor? Answer before the doctors do 👇\n\n8-Doctor Tournament, Match 4 📍St. Richard's Mess\nDr Sam (F2) 🆚 Dr Iain (F2)\n\nEnjoy gamified medicine? Download MedRoyale and start competing.\n\n#medstudent #medicalschool #medicaleducation #doctor",
    postAtUk: '2026-11-12T18:00:00.000+00:00',
    src: '/samples/Ddlpm9RoYmX.mp4', poster: '/samples/Ddlpm9RoYmX.png',
    edl: quizEdl({ hook: 'Two F2s. Same training. Only one scores.', left: 'Dr Sam', right: 'Dr Iain', leftRole: 'F2', rightRole: 'F2', duration: 23.4, question: 'Which blood group is the universal red cell donor?', correct: 'O negative', correctLine: 'O negative!', wrong: 'AB positive', wrongLine: 'AB positive?' }),
  },
  {
    ...base, videoId: 'DYKp8VPM0zV', styleId: 'blue', status: 'scheduled', durationS: 66.2,
    editApprovedBy: 'imelda', scheduleApprovedBy: 'aamir',
    episode: '16-Doctor Tournament Final · Dr Wood vs Dr Prethi',
    hookText: 'The final. F1 vs F3 for £100.',
    caption: 'The final. F1 vs F3 for £100. 🏆\n\nCarbamazepine is most associated with which electrolyte disturbance? Answer before the doctors do 👇\n\n16-Doctor Medic vs Medic Tournament, the Final\nDr Wood (F1) 🆚 Dr Prethi (F3)\n\nEnjoy gamified medicine? Download MedRoyale and start competing.\n\n#medstudent #medicalschool #medicaleducation #doctor',
    postAtUk: '2026-11-14T18:00:00.000+00:00',
    src: '/samples/DYKp8VPM0zV.mp4', poster: '/samples/DYKp8VPM0zV.png',
    edl: quizEdl({ hook: 'The final. F1 vs F3 for £100.', left: 'Dr Wood', right: 'Dr Prethi', leftRole: 'F1', rightRole: 'F3', duration: 66.2, question: 'Carbamazepine is most associated with which electrolyte disturbance?', correct: 'Hyponatraemia', correctLine: 'Hyponatraemia.', wrong: 'Hyperkalaemia', wrongLine: 'Hyperkalaemia?' }),
  },
  {
    ...base, videoId: 'DVgdq_GjBnz', styleId: 'black', status: 'posted', durationS: 82,
    editApprovedBy: 'aamir', scheduleApprovedBy: 'imelda', permalink: 'https://www.instagram.com/medroyaleuk/',
    episode: 'Round of 16, Match 4 · Dr Deniro vs Dr Booth',
    hookText: 'F2 vs Registrar. Nobody saw this coming.',
    caption: 'F2 vs Registrar. Nobody saw this coming. 👀\n\nIn COPD management, glycopyrronium is classified as which type of bronchodilator? Comment before you watch 👇\n\n16-Doctor Medic vs Medic Tournament\nRound of 16: Match 4\nDr Deniro (F2) 🆚 Dr Booth (Registrar)\n\nBrought to you by MedRoyale, the first 1v1 game for UK medicine.\n\nDownload now and start competing.\n\n#medstudent #medicalschool #medicaleducation #doctor',
    postAtUk: '2026-11-15T18:00:00.000+00:00',
    src: '/samples/DVgdq_GjBnz.mp4', poster: '/samples/DVgdq_GjBnz.png',
    edl: quizEdl({ hook: 'F2 vs Registrar. Nobody saw this coming.', left: 'Dr Deniro', right: 'Dr Booth', leftRole: 'F2', rightRole: 'Registrar', duration: 82, question: 'In COPD management, glycopyrronium is classified as which type of bronchodilator?', correct: 'LAMA', correctLine: "It's a LAMA.", wrong: 'SABA', wrongLine: 'SABA?' }),
  },
];

export const seedHookSuggestions: HookSuggestion[] = [
  { videoId: 'DVbn_SPDFzx', rank: 1, text: 'F2 vs Registrar. Guess who revised longer.', reason: 'Rank contrast + tease. "F2 vs Registrar" openers are the top pattern on the account.', evidenceReelIds: ['r-sho-reg', 'r-deniro'], retention3s: 67.1 },
  { videoId: 'DVbn_SPDFzx', rank: 2, text: 'F2 vs Registrar. The F2 kept smiling.', reason: 'Same rank contrast; teases the outcome without spoiling it.', evidenceReelIds: ['r-sho-reg'], retention3s: 67.1 },
  { videoId: 'DVbn_SPDFzx', rank: 3, text: 'Registrar thought this was easy.', reason: 'Tease statement, no question. Weaker: only one rank named.', evidenceReelIds: ['r-led-reg'], retention3s: 60.0 },
];

export const seedPostedHooks: string[] = ['When in doubt... ask the consultant.', 'LED vs Registrar', 'Sandy vs Wood', 'VAR was required.'];

export const seedReels: Reel[] = [
  { igMediaId: 'r-sho-reg', permalink: '#', caption: 'SHO vs Registrar', publishedAt: '2026-09-14T18:00:00.000+00:00', views: 104_800, retention3s: 67.1, shares: 412, saved: 530, hookText: 'When in doubt... ask the consultant.' },
  { igMediaId: 'r-deniro', permalink: '#', caption: 'Round of 16, Match 4', publishedAt: '2026-09-22T18:00:00.000+00:00', views: 59_600, retention3s: 69.9, shares: 205, saved: 260, hookText: 'VAR was required.' },
  { igMediaId: 'r-sandy-wood', permalink: '#', caption: 'Sandy vs Wood', publishedAt: '2026-11-04T18:00:00.000+00:00', views: 8_500, retention3s: 63.0, shares: 31, saved: 40, hookText: 'Sandy vs Wood' },
  { igMediaId: 'r-led-reg', permalink: '#', caption: 'LED vs Registrar', publishedAt: '2026-11-06T18:00:00.000+00:00', views: 6_600, retention3s: 60.0, shares: 22, saved: 35, hookText: 'LED vs Registrar' },
  { igMediaId: 'r-ucl-20', permalink: '#', caption: 'UCL £20', publishedAt: '2026-10-28T18:00:00.000+00:00', views: 1_200, retention3s: 51.0, shares: 3, saved: 5, hookText: 'UCL £20' },
  { igMediaId: 'r-tied', permalink: '#', caption: 'Tied 3-3', publishedAt: '2026-10-30T18:00:00.000+00:00', views: 164, retention3s: 44.0, shares: 0, saved: 1, hookText: 'Tied 3-3' },
];

export const seedWeeks: Week[] = [
  { weekStart: '2026-11-09', posts: 4, totalViews: 0, medianRetention3s: 0, bestHook: 'Waiting for first post (Tue 10 Nov)', notes: 'mock' },
  { weekStart: '2026-11-02', posts: 3, totalViews: 15_100, medianRetention3s: 60.0, bestHook: 'Sandy vs Wood', notes: 'mock' },
];
