# Handover: MedRoyale Web Editor

Written 2026-11-10. Read this first, then `docs/plan/2026-11-09-website-automation-plan.md` (the product plan, in Indonesian) and `styles/STYLE-SPEC.md`.

## What this is

This is an internal web tool for MedRoyale's "Medic vs Medic" 1v1 quiz reels on Instagram (@medroyaleuk). Imelda (builder) or Aamir (her boss, UK, the main user) drops a raw 1v1 video, and a local AI engine transcribes and analyses it. Then the user:

1. picks a hook, informed by the account's past hooks and their retention;
2. checks the first frame;
3. corrects the AI's edit (captions, questions, who spoke, right/wrong);
4. schedules the post.

The end goal is a reel rendered to MP4, saved to the office Google Drive and auto-posted as an Instagram trial reel, so Aamir can run it without Imelda.

## Current state (all local, nothing hosted)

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

## Run it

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

## Architecture (not MVC)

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

## Decisions already made (don't re-ask)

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

## Verified facts

- A 143 s reel takes about 2 minutes: transcribe 4.4 s, frames 0.7 s, Claude about 117 s.
- **whisper small.en badly mishears medical terms** ("A hemicolangitis" for ascending cholangitis, "attention pneumophorex" for tension pneumothorax, "Eutectych" for ectopic), so Aamir's objection is real. Claude fixes them and lists every fix (24–29 per video), and the edit step shows that list.
- **Who spoke and right/wrong are not stable between runs.** The same video gave "NMDA receptor" and "Decompression" opposite verdicts in two runs. A human must check them before approving.
- Aamir has no unedited 1v1 videos, and he doubts the AI can caption medical speech. A question-bank export from him would remove the transcript dependency for question text.

## Next tasks (suggested order)

1. **D: render MP4.** Build HyperFrames templates (Blue/Black) that read the `Edl` and render 1080×1920 with audio ≤ 128 kbps (the Instagram API limit). The browser overlay in `apps/web/src/features/preview/{Overlay,styles}.ts` is the visual spec. Imelda's rule: show an HTML preview first, she reviews, then render.
2. **Persist web data** (local JSON via the engine, or start the Sheet adapter) so refresh does not lose videos.
3. **Show Claude usage per run** in the UI (it is already saved as `usage` in `status.json`) and compare a run before/after the token cuts.
4. **Measure accuracy (T23).** Compare engine output to captions Aamir already made, then decide where manual checks are mandatory.
5. **Make "Ask for a change" real.** Today it only logs. It should send a revision request to the engine.
6. Build the intro card, end-card bracket, MedRoyale logo, £100 badge and "Powered by MedRoyale" tagline.
7. Backend tickets from the plan: T09–T12 (Sheet, Drive, login, Worker), T04/T05/T18 (AI and render on GitHub Actions), T10–T11 (Notion migration, daily insights sync), T17, T19–T20 (posting; Aamir must decide about two posters on one account), T21–T22, then Cloudflare hosting.

## Links from Imelda (2026-11-10)

- GitHub repo (private, `origin`; all 5 branches pushed 2026-11-10): https://github.com/imeldamayanti/medroyale-automation.git
- Office Drive folder: https://drive.google.com/drive/folders/1YyH_fsbzNn6yhaKGLkVLc_Cxl1WNvVA9?usp=sharing (the service account must be added as a member before T09 can write to it)
- New Google Sheet (office account, the database from plan §6; tabs are not created yet, that is T09): https://docs.google.com/spreadsheets/d/1Djz8fDXDh_ijjL9-entizxGCcn2BD3_dLKSte3-QF-k/edit?usp=sharing

## Waiting on Imelda or Aamir

- Question-bank access.
- Aamir's decision about two posters on one account.

## Rules for working here

- Never modify `../automation/` or `../website-automation/`. Read and copy only.
- No video, image or `.env` in git.
- Restart the web dev server after changing `vite.config.ts` (the proxy). Don't run the engine in watch mode, because a restart kills running jobs.
- Imelda writes in casual Indonesian; reply in Indonesian, keep it short, and say the plan before multi-step file work.
- Test-first: every behaviour change gets a failing test first.

## Auto-post to Instagram (built 2026-11-19, dry-run by default)

- Code: `apps/engine/src/igPublish.ts` (tests: `igPublish.test.ts`), wired in `server.ts`. Every minute it looks at saved videos and posts a **`ready`, approved** (`scheduleApprovedBy`) video whose `postAtUk` has come, once (`igMediaId`), as a trial reel (`trial_params` = the video's `trialStrategy`).
- Modes, set with `IG_AUTOPOST` in `web-editor/.env`: `off`, `dry-run` (default: only logs what it would post), `live`. Status of the last pass: `GET /api/instagram/post-status`.
- Never posts a video more than `IG_MAX_LATE_HOURS` (default 3) past its time: it would land at the wrong time of day. Such a video stays `ready` and shows as `late` in the status; re-schedule it to post it.
- Flow: create a resumable Reels container → upload the exported MP4 → wait for `FINISHED` → `media_publish` → read the permalink. The video is `posting` before anything is sent. A failure before publish puts it back to `ready` with the reason in `error`; a failure at publish makes it `failed` (it may have gone up: check Instagram before retrying).
- `ready` needs the final MP4 on Drive (`finalDriveId`). A video approved before its last export has no Drive copy yet until "Send to Google Drive" is used or it is exported again.
- Not verified against a real post yet: that @medroyaleuk may use `trial_params` through the API. The token has the publish scope (checked with `content_publishing_limit`). Poster Aamir also posts to this account: keep slot times apart.
- Not built: a screen for the status, token refresh (long-lived tokens last about 60 days).

## Auto-post without the Mac (cloud poster, built 2026-11-19)

Instagram's API cannot schedule a post (checked: no scheduling parameter in the reference or changelog; a `scheduled_publish_time` makes the post go out at once). So something must be running at the post time. The poster is that something, on GitHub Actions, so the Mac can be off.

- **Arm it.** On the Board, Scheduled column, press **Auto-post this week**: every approved video of this UK Monday-Sunday week gets `autoPost: true` (a video too far past its time is skipped). Nothing posts without it. **Turn off** disarms the week.
- **Where it runs.** `.github/workflows/ig-poster.yml` runs `pnpm --filter ./apps/engine poster`. It no longer checks every few minutes: Upstash QStash starts it at each post time (see "Wake-ups with QStash" below), so a post goes out about 1 minute after its time (GitHub runner start). A cron once a day at 19:30 UTC (03:30 WITA) is only a backup for a missed wake-up.
- **How.** The poster reads the videos the Mac saved on Drive (`_data/<id>.json`, read only), downloads the exported MP4 (`finalDriveId`), posts it as a trial reel, and writes the result to Drive `_posted/<id>.json` (status, `igMediaId`, `permalink`, `error`). The Mac copies `_posted` back onto its records every minute (`pullPosted`), so the Board shows Posted. A result in `_posted` always wins over an older copy of the video, so a post is never repeated.
- **Setup, once.**
  1. The workflow file must be on the default branch (`main`): GitHub ignores schedules and dispatches on other branches.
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

### Wake-ups with QStash (built 2026-11-22)

Instagram cannot schedule, so instead of a cron that checks every few minutes, the engine books ONE timed call per post time with Upstash QStash (free plan: 1,000 messages a day, delays up to 7 days, which a Monday-Sunday armed week fits). At that moment QStash calls GitHub's `workflow_dispatch` for `ig-poster.yml`, and one poster pass posts everything due.

- **Code.** `apps/engine/src/wakeups.ts` (tests: `wakeups.test.ts`), wired in `server.ts`. Bookings are kept in `.data/qstash-wakeups.json` (`{ "<post time, ISO UTC>": "<QStash message id>" }`). Two videos in the same slot share one wake-up.
- **When it syncs.** Right after **Auto-post this week** / **Turn off**, and every minute while the engine runs (local records only; it calls QStash only when a booking must change): armed → booked, re-scheduled → old one cancelled + new one booked, disarmed/posted → cancelled. An armed video already past its time (within `IG_MAX_LATE_HOURS`) gets a wake-up at once. A wake-up that fires for nothing is harmless: the pass finds nothing due.
- **The Mac must be on when arming or re-scheduling** (that is when bookings change). It does not need to be on at post time.
- **Status.** `GET /api/instagram/post-status` → `wakeups: { booked: [times], lastError }` (null when not set up).
- **Setup, once.**
  1. Upstash account (free) → QStash → copy `QSTASH_TOKEN` and `QSTASH_URL` into `web-editor/.env`.
  2. GitHub → Settings → Developer settings → Fine-grained tokens → repository `medroyale-automation` only, permission **Actions: Read and write**, nothing else → `GH_DISPATCH_TOKEN` in `.env`. QStash keeps this token to make the call, which is why its scope is that small. It expires: renew it and restart the engine (bookings made before keep the old token, so re-arm the week).
  3. The workflow change must be on `main` (GitHub only dispatches the default branch's workflow).
  4. Restart the engine. The log says `poster wake-ups: QStash → ...`; press **Auto-post this week** and check `wakeups.booked` in the status. The Upstash console (QStash → Messages/Logs) shows each booked call.
