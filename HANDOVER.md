# MedRoyale handover from Imelda

For: Aamir. Written 14 December 2026. Imelda's last day is the end of December 2026.

This page lists everything Imelda made for MedRoyale: where it lives, what state it is in, and which accounts must move to the office before she leaves.

## Do these first (before the end of December)

1. **Get access to this repo for whoever will edit the website videos.** The sources of the two animated videos on medroyale.co.uk, with a step-by-step guide, are in [marketing/landing-videos/](marketing/landing-videos/README.md) (section 1).
2. **Take over the accounts** in the table below.
3. **Ask Imelda for any other finished video file you want to keep.** Rendered MP4s of the marketing videos exist only on her Mac and are not backed up anywhere (her decision).

## Accounts to take over

| Account | What it is used for | Whose name today | What to do |
| --- | --- | --- | --- |
| GitHub `Medroyale/medroyale-landing-page` | The website medroyale.co.uk (code and the finished video files) | Office organisation | Nothing to move. Imelda only has access as a maintainer; remove her when she leaves. |
| GitHub repo `imeldamayanti/medroyale-automation` (private) | Sources of the website's animated videos (`marketing/landing-videos/`) and of all the marketing videos (`marketing/`, versions as git tags) | Imelda (personal) | **Stays on Imelda's GitHub for now** (her decision). Ask her for access, or for a transfer to the `Medroyale` GitHub organisation later. |
| Vercel "Imelda's projects" | Test copies of the website: `medroyale-landing-page`, `medroyale-landing-page-preview`, `medroyale-landing-hero-testing`, plus `medroyale-web-editor-demo` | Imelda | The live website is **not** here: it runs on the office Vercel account. Nothing needs to move; these can be deleted. |
| ElevenLabs | The voiceover in the marketing videos (voice "Verity") | Imelda | Use an office account and key for new voiceovers. |
| Notion (Imelda's own workspace) | "MedRoyale PRD" (a copy, because Imelda is only a guest in the office workspace) and the page "[Claude] Content ideas with Imelda" with the tables `Assignments (1)` and `IG Sources` used for the weekly trial reel plan | Imelda | Export or duplicate these pages into the office workspace before she leaves. |

## 1. Animated videos on the website (most important)

Imelda made the two animated videos on medroyale.co.uk:

- **The home hero card:** the app walkthrough in the blue card at the top of the home page, 56.8 s with music. It is the only home hero since card A won the A/B/C test (3 Dec 2026).
- **The /download-app phone:** a 3D phone showing find a match → swipe to answer → filter the leaderboard, a 12 s silent loop.

| Home hero card (live) | /download-app phone (live) |
| --- | --- |
| ![Home hero card](marketing/landing-videos/preview/home-hero-card.gif) | ![Download-app phone](marketing/landing-videos/preview/download-app-phone.gif) |

More screenshots and both full videos are in [marketing/landing-videos/README.md](marketing/landing-videos/README.md#what-they-look-like).

**Everything needed to change them is in this repo, folder [marketing/landing-videos/](marketing/landing-videos/README.md).** The website repo only holds the finished files. The folder holds:

- the HyperFrames projects (HTML that renders to video);
- the app screens, fonts, music and the raw screen recording;
- the scripts that layer and encode the final files;
- a README with what is live, the exact commands, and the rules learned the hard way. For example: always give a new file a new `-vN` name, because the site caches videos forever, and the blue matte must be `#0049DF` or the card shows as a box.

Anyone comfortable with a terminal can follow it. A developer on the website team is the natural owner.

Unfinished hero work is saved on branches in the website repo `Medroyale/medroyale-landing-page`. None of it is merged or reviewed, and the README lists what each branch holds:

- `wip/handover-hero-card-2k`
- `wip/handover-hero-web`
- `wip/handover-hero-color-match`
- `wip/handover-hero-leaderboard-flow`
- `wip/handover-hero-on-staging`

## 2. Marketing videos

All made with HyperFrames. The sources are in `imeldamayanti/medroyale-automation` under `marketing/`, one folder per video, with versions as git tags such as `flow-light@v6`. The rendered MP4s, voiceover audio and screen recordings are only on Imelda's Mac.

| Video | Folder | Last state |
| --- | --- | --- |
| App walkthrough ("flow light"), 9:16 | `marketing/flow-light` | v6 with "Current/Best win streak" labels, rendered 11 Nov (56.8 s). The Home "games left" banner and "Give a month, get a month" card are waiting on new app screen designs. |
| App Store ad, 1920×1280 | `marketing/appstore-ad` | Final = v9d with voiceover and music (26.5 s), exported 5 Nov. |
| App Store header ("Medical revision. Made social.") | `marketing/appstore-header` | v1 rendered 4 Nov (12.8 s). A later 3-shot rework (about 9 s) is in preview only, not rendered. |
| Notification + swipe sting, 4 s | `marketing/notif-swipe-916` | v4 rendered 5 Nov, with sound. |
| ScienceRoyale walkthrough | `marketing/scienceroyale` | v2 sent 12 Nov. Latest render v5 (13 Nov, 52.8 s) has the shorter cut, the new flashcard and the new textbook. |
| "The Pump (London, 1854)" story reel | `marketing/the-pump-1854` on branch `wip/handover-vercel-blob-and-the-pump` | 2D v1 and 3D v1 both exported 21–22 Nov, with your fact-check done. |
| "14 Hours" case-POV reel (pulmonary embolism quiz) | `video_animation/14-hours` on Imelda's Mac | Storyboard only. Before building it, check that the case exists in the question bank, because the reel ends with "Find the answer in MedRoyale". |
| Older pieces | `marketing/motion`, `flow-7s`, `iphone-hero`, `card-rays`, `walkthrough-screen-only`, `hook-wk-oct26`, `flow-hero-6-taps` | Done, kept for reference. |

### What they look like

Screenshots from the latest render of each video (from left to right in time).

**App walkthrough ("flow light"), 9:16**
![App walkthrough](docs/handover/app-walkthrough-flow-light.jpg)

**App Store ad, v9d**
![App Store ad](docs/handover/appstore-ad.jpg)

**App Store header, v1**
![App Store header](docs/handover/appstore-header.jpg)

**Notification + swipe sting**
![Notification + swipe sting](docs/handover/notif-swipe-sting.jpg)

**ScienceRoyale walkthrough, v5**
![ScienceRoyale walkthrough](docs/handover/scienceroyale.jpg)

**"The Pump (London, 1854)": 2D paper-collage version (top) and 3D clay version (bottom)**
![The Pump 2D](docs/handover/the-pump-2d.jpg)
![The Pump 3D](docs/handover/the-pump-3d.jpg)

**"14 Hours": storyboard v2 (stickman style; the notes on it are in Indonesian)**
![14 Hours storyboard](docs/handover/14-hours-storyboard.jpg)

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

The hook covers from that last week, with the new hook box at the top of each reel. Three were scheduled; the second ("Two F2s…") was not posted:

![Trial reel covers, week of 9 November](docs/handover/trial-reel-covers.jpg)

## 4. Other things on Imelda's Mac

- `media/`: raw footage and Adobe project files. Not backed up.

## Questions Imelda can still answer before she leaves

- How to give you or a developer access to the marketing video repo.
- Which finished video files you want sent to the office Drive.
- What any hook, style or video decision above was based on.

## 5. Web editor tool (technical notes)

> Merged here from the old `docs/HANDOVER.md` (written 2026-11-10, auto-post sections added 2026-11-19). Everything was merged into `main` through PR #1, so the branch table under "Current state" is outdated; the rest still applies.

Written 2026-11-10. Read this first, then `docs/plan/2026-11-09-website-automation-plan.md` (the product plan, in Indonesian) and `styles/STYLE-SPEC.md`.

### What this is

This is an internal web tool for MedRoyale's "Medic vs Medic" 1v1 quiz reels on Instagram (@medroyaleuk). Imelda (builder) or Aamir (her boss, UK, the main user) drops a raw 1v1 video, and a local AI engine transcribes and analyses it. Then the user:

1. picks a hook, informed by the account's past hooks and their retention;
2. checks the first frame;
3. corrects the AI's edit (captions, questions, who spoke, right/wrong);
4. schedules the post.

The end goal is a reel rendered to MP4, saved to the office Google Drive and auto-posted as an Instagram trial reel, so Aamir can run it without Imelda.

### Current state (all local, nothing hosted)

Everything runs on Imelda's Mac. The repo is on GitHub (see Links below); clone it on another machine.

The branches are stacked; each one builds on the previous, and none is merged:

| Branch | Adds |
| --- | --- |
| `main` | the implementation plan doc only |
| `feat/t01-t02-prototype` | monorepo + clickable prototype on mock data |
| `feat/styles-blue-black` | measured Blue/Black overlay styles |
| `feat/real-upload-caption-edit` | real file upload + hand-editable captions/questions |
| `feat/local-ai-engine` (**HEAD, latest**) | local AI engine, transcript-first hooks, exact Instagram safe zone |

There are 159 tests, all passing: contracts 51, engine 33, web 75. `pnpm build` is clean.

### Run it

```bash
cd web-editor
pnpm install          # pnpm 11, Node 26; pnpm-workspace.yaml has allowBuilds.esbuild: true
pnpm dev              # web on http://localhost:5180 + engine on 127.0.0.1:5181
pnpm test
pnpm build
bash scripts/copy-samples.sh   # optional mock-data sample videos (gitignored)
```

The engine needs these on the machine:

- `ffmpeg` and `ffprobe`;
- `whisper-cli` (Homebrew `whisper-cpp`);
- the model `~/.cache/hyperframes/whisper/models/ggml-small.en.bin` (or set `WHISPER_MODEL`);
- the `claude` CLI, logged in to Imelda's Claude subscription.

Login is fake for now ("Continue as Aamir / Imelda").

### Architecture (not MVC)

Three runtimes share one contracts package. See `ARCHITECTURE.md`.

- **`packages/contracts`** (`@mr/contracts`) holds zod schemas and pure rules shared by everything:
  - `Video`, `Edl` (the edit decision list), `Reel`, `Week`, `Analysis`;
  - the status machine: `advance` (compare-and-set via `expected`), `revise`, `finishAnalysis`;
  - the hook no-repeat rule `findHookConflict` (no exact repeat, and no run of 4 or more shared consecutive words), with a maximum of 8 words;
  - `overlayAt` (what is on screen at time t);
  - `analysisToEdl` and `screenHooks`.
- **`apps/web`** is a Vite + React 19 SPA in feature folders.
  - The UI talks only to the `DataSource` port. Today that is `MockDataSource`, which keeps everything in memory, so **video list, hooks and edits are lost on refresh**.
  - `data/engine.ts` calls the engine through Vite's proxy (`/api`, `/media`).
  - Screens: Board, the video wizard (upload/AI watching → hook → first frame → edit → schedule), Calendar, Recap, Styles.
- **`apps/engine`** is a local Node HTTP server (`tsx src/server.ts`, bound to 127.0.0.1 only). Data lives in `web-editor/.data/videos/<id>/` (gitignored).
  - The pipeline:
    1. ffprobe the duration;
    2. ffmpeg to a 16 kHz wav;
    3. whisper.cpp `-ojf` transcript;
    4. ffmpeg frames every ~6 s (max 12) tiled into ONE contact sheet image (`frames/sheet.jpg`), so Claude reads one image, not one per frame;
    5. `claude -p` with `--json-schema` (`src/schema.ts`), model `claude-sonnet-5-5` (override with `CLAUDE_MODEL`), effort `medium`, `--allowedTools Read --add-dir <frames>`, isolated with `--setting-sources project --strict-mcp-config --disable-slash-commands --no-session-persistence`.
  - `src/claude.ts` exposes a `Brain` interface, so it can be swapped for the Anthropic API SDK later (`CLAUDE_AUTH=oauth|api_key` is the plan).
  - Transcript is cleaned first (`cleanTranscript`: filler words, nothing before the cut). The model writes only `BrainOutputSchema`; `finalizeAnalysis` (contracts) then sets `trimIn` (question 1 start minus 0.3 s) and `trimOut`, strips fillers from captions, and derives `scoreEvents` and `sfx` from the verdicts. Turns, tokens and cost of each run are saved as `usage` in `status.json`.
  - Cache (`src/cache.ts`, `.data/cache/<sha256 of the video bytes>/`): the whisper transcript is saved per video, and Claude's answer per exact prompt, so running the same video again (even renamed) costs no whisper and no tokens. `POST .../analyze` with `"fresh": true` asks Claude again. `status.json` has `cache: { transcript, analysis }`.
  - One job runs at a time. A job that was mid-run when the engine started is marked failed (`src/stale.ts`).
  - Routes:

    | Route | Does |
    | --- | --- |
    | `POST /api/videos?name=` | raw file bytes in, returns `{id, src}` |
    | `POST /api/videos/:id/analyze` | body `{episode, postedHooks, pastHooks}` |
    | `GET /api/videos/:id/status` | job state, analysis, transcript, timings |
    | `GET /media/:id` | the raw video, with Range support |

### Decisions already made (don't re-ask)

- **People and access.** The users are Imelda and Aamir, and either can approve any step. UI copy is in English; time is shown in UK first, then WITA.
- **Data.** The database will be a **new** Google Sheet on the office account, not Aamir's "Reel posting queue". Notion is retired. Draft and final videos go to the office Google Drive.
- **Hosting.** Hosting will be free tier only: Cloudflare Pages + Worker, GitHub Actions for heavy jobs. It is locked; ask Imelda before paying for anything.
- **Accounts.** GitHub, Cloudflare, Google Cloud (project "Imperium"), the Meta app and the Claude seat are on Imelda's accounts. The Sheet and Drive files are on the office account.
- **Claude.** Imelda wants her Claude subscription, not a paid API key. Anthropic's terms say a hosted service used by others should use an API key; this risk is in plan §9.1. Locally on her own Mac via Claude Code it is her personal use.
- **Styles.** Two styles, **Blue** (reference reel DVV3D81DHUB) and **Black** (DV1bJFyjDOt), white Montserrat with an outline.
  - **All subtitles (speech and question) are centred** and sit low (question 68.2%, speech ~80%), even under Instagram's UI (Imelda, 2026-11-10).
  - A **correct answer is green `#00F820`**; a wrong answer is red.
  - Questions are numbered.
  - Names and scores sit above the players.
  - Names, scores and the hook stay inside the exact **Instagram safe zone**: 250 px top, 420 px bottom, 70 px left, 55 px right down to y = 1110 px, then 193 px. `safeZone.test.ts` enforces this.
- **Hooks.** The AI must understand the video first (transcript and summary shown on the hook step), and ideas must build on past hooks with their views/retention. The rule that works: rank contrast + a teasing statement, at most 8 words, no question, score, spoiler or bare names. Never repeat a posted hook.

### Verified facts

- A 143 s reel takes about 2 minutes: transcribe 4.4 s, frames 0.7 s, Claude about 117 s.
- **whisper small.en badly mishears medical terms** ("A hemicolangitis" for ascending cholangitis, "attention pneumophorex" for tension pneumothorax, "Eutectych" for ectopic), so Aamir's objection is real. Claude fixes them and lists every fix (24–29 per video), and the edit step shows that list.
- **Who spoke and right/wrong are not stable between runs.** The same video gave "NMDA receptor" and "Decompression" opposite verdicts in two runs. A human must check them before approving.
- Aamir has no unedited 1v1 videos, and he doubts the AI can caption medical speech. A question-bank export from him would remove the transcript dependency for question text.

### Next tasks (suggested order)

1. **D: render MP4.** Build HyperFrames templates (Blue/Black) that read the `Edl` and render 1080×1920 with audio ≤ 128 kbps (the Instagram API limit). The browser overlay in `apps/web/src/features/preview/{Overlay,styles}.ts` is the visual spec. Imelda's rule: show an HTML preview first, she reviews, then render.
2. **Persist web data** (local JSON via the engine, or start the Sheet adapter) so refresh does not lose videos.
3. **Show Claude usage per run** in the UI (it is already saved as `usage` in `status.json`) and compare a run before/after the token cuts.
4. **Measure accuracy (T23).** Compare engine output to captions Aamir already made, then decide where manual checks are mandatory.
5. **Make "Ask for a change" real.** Today it only logs. It should send a revision request to the engine.
6. Build the intro card, end-card bracket, MedRoyale logo, £100 badge and "Powered by MedRoyale" tagline.
7. Backend tickets from the plan: T09–T12 (Sheet, Drive, login, Worker), T04/T05/T18 (AI and render on GitHub Actions), T10–T11 (Notion migration, daily insights sync), T17, T19–T20 (posting; Aamir must decide about two posters on one account), T21–T22, then Cloudflare hosting.

### Links from Imelda (2026-11-10)

- GitHub repo (private, `origin`; all 5 branches pushed 2026-11-10): https://github.com/imeldamayanti/medroyale-automation.git
- Office Drive folder: https://drive.google.com/drive/folders/1YyH_fsbzNn6yhaKGLkVLc_Cxl1WNvVA9?usp=sharing (the service account must be added as a member before T09 can write to it)
- New Google Sheet (office account, the database from plan §6; tabs are not created yet, that is T09): https://docs.google.com/spreadsheets/d/1Djz8fDXDh_ijjL9-entizxGCcn2BD3_dLKSte3-QF-k/edit?usp=sharing

### Waiting on Imelda or Aamir

- Question-bank access.
- Aamir's decision about two posters on one account.

### Rules for working here

- Never modify `../automation/` or `../website-automation/`. Read and copy only.
- No video, image or `.env` in git.
- Restart the web dev server after changing `vite.config.ts` (the proxy). Don't run the engine in watch mode, because a restart kills running jobs.
- Imelda writes in casual Indonesian; reply in Indonesian, keep it short, and say the plan before multi-step file work.
- Test-first: every behaviour change gets a failing test first.

### Auto-post to Instagram (built 2026-11-19, dry-run by default)

- Code: `apps/engine/src/igPublish.ts` (tests: `igPublish.test.ts`), wired in `server.ts`. Every minute it looks at saved videos and posts a **`ready`, approved** (`scheduleApprovedBy`) video whose `postAtUk` has come, once (`igMediaId`), as a trial reel (`trial_params` = the video's `trialStrategy`).
- Modes, set with `IG_AUTOPOST` in `web-editor/.env`: `off`, `dry-run` (default: only logs what it would post), `live`. Status of the last pass: `GET /api/instagram/post-status`.
- Never posts a video more than `IG_MAX_LATE_HOURS` (default 3) past its time: it would land at the wrong time of day. Such a video stays `ready` and shows as `late` in the status; re-schedule it to post it.
- Flow: create a resumable Reels container → upload the exported MP4 → wait for `FINISHED` → `media_publish` → read the permalink. The video is `posting` before anything is sent. A failure before publish puts it back to `ready` with the reason in `error`; a failure at publish makes it `failed` (it may have gone up: check Instagram before retrying).
- `ready` needs the final MP4 on Drive (`finalDriveId`). A video approved before its last export has no Drive copy yet until "Send to Google Drive" is used or it is exported again.
- Not verified against a real post yet: that @medroyaleuk may use `trial_params` through the API. The token has the publish scope (checked with `content_publishing_limit`). Poster Aamir also posts to this account: keep slot times apart.
- Not built: a screen for the status, token refresh (long-lived tokens last about 60 days).

### Auto-post without the Mac (cloud poster, built 2026-11-19)

Instagram's API cannot schedule a post (checked: no scheduling parameter in the reference or changelog; a `scheduled_publish_time` makes the post go out at once). So something must be running at the post time. The poster is that something, on GitHub Actions, so the Mac can be off.

- **Arm it.** On the Board, Scheduled column, press **Auto-post this week**: every approved video of this UK Monday-Sunday week gets `autoPost: true` (a video too far past its time is skipped). Nothing posts without it. **Turn off** disarms the week.
- **Where it runs.** `.github/workflows/ig-poster.yml` runs `pnpm --filter ./apps/engine poster` every 5 minutes from 17:00 to 19:55 UTC, which is 01:00 to 03:55 WITA, the hours posts go out (about 1,100 of the 2,000 free minutes of a private repo). GitHub can start a run a few minutes late, so a post may go out up to ~10 minutes after its time. If post times move outside 01:00-03:00 WITA, change the hours in the workflow. For exact minutes use a real server instead (same command).
- **How.** The poster reads the videos the Mac saved on Drive (`_data/<id>.json`, read only), downloads the exported MP4 (`finalDriveId`), posts it as a trial reel, and writes the result to Drive `_posted/<id>.json` (status, `igMediaId`, `permalink`, `error`). The Mac copies `_posted` back onto its records every minute (`pullPosted`), so the Board shows Posted. A result in `_posted` always wins over an older copy of the video, so a post is never repeated.
- **Setup, once.**
  1. The workflow file must be on the default branch (`main`): GitHub ignores schedules on other branches.
  2. Secrets, from `web-editor/` (the values are read from `.env` and the Google login file and never printed):
     ```bash
     for k in IG_ACCESS_TOKEN GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET GOOGLE_DRIVE_FOLDER_URL; do
       grep -m1 "^$k=" .env | cut -d= -f2- | tr -d "\"'" | gh secret set "$k"
     done
     node -p "require('./.data/google-token.json').refreshToken" | gh secret set GOOGLE_REFRESH_TOKEN
     ```
  3. Test first: run the workflow by hand (Actions > Instagram poster > Run workflow). With no variable it is a dry run: it lists what it would post and posts nothing.
  4. Go live: `gh variable set IG_AUTOPOST --body live`. Then set `IG_AUTOPOST=off` in the Mac's `.env` and restart the engine, so only one poster exists.
- **Same command on the Mac:** `IG_AUTOPOST=dry-run pnpm --filter ./apps/engine poster` (uses the engine's own Google login).
- **Watch for.** The Instagram token lasts about 60 days (renew it, then `gh secret set IG_ACCESS_TOKEN`). If the Google OAuth app is in "Testing" mode, its refresh token expires after 7 days (`invalid_grant` in the run log): publish the app or make it Internal.
