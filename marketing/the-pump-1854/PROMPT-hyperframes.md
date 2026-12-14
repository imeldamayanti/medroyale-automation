# Prompt: build "The Pump" with HyperFrames (new session)

Copy everything inside the block below into a new Claude Code session opened in `Documents/MedRoyale`.

```
/hyperframes

Build the animated IG trial reel "The Pump (London, 1854)" for MedRoyale with HyperFrames.

## Read first
- web-editor/marketing/the-pump-1854/PLAN.md: story, VO (section 5), fact-check list (section 6), caption, rules.
  Sections 3-4 (vox-director / Atlas) are OBSOLETE: we build in HyperFrames, with no AI image generation.
- web-editor/marketing/the-pump-1854/beats.json: 10 beats / 19 shots. Per shot: dur, shot_size,
  camera_move, element_motion, narration. Timing source of truth = 71 s total.
- web-editor/marketing/the-pump-1854/storyboard.html: the APPROVED storyboard (Imelda, 19 Nov 2026).
  19 inline SVG paper-collage frames, made by tools/gen_sb.py (defs: filters cut/torn/grain,
  patterns, symbols doc/pump/coffin/barrel/tankard/bact/micro).
- web-editor/marketing/appstore-header/: an earlier HyperFrames project of ours. Copy its structure
  (compositions/, assets/, boards/, SPEC.md, hyperframes.json) and use the pinned version npx hyperframes@0.9.8.

## Goal
- Output: 1080x1920 (9:16), 30 fps, about 71 s. Project folder: web-editor/marketing/the-pump-1854/hf/.
- Audience: UK medical students who don't follow us yet (IG trial reel).
- Look: Vox-style paper collage, matching the storyboard. The frames become real animated layers:
  1. Refactor tools/gen_sb.py so every collage element is its own SVG layer/group with an id
     (doctors, fog, map, pump, coffins, barrels, bacteria, headline banner, seal...).
  2. Animate those layers. Do not use flat screenshots.
- Each shot: one camera move from beats.json (push_in / pull_out / pan / tilt / parallax / element /
  static), plus the element_motion written for that shot.
- Paper motion: pieces slide, flap, pop or settle like rigid paper. A little stop-motion jitter is fine.
  No morphing.
- Shot "b" frames are cut-ins: zoom into the shot "a" scene, as the storyboard shows.
- Keep the paper grain, halftone dots, torn edges and drop shadows. Fonts: Georgia-style serif for
  headlines, SF Pro / Helvetica for the hook and quiz.

## Text overlays (crisp, on top of the collage)
- Hook, on screen by 0.5 s and held until 3.5 s, in a white box near the top:
  "Every doctor blamed the air. Except one."
- Beat 10: the quiz card, F2 vs REGISTRAR + 4 options (A Shigella, B V. cholerae, C E. coli O157,
  D C. difficile). Do NOT reveal the answer.
- Last 1.5 s: MedRoyale end card (app icon + "1v1 UKMLA battles" + App Store badge). Take the app icon
  and wordmark from web-editor/marketing/appstore-header/assets/brand/.
- Keep everything inside the Reels safe zone. Leave the bottom ~320 px and the right ~120 px clear
  of key text.

## Audio
- VO = ElevenLabs Verity (voice oW8bn5YtBB89X2nJ0DT9, model eleven_v4). The key is in
  web-editor/marketing/flow-light/.env (gitignored; never print it).
  Use the VO lines from PLAN.md section 5, one clip per beat.
- Read "MedRoyale" as two words: "Med Royale" ("Roy-AL").
- Send Imelda the audio candidates FIRST, before putting them in the video.
- Music: dark Victorian chamber strings with a slow ticking pulse, ending in playful pizzicato on the
  quiz. Duck it under the VO. Target about -16 LUFS. Look at the earlier mix scripts in
  appstore-ad/tools/storyboard-build/ (mix_vo_v9.py) to see how we did it.
- Small paper SFX are fine: paper slap on banners, a clank when the handle comes off, a tick on the
  stopwatch.

## Workflow (Imelda's rules: do not skip a gate)
1. Plan: write SPEC.md (layers per shot, timings, motion) and show it to me.
2. Static boards: render a still at the key pose of each shot (`hyperframes snapshot`) and give me a
   review page. Wait for my OK.
3. VO candidates: send them, wait for my pick.
4. Motion: build the compositions and preview in HyperFrames Studio. Wait for my OK.
5. Render the MP4 ONLY when I say "export" (`render -q delivery`). Then extract frames and check:
   the first frame at 0.4 s, every cut, and the last frame.
- One shot / composition at a time is fine, but show me the progress.
- Before rendering, check the facts in PLAN.md section 6. If Aamir hasn't confirmed them yet,
  ask me before you render.
- Do not touch other projects in web-editor/marketing/. Do not commit unless I ask.

## Done means
- hf/renders/the-pump-v1.mp4 (1080x1920, about 71 s, about -16 LUFS) plus a cover PNG (1080x1920:
  "LONDON, 1854 / THE PUMP" + the hook).
- The caption from PLAN.md, ready to paste.
- A short note in PLAN.md: what was built and where the files are.
```
