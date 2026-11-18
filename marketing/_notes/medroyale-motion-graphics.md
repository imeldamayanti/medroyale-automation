---
name: medroyale-motion-graphics
description: "MedRoyale (1v1 UKMLA quiz app) promo motion graphics built in HyperFrames from Figma \"Ngalcer\" frames; projects, versions, decisions, how assets were exported"
metadata:
  node_type: memory
  type: project
  originSessionId: 6147e860-69a9-475a-9ad8-94708c3d4dac
  modified: 2026-10-01T08:04:05.440Z
---

Imelda makes 9:16 promo motion graphics for MedRoyale (1v1 UKMLA quiz app; brief from Aamir: "find a match → no match, play a bot → answer one question → check question history"). Built with HyperFrames (HTML+GSAP → MP4) under `/Users/imelda/Documents/MedRoyale/videos/`.

Projects (as of 2026-10-01):
- `medroyale-motion/` — earlier 15s promo with ElevenLabs "Verity" UK voiceover (2026-09-29).
- `medroyale-flow-7s/` — flow video, dark phone screens. Current = v4, 10s. Older versions in `archive/` (v1 6.8s tap-to-answer, v2 6.8s, v3 10s stretched).
- `medroyale-flow-light/` — same v4 timeline, **dark background + light-mode phone screens**. Final render: `renders/medroyale-flow-light-10s.mp4` (1080×1920, 10s). Storyboard: `storyboard/storyboard-light.html`.

Figma source: file key `Hy5uUv7tx8a8ulvhlBCQXv` ("Ngalcer"). Frames: Home `280:1950`, Finding match `280:612`, Answer `280:718`, Result `280:1038`, Question history `280:1569` (`280:388` doesn't exist). Theme collection "Theme" has Light/Dark modes; Finding match + Result use hardcoded dark colors (no light variant), so for light mode they were color-remapped on temp copies.

How assets were made: no FIGMA_TOKEN, so via Figma MCP — clone frames into a temp section, edit states (timer 3s–7s, neutral vs correct answer, hide parts via opacity 0 not visible=false because auto-layout collapses), `rescale(2)`, get_screenshot → curl PNGs, then delete temp section. Imelda's original Figma frames are never modified (except `280:1950` set to Dark Mode at her request).

Confirmed decisions:
- Answers are chosen by **swiping right**, not tapping (card lifts out of phone, green wipe, ✓).
- Pacing: v1/v2 felt too fast; wants natural pacing, ~10s, few zoom-outs (only one, at "YOU WIN!"), gentle 1.3× camera moves, a few elements breaking out of the phone (answer card, YOU WIN), not all.
- Style: dark navy bg with blue glow (#2b3bcd), Hanken Grotesk headings + Inter, step captions, 120bpm synthesized beat + SFX.

**Why:** next chat continues iterating these videos. **How to apply:** resume from the project folders above; edit `index.html` timelines rather than rebuilding; reuse the temp-clone export method for new Figma states. See [[feedback-preview-before-video]].
