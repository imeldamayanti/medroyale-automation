# Plan: reusable app-flow video (9:16)

Goal: the same video as MedRoyale (timing, camera, motion, audio) with new content. The first target is ScienceRoyale.

| Item | Value |
|---|---|
| Template | `/Users/imelda/Documents/MedRoyale/videos/medroyale-flow-light-v6-web-desktop/` (copy, never edit) |
| Project | `project/` inside this folder (created in Phase 1) |
| Tooling | HyperFrames CLI pinned at `hyperframes@0.8.96`, ffmpeg, Python 3, ElevenLabs (`.env`) |
| Output | 1080x1920 MP4, 60fps, H.264 + AAC, plus a 4K master |

**Gates:** stop for user approval after Phase 0, after Phase 5 (VO) and after Phase 7 (draft). Rendering and TTS cost time and credits.

## Phase 0: inputs and decisions

No tools are run in this phase.

1. Brand:
   - Name, and how it is spoken (`script.json` → `brand`, `tts_text`).
   - Logo as a transparent PNG.
   - Colours: background, accent (`--primary-hi`), success (`--green`).
2. App screens: every file in `FLOW.md`, exported at 804px wide in the same layout.
3. End cards: 8 images at 536x572, plus 8 labels.
4. Tier badges: 5 transparent PNGs at 1254x1254, plus their names. Keep the MedRoyale tiers if ScienceRoyale uses the same system.
5. Script: approve `SCRIPT.md`, then mirror it in `script.json`.
6. Confirm every line marked "confirm" in `SCRIPT.md` and `script.json`.

Check: run `python3 tools/gen_vo.py --dry-run`. Every line should print `ok`.

## Phase 1: create the project from the template

```bash
cd /Users/imelda/Documents/MedRoyale/videos/marketing-scienceroyale
rsync -a \
  --exclude renders --exclude review-fase-b --exclude storyboard \
  --exclude .hyperframes --exclude .thumbnails --exclude .env \
  --exclude SCENES.md --exclude VO_SCRIPT.md --exclude tools --exclude 'assets/vo' \
  ../medroyale-flow-light-v6-web-desktop/ project/
```

1. In `project/package.json` and `project/meta.json`, set the name and id to `marketing-scienceroyale`.
2. Run `npm run check` inside `project/`. It must pass exactly as it does for the template before anything is changed.
3. Read `project/CLAUDE.md` and load the `/hyperframes` skill before editing the composition.

## Phase 2: background and brand

1. **Background.** The template background is transparent (`#bg { display: none }`) because the website adds its own colour behind it. A social video needs an opaque background:
   - Show `#bg` with the brand background colour.
   - Set the same colour on `#fin-bg` and in `--bg`.
2. **Accents.** Change `--primary-hi` (caption accent, kicker, rings) and `--green` if the brand differs.
3. **Logo.** Replace `assets/figma/logo.png` and update its `alt`. If its aspect is far from 628x106, adjust the `#lg` size in the CSS.
4. **Fonts.** Keep Hanken and Inter unless the brand needs others, then swap the `@font-face` files in `assets/fonts/`.

## Phase 3: screens

1. Replace the files in `assets/figma-light/` with the ScienceRoyale exports, keeping the same names and sizes.
2. Open the preview with `npx hyperframes preview --background` and step through each scene.
3. If a button moved compared with MedRoyale, update its coordinates. All are in screen points (402x874), and each step has a `// S..` comment in `index.html`:
   - `tap(x, y, tMove, tTap)`: about 24 calls
   - `cam(sx, sy, …)`, `camTo(camState(sx, sy, …))`, `HC(sx, sy)`
   - Overlays placed in screen px: `#tick-ring`, `#opt-cover`, `#plus20`, `#hist-list`, `#typed`, and the `res-pill*` inline styles
4. Keep `camState` and `fitCam` unchanged. They keep the phone inside the frame.

## Phase 4: on-screen text

1. Captions in `#captions`, from `script.json` → `captions`.
   - Keep the markup: `.kick`, `.head`, one `.m > span` per word group, and `.acc` for the accent.
   - Keep the `id`s. The timeline animates them by `id`.
2. The other text listed in `SCRIPT.md`: swipe hints, tiers, end-card labels, `#typed` search text, `alt` and `<title>`.
3. Check that no caption line overflows the 1080px width.

## Phase 5: voiceover (ElevenLabs)

```bash
python3 tools/gen_vo.py --dry-run   # estimate only
python3 tools/gen_vo.py             # all 21 lines, uses credits
python3 tools/gen_vo.py 18 21       # regenerate single lines
python3 tools/gen_vo.py --reprocess # redo trim/tempo from saved mp3s, no credits
```

1. The clips are written to `project/assets/vo/vo01.wav` … `vo21.wav` as 48k mono with silence trimmed.
2. Each line prints `ok` or `TOO LONG`. Fix `TOO LONG` lines by shortening the text, or raise `tempo` (max 1.15).
3. Each line also prints a ready `<audio>` tag. Replace the matching `voNN` tag in `project/index.html` so `data-duration` matches the new clip. `data-start` stays the same.
4. Listen to the brand name. If `eleven_v4` mispronounces it, set `"model": "eleven_multilingual_v2"` on that line and regenerate.

Gate: the user approves the voice.

## Phase 6: music and SFX

1. Keep `assets/audio/beat-5675-duck.wav` and all SFX `<audio>` tags unchanged. The bed is pre-ducked at the VO start times, so it only fits while those times stay the same.
2. If any VO start time moved, rebuild the duck from the undocked bed, for example by side-chaining the bed against a VO mix with ffmpeg `sidechaincompress`. The template does not record how the duck was made, so compare it by ear with the original.

## Phase 7: check and draft

1. Run `npm run check` in `project/`. Expect 0 errors.
2. Frame audit: seek `window.__timelines.main` every 0.1s and confirm the `#phone` rect stays inside 1080x1920. The clamp should already guarantee this; the audit proves it.
3. Draft render:

```bash
npx --yes hyperframes@0.8.96 render --quality draft --output renders/draft.mp4
```

4. Make a contact sheet of one frame every 2 seconds for a quick review:

```bash
ffmpeg -i renders/draft.mp4 -vf "fps=1/2,scale=180:-1,tile=15x2" -frames:v 1 renders/draft-sheet.png
```

Gate: the user reviews the draft.

## Phase 8: final render

```bash
npx --yes hyperframes@0.8.96 render --fps 60 --quality high --resolution portrait-4k --output renders/master-4k.mp4
ffmpeg -i renders/master-4k.mp4 -vf "scale=1080:1920:flags=lanczos,format=yuv420p" \
  -c:v libx264 -profile:v high -preset slow -crf 18 -r 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -movflags +faststart renders/scienceroyale-flow-9x16.mp4
```

- The last MedRoyale 4K render took about 22 minutes.
- Check the final file: 56.75s, 1080x1920, 60fps, audio present, and the first and last frames look right.

## What keeps it "exactly the same"

- **Unchanged:** timeline, durations, camera, easing, SFX positions, bed, caption animation, end sequence.
- **Changed only:** images (same names and sizes), text, VO clips (each within its `max_dur`), colours and logo.
- **Things that break the timing:**
  - a VO line longer than `max_dur`
  - screens with a different layout (taps must move)
  - a caption that wraps to an extra line
  - adding or removing a step (needs the timeline shifted with `tl.shiftChildren`, as was done in MedRoyale v2)

## Later (not now)

Other aspect ratios (4:5, 1:1, 16:9) need a canvas change. The pattern is in `../medroyale-flow-light-v6-web-mobile/`, which has a custom canvas size.
