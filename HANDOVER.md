# MedRoyale handover from Imelda

For: Aamir. Written 14 December 2026. Imelda's last day is the end of December 2026.

This page lists everything Imelda made for MedRoyale: where it lives, what state it is in, and which accounts must move to the office before she leaves.

## Do these first (before the end of December)

1. **Merge the landing video sources into the website repo.** Pull request [Medroyale/medroyale-landing-page#125](https://github.com/Medroyale/medroyale-landing-page/pull/125) adds the sources of the two animated videos on medroyale.co.uk, with a step-by-step guide. Until it is merged, nobody but Imelda can change those videos (section 1).
2. **Take over the accounts** in the table below.
3. **Ask Imelda for any other finished video file you want to keep.** Rendered MP4s of the marketing videos exist only on her Mac and are not backed up anywhere (her decision).

## Accounts to take over

| Account | What it is used for | Whose name today | What to do |
| --- | --- | --- | --- |
| GitHub `Medroyale/medroyale-landing-page` | The website medroyale.co.uk and, after #125, the sources of its animated videos | Office organisation | Nothing to move. Imelda only has access as a maintainer; remove her when she leaves. |
| GitHub repo `imeldamayanti/medroyale-automation` (private) | Sources of all the marketing videos (folder `marketing/`, versions as git tags) | Imelda (personal) | **Stays on Imelda's GitHub for now** (her decision). Ask her for access, or for a transfer to the `Medroyale` GitHub organisation later. |
| Vercel "Imelda's projects" | Test copies of the website: `medroyale-landing-page`, `medroyale-landing-page-preview`, `medroyale-landing-hero-testing`, plus `medroyale-web-editor-demo` | Imelda | The live website is **not** here: it runs on the office Vercel account. Nothing needs to move; these can be deleted. |
| ElevenLabs | The voiceover in the marketing videos (voice "Verity") | Imelda | Use an office account and key for new voiceovers. |
| Notion (Imelda's own workspace) | "MedRoyale PRD" (a copy, because Imelda is only a guest in the office workspace) and the page "[Claude] Content ideas with Imelda" with the tables `Assignments (1)` and `IG Sources` used for the weekly trial reel plan | Imelda | Export or duplicate these pages into the office workspace before she leaves. |
| Figma files "Post_Ig" and "Ngalcer" | App screens used in the videos | Check the owner | Make sure both files belong to the office Figma team. |

## 1. Animated videos on the website (most important)

Imelda made the two animated videos on medroyale.co.uk:

- **The home hero card:** the app walkthrough in the blue card at the top of the home page, 56.8 s with music. It is the only home hero since card A won the A/B/C test (3 Dec 2026).
- **The /download-app phone:** a 3D phone showing find a match → swipe to answer → filter the leaderboard, a 12 s silent loop.

**Everything needed to change them is in pull request [#125](https://github.com/Medroyale/medroyale-landing-page/pull/125)**, folder `dev/hero-video-source/` in the website repo. It holds:

- the HyperFrames projects (HTML that renders to video);
- the app screens, fonts, music and the raw screen recording;
- the scripts that layer and encode the final files;
- a README with what is live, the exact commands, and the rules learned the hard way. For example: always give a new file a new `-vN` name, because the site caches videos forever, and the blue matte must be `#0049DF` or the card shows as a box.

Anyone comfortable with a terminal can follow it. A developer on the website team is the natural owner.

Unfinished hero work is saved on branches in the website repo. None of it is merged or reviewed, and the README lists what each branch holds:

- `wip/handover-hero-card-2k`
- `wip/handover-hero-web`
- `wip/handover-hero-color-match`
- `wip/handover-hero-leaderboard-flow`
- `wip/handover-hero-on-staging`

## 2. Marketing videos

All made with HyperFrames. The sources are in `imeldamayanti/medroyale-automation` under `marketing/`, one folder per video, with versions as git tags such as `flow-light@v6`. The rendered MP4s, voiceover audio and screen recordings are only on Imelda's Mac.

| Video | Folder | Last state |
| --- | --- | --- |
| App walkthrough ("flow light"), 9:16 | `marketing/flow-light` | v6 with "Current/Best win streak" labels, rendered 11 Nov (56.8 s). The Home "games left" banner and "Give a month, get a month" card are waiting on Figma frames. |
| App Store ad, 1920×1280 | `marketing/appstore-ad` | Final = v9d with voiceover and music (26.5 s), exported 5 Nov. |
| App Store header ("Medical revision. Made social.") | `marketing/appstore-header` | 3-shot version, about 9 s, in preview. Not rendered. |
| Notification + swipe sting, 4 s | `marketing/notif-swipe-916` | v4 rendered 5 Nov, with sound. |
| ScienceRoyale walkthrough | `marketing/scienceroyale` | v2 sent 12 Nov. Later fixes (shorter cut, new flashcard and textbook) are in preview, not rendered. |
| "The Pump (London, 1854)" story reel | `marketing/the-pump-1854` on branch `wip/handover-vercel-blob-and-the-pump` | 2D v1 and 3D v1 both exported 21–22 Nov, with your fact-check done. |
| "14 Hours" case-POV reel (pulmonary embolism quiz) | `video_animation/14-hours` on Imelda's Mac | Storyboard only. Before building it, check that the case exists in the question bank, because the reel ends with "Find the answer in MedRoyale". |
| Older pieces | `marketing/motion`, `flow-7s`, `iphone-hero`, `card-rays`, `walkthrough-screen-only`, `hook-wk-oct26`, `flow-hero-6-taps` | Done, kept for reference. |

Rules Imelda followed (keep them for brand consistency):

- Usernames in videos are only `imeldaa` and `ikhsansdq`. The notification sting uses `qs2medic`.
- Home screen stats are never blank: Weekly Rank #23, Daily Streak 7 🔥.
- Every notification banner gets a notification sound.
- The phone stays flat (no 3D tilt). In-app moments stay inside the phone. The last frame is clean.
- The review flow is HTML preview → approve → render.

## 3. Weekly trial reel plan for @medroyaleuk

Each week Imelda picked old 1v1 reels, wrote new hooks and posted them as trial reels. The process ran in Claude sessions with the Notion tables (see the Notion row in the accounts table). Notes and renders are in `automation/` on her Mac.

What the data showed (October–November 2026):

- UK 16-doctor matches with a rank-contrast hook did best ("Sandy vs Wood" 8.5K views, "LED vs Registrar" 6.6K).
- Nigeria matches flopped (161 to 1.0K views), and so did "UCL £20" (1.2K) and "Tied 3-3" (164).
- The hook that works:
  - a rank contrast plus a teasing statement, at most 8 words;
  - on screen by 0.5 s;
  - no question, no score, no spoiler, no bare names.
- **Never reuse a hook that was already posted**, not even the best one.
- Last format: 4 posts a week, all full videos, picked as 2 strong / 1 medium / 1 weak (the hook has to rescue the weak one).
- Weekly plans last ran for the week of 9 November.

## 4. Other things on Imelda's Mac

- `cursor-talk-to-figma-mcp`: a public tool Imelda used to pull screens from Figma. It is not MedRoyale's own code and is not needed.
- `media/`: raw footage and Adobe project files. Not backed up.

## Questions Imelda can still answer before she leaves

- How to give you or a developer access to the marketing video repo.
- Which finished video files you want sent to the office Drive.
- What any hook, style or video decision above was based on.
