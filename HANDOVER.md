# MedRoyale handover from Imelda

For: Aamir. Written 14 December 2026. Imelda's last day is the end of December 2026.

This page lists everything Imelda built or ran for MedRoyale: where it lives, what state it is in, and which accounts must move to the office before she leaves. The technical details for a developer are in [docs/HANDOVER.md](docs/HANDOVER.md). The newest version of that file is on the branch `wip/handover-qstash-wakeups`.

## Do these first (before the end of December)

1. **Take over the accounts** in the table below. Most of them are in Imelda's name today.
2. **Change every key and token after each move** (Instagram, Google, ElevenLabs, Notion, Vercel Blob). The old ones were made by Imelda and saved on her Mac.
3. **Decide what happens to the cloud Instagram poster.** It runs on GitHub every day and has failed every time (see section 1). Either fix it or turn it off.
4. **Ask Imelda for any finished video file you want to keep.** Rendered MP4s exist only on her Mac and are not backed up anywhere (her decision).
5. **Decide who runs the Web Editor next.** Today it only runs on Imelda's Mac.

## Accounts to take over

| Account | What it is used for | Whose name today | What to do |
| --- | --- | --- | --- |
| GitHub repo `imeldamayanti/medroyale-automation` (private) | All code for the Web Editor and the marketing videos | Imelda (personal) | **Stays on Imelda's GitHub for now** (her decision). Ask her for access, or for a transfer to the `Medroyale` GitHub organisation later. |
| GitHub `Medroyale/medroyale-landing-page` | The website medroyale.co.uk | Office organisation | Nothing to move. Imelda only has access as a maintainer; remove her when she leaves. |
| Vercel "Imelda's projects" | 4 projects: `medroyale-landing-page`, `medroyale-landing-page-preview`, `medroyale-landing-hero-testing` (test copies of the website) and `medroyale-web-editor-demo` (the demo Imelda shared) | Imelda | The live website is **not** here: it runs on the office Vercel account. Move the demo if you still want it; the other 3 can be deleted. The Vercel Blob storage that the Web Editor uses to hand videos to Instagram is also in this account. |
| Meta app + Instagram token for @medroyaleuk | Posting reels and reading their stats | Imelda | Create the app under the office Meta Business account, give it access to @medroyaleuk and make a new token. These tokens expire (about every 60 days). |
| Google Cloud project "Imperium" | Google login keys (OAuth client) that let the Web Editor use the Google Sheet and Drive | Imelda | Make the office account the project owner, or create a new project on the office account and new keys. |
| Google Sheet + Drive folder | Data and videos of the Web Editor | Office account | Nothing to move. |
| Cloudflare | Planned free hosting for the Web Editor | Imelda | It was planned but the Web Editor was never put online. Check if anything was created; if not, nothing to do. |
| Upstash (QStash) | Planned timer that wakes the cloud poster at each post time | Not created yet | Create on the office account only if you keep the cloud poster. |
| ElevenLabs | The voiceover in the marketing videos (voice "Verity") | Imelda | Use an office account and key for new voiceovers. |
| Notion (Imelda's own workspace) | "MedRoyale PRD" (a copy, because Imelda is only a guest in the office workspace) and the page "[Claude] Content ideas with Imelda" with the tables `Assignments (1)` and `IG Sources` used for the weekly trial reel plan | Imelda | Export or duplicate these pages into the office workspace before she leaves. |
| Claude (Team seat) | The Web Editor's AI step runs through Claude Code, signed in on Imelda's Mac | Imelda's seat | Whoever runs the Web Editor next needs their own seat, or an Anthropic API key (Anthropic's terms expect an API key for a hosted tool used by others). |
| Figma files "Post_Ig" and "Ngalcer" | App screens used in the videos | Check the owner | Make sure both files belong to the office Figma team. |

## 1. Web Editor + Instagram auto-poster

**What it is.** An internal website for the "Medic vs Medic" 1v1 reels. You drop a raw 1v1 video and the AI writes out what is said, suggests hooks based on past hooks and their retention, and edits the reel in one of the two locked styles (Blue or Black). You check the hook, the first frame and the captions, then schedule it. It renders the MP4, saves it to the office Drive and can post it to @medroyaleuk as a trial reel.

**Where it is.** Repo `imeldamayanti/medroyale-automation`, folder `web-editor/` on Imelda's Mac. The demo you saw (sample data only): https://medroyale-web-editor-demo.vercel.app

**State on 14 December 2026.**

- **Works on Imelda's Mac:** upload, AI analysis, hook suggestions, caption editing, styles, weekly plan, "Refresh from Instagram", rendering and posting from her Mac. This is merged into `main` (pull request #1).
- **Waiting:** pull request #2 ("Auto-post button without the Mac poster" and an "Add a video" row in the Weekly plan) is open and not merged.
- **Not working: the cloud poster.** The GitHub workflow "Instagram poster" runs on `main` every day and has failed every time (the last 25 runs). It has two problems:
  - no keys are saved in the repo's GitHub secrets (Instagram token, Google keys);
  - the workflow does not install the code's packages before it runs.
  Until someone fixes it, posts only go out when Imelda's Mac is on. To turn it off, disable the workflow in GitHub → Actions.
- **Unfinished work, saved but not checked or merged:**

  | Branch | What it holds |
  | --- | --- |
  | `wip/handover-vercel-blob-and-the-pump` | Hands the video to Instagram via Vercel Blob instead of Imelda's Mac, plus the sources of "The Pump (London, 1854)" reel |
  | `wip/handover-qstash-wakeups` | QStash wake-ups so the cloud poster runs only at post times instead of on a timer, and the newest technical handover |

**To run it on another computer** you need a developer. It needs Node, pnpm, ffmpeg, whisper.cpp and the Claude Code CLI signed in. Steps are in [docs/HANDOVER.md](docs/HANDOVER.md) ("Run it").

**Known limits.**

- The speech-to-text model mishears medical terms. The AI fixes most of them and lists every fix on the edit screen.
- Who spoke and right/wrong can change between two runs of the same video. Someone must check them before approving.

## 2. Website hero video (medroyale.co.uk)

Repo `Medroyale/medroyale-landing-page`. Imelda made the hero videos and the code that plays them.

- **Merged (live):** pull requests #57, #86, #87 and #89 (hero card video at 2K, leaderboard variant, app-flow video with tap and swipe hints, colour match).
- **Not merged:** unfinished work is saved on these branches. None of them has a pull request.
  - `wip/handover-hero-card-2k`
  - `wip/handover-hero-web` (hero video sized for phone and desktop screens; phase A measured, the desktop render was blocked by low disk space)
  - `wip/handover-hero-color-match`
  - `wip/handover-hero-leaderboard-flow` (only the video versions the code uses are included)
  - `wip/handover-hero-on-staging`

## 3. Marketing videos

All made with HyperFrames (HTML turned into video). The sources are in the repo under `marketing/`, one folder per video. Versions are git tags such as `flow-light@v6`. The rendered MP4s, voiceover audio and screen recordings are only on Imelda's Mac.

| Video | Folder | Last state |
| --- | --- | --- |
| App walkthrough ("flow light"), 9:16 | `marketing/flow-light` | v6 with "Current/Best win streak" labels, rendered 11 Nov (56.8 s). The Home "games left" banner and "Give a month, get a month" card are waiting on Figma frames. |
| App Store ad, 1920×1280 | `marketing/appstore-ad` | Final = v9d with voiceover and music (26.5 s), exported 5 Nov. |
| App Store header ("Medical revision. Made social.") | `marketing/appstore-header` | 3-shot version, about 9 s, in preview. Not rendered. |
| Notification + swipe sting, 4 s | `marketing/notif-swipe-916` | v4 rendered 5 Nov, with sound. |
| ScienceRoyale walkthrough | `marketing/scienceroyale` | v2 sent 12 Nov. Later fixes (shorter cut, new flashcard and textbook) are in preview, not rendered. |
| "The Pump (London, 1854)" story reel | `marketing/the-pump-1854` (on the wip branch) | 2D v1 and 3D v1 both exported 21–22 Nov, with your fact-check done. |
| "14 Hours" case-POV reel (pulmonary embolism quiz) | `video_animation/14-hours` on Imelda's Mac | Storyboard only. Before building it, check that the case exists in the question bank, because the reel ends with "Find the answer in MedRoyale". |
| Older pieces | `marketing/motion`, `flow-7s`, `iphone-hero`, `card-rays`, `walkthrough-screen-only`, `hook-wk-oct26`, `flow-hero-6-taps` | Done, kept for reference. |

Rules Imelda followed (keep them for brand consistency):

- Usernames in videos are only `imeldaa` and `ikhsansdq`. The notification sting uses `qs2medic`.
- Home screen stats are never blank: Weekly Rank #23, Daily Streak 7 🔥.
- Every notification banner gets a notification sound.
- The phone stays flat (no 3D tilt). In-app moments stay inside the phone. The last frame is clean.
- The review flow is HTML preview → approve → render.

## 4. Weekly trial reel plan for @medroyaleuk

Each week Imelda picked old 1v1 reels, wrote new hooks and posted them as trial reels. The process ran in Claude sessions with Notion tables (see the Notion row in the accounts table). Notes and renders are in `automation/` on her Mac; only `sync_sources.py` there is code.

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

The Web Editor (section 1) was built to replace this manual process.

## 5. Other things on Imelda's Mac

- `cursor-talk-to-figma-mcp`: a public tool Imelda used to pull screens from Figma. It is not MedRoyale's own code and is not needed.
- `media/`: raw footage and Adobe project files. Not backed up.
- `website-automation/docs`: the original plan for the Web Editor (in Indonesian), also copied into this repo under `docs/plan/`.

## Questions Imelda can still answer before she leaves

- How to give you or a developer access to the GitHub repo.
- Which finished video files you want sent to the office Drive.
- What any hook, style or video decision above was based on.
