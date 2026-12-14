# The Pump (London, 1854): animated IG trial reel

Plan for running this in a separate chat.

> **Update 19 Nov 2026:** the storyboard was APPROVED. Production moved to **HyperFrames**: the SVG collage frames get animated directly, with no Atlas or AI images. Use `PROMPT-hyperframes.md` to start the new session. Sections 3–4 and 7 below (vox-director) are obsolete. The story, VO, fact-check and caption sections still apply.

> **Built 21 Nov 2026 (HyperFrames 0.9.8), exported after Aamir's fact-check:**
> - **Video:** `hf/renders/the-pump-v1.mp4`: 1080x1920, 30 fps, 64.07 s, H.264 + AAC, -15.6 LUFS. **Cover:** `hf/renders/the-pump-cover.png`.
> - **What changed from the plan:** the film is 64 s, not 71 s (each beat fitted to its voiceover so the silences are ~0.4 s); subtitles on every line at the bottom of the Reels safe zone, so the headline banners moved to the top; end card has the official App Store + Google Play badges.
> - **Audio:** ElevenLabs Verity (eleven_v4 t2 for beats 1-9, multilingual v2 for beat 10, which says "Med Royale" right), ElevenLabs Music strings bed ducked under the VO, 28 ElevenLabs paper SFX.
> - **Source:** `hf/SPEC.md` (approved spec), `tools/gen_layers.py` + `tools/pump_motion.py` (every collage piece as its own SVG layer + its motion), `hf/tools/` (gen_vo, pick_vo, gen_captions, gen_music, gen_sfx, mix), `tools/gen_cover.py`. Rebuild from `hf/`: pick_vo → gen_captions → mix → `python3 -I ../tools/gen_layers.py ..` → `npx hyperframes@0.9.8 render -q delivery`.
> - **Review pages:** `hf/boards/review.html` (boards), `hf/boards/vo-review.html` (VO takes). QA frames: `hf/renders/qa/sheet.jpg`.
> - **Caption below** now says "Free on the App Store and Google Play."

## 0. Goal

- **Video:** one animated trial reel (9:16, about 71 s) for UK medical students who don't follow @medroyaleuk yet.
- **Story:** the Broad Street cholera outbreak (Soho, 1854).
- **Ending:** a UKMLA question, then a CTA to MedRoyale.
- **Look:** Vox paper-collage style, made with the **vox-director** skill (https://github.com/Alisa0808/vox-director).
- **Success:** 3 s retention ≥ 63% (the account median is about 58%), plus comments with answers, saves, and shares. Compare it only against other trial reels.

## 1. Files in this folder

| File | What it is |
|---|---|
| `beats.json` | vox-director beat map: 10 beats, 19 shots, 71 s, VO, motion, and an image prompt per shot (`manual_prompt`) |
| `storyboard.html` | Storyboard: 19 hand-built SVG paper-collage sketches (story + framing). Final art comes from the bake-off. Generator lived in a session scratchpad (`gen_sb.py`) |
| `PLAN.md` | This file |

## 2. Rules from Imelda (do not break)

1. **Preview first, then video.** Each stage gets reviewed before the next stage starts. Don't render an MP4 until Imelda says "export".
2. **Hook in the first 0.5 s, max 8 words.** Write it as a teasing statement, not a medical question. Use: "Every doctor blamed the air. Except one." Check it against the hooks already posted (the OCR list in `automation/work/plan-nov09/hook-analysis.md`): no exact match and no run of 4+ shared words.
3. **Hook and quiz text are overlaid in post** (crisp text). Don't leave them to the video model, which smears text.
4. **VO = ElevenLabs Verity** (`oW8bn5YtBB89X2nJ0DT9`, eleven_v4) for brand consistency. Send audio candidates to Imelda first. The key is in `web-editor/marketing/flow-light/.env` (gitignored).
5. **Brand name** is read "Med Royale" (two words, "Roy-AL").
6. **No realistic AI faces of real people.** John Snow and Pacini are drawn as generic engraving-style figures, not likenesses.
7. **Turn on Instagram's AI label** when posting.
8. **Aamir fact-checks before any image is generated.** See section 6.

## 3. Stages and approval gates

| # | Stage | Output | Gate (Imelda) | Cost/time |
|---|---|---|---|---|
| 1 | Beat map + storyboard | `beats.json`, `storyboard.html` | **Approve story, VO, and shots** | done |
| 2 | Fact-check | Notes from Aamir | Aamir OK | about 15 min for Aamir |
| 3 | Theme bake-off | 1 beat rendered in 3 styles: `wpa-propaganda`, `newsprint-editorial`, custom `victorian-broadsheet` | **Pick a style by eye** | about $0.25, 5 min |
| 4 | Keyframes | 19 collage posters, `keyframes/` | **Approve the stills** (re-roll weak ones, about $0.08 each) | about $1.5–3, 15 min |
| 5 | VO + music | Verity candidates, then `vo_mix.wav` | **Approve by ear** | 20 min |
| 6 | Motion clips | 19 clips, `clips/` | **Approve a contact sheet** | video model cost, 30–45 min |
| 7 | Assemble + overlays | Preview MP4 (hook + quiz overlay, captions, no watermark) | **Final approval** | 20 min |
| 8 | Post | Trial reel, 18:00 UK, caption below | Imelda posts | – |

## 4. How to run vox-director (stages 3–7)

**Setup:**
- The repo is cloned only in a temporary scratchpad. Clone it again into `web-editor/marketing/the-pump-1854/vox-director/`, or install it as a skill.
- It needs `ATLASCLOUD_API_KEY` (paid, from https://www.atlascloud.ai/console/api-keys). **Imelda creates and pastes the key herself.** Claude doesn't create accounts or handle payments.
- It also needs `ffmpeg` and Pillow.

**Commands:** project dir = `out/the-pump-1854/`. Copy `beats.json` there first.
```bash
python3 scripts/style_bakeoff.py out/the-pump-1854 wpa-propaganda,newsprint-editorial,"<custom victorian prompt>"
python3 scripts/keyframes.py out/the-pump-1854
python3 scripts/clips.py out/the-pump-1854
python3 scripts/assemble.py out/the-pump-1854
```

**Notes:**
- `keyframes.py` rewrites `keyframe_prompt` from `scene` + theme. `manual_prompt` is the same prompt written out, for pasting into another generator (Nano Banana, GPT-Image) if Atlas isn't used.
- **Audio:** replace `audio.py` (xai/tts) with Verity. Generate one clip per beat, put each clip's path into `narration_audio` per beat, and set `bgm_path` before running `assemble.py`. Read `assemble.py` first to see the exact fields it expects.
- **Watermark:** `"watermark": ""` keeps "Made with Atlas Cloud" off. Check the output frame.
- **Overlays:** the hook (0.5–3.5 s) and the quiz card (beat 10) go on after assembly, with ffmpeg overlay or HyperFrames. Don't burn them into the AI images.
- **Real people:** if the video model refuses the 19th-century figures, switch `video_model` to `kwaivgi/kling-video-o3-pro/image-to-video`.
- **No Atlas key (manual prompt pack):**
  1. Generate each `manual_prompt` in another image tool.
  2. Animate each still in Kling or Veo with the shot's `camera_move` + `element_motion` as the motion prompt.
  3. Assemble with ffmpeg.

## 5. Story (VO, 144 words)

| Beat | Headline | VO |
|---|---|---|
| 1 | LONDON, 1854 | Every doctor in London blamed the air. Except one. |
| 2 | 500 DEAD | Soho, 1854. Cholera kills more than five hundred people in just ten days. |
| 3 | BAD AIR? | Doctors are certain the cause is bad air, a poisonous fog they call miasma. |
| 4 | THE MAP | John Snow, an anaesthetist, doesn't buy it. He walks the streets and marks every single death on a map. |
| 5 | ONE PUMP | The deaths cluster around one water pump. On Broad Street. |
| 6 | THE BREWERY | Then the strange part. The brewery next door? Its workers drank beer, not pump water. Almost none of them died. |
| 7 | NO HANDLE | Snow convinces the council to take the pump's handle off. |
| 8 | PATIENT ZERO | The source? A baby's nappies, washed into a cesspit just feet from the well. |
| 9 | FLORENCE, 1854 | That same year, in Florence, Filippo Pacini saw the bacterium under a microscope. Nobody listened to him either. |
| 10 | YOUR TURN | Your turn. Profuse rice-water diarrhoea. Which organism? Comment your answer, then battle real doctors one-v-one on MedRoyale. |

**Quiz overlay (beat 10):** Profuse "rice-water" diarrhoea. Organism?
A) Shigella · B) Vibrio cholerae · C) E. coli O157 · D) C. difficile.
The answer (B) is not shown in the video, so people comment it.

**Caption:**
> Every doctor blamed the air. Except one. 🫗
>
> Soho, 1854. Would you have figured it out?
> Drop your answer below 👇
>
> Revise like it's a match: 1v1 UKMLA battles on MedRoyale. Free on the App Store and Google Play.
>
> #ukmla #medstudent #medicalhistory #ukmed #medschool

## 6. Fact-check list (Aamir, before stage 3)

1. "More than 500 deaths in 10 days" (Snow's own words; the whole outbreak was about 616 deaths)
2. Pump handle removed on 8 September 1854
3. Brewery workers almost all survived (the brewery had its own well and beer)
4. Source = a baby's nappies washed into the cesspit at 40 Broad Street, next to the well
5. Pacini described *Vibrio cholerae* in Florence in 1854
6. Snow was an anaesthetist (he gave chloroform to Queen Victoria)
7. Quiz: rice-water stools → *Vibrio cholerae*

Historians say the outbreak was already falling when the handle came off. The VO therefore doesn't claim it stopped straight away. Keep it that way.

## 7. Prompt to start the other chat

```
Read web-editor/marketing/the-pump-1854/PLAN.md and beats.json.
Stage 1 (storyboard) is approved / these are my edits: <...>.
Continue with stage 2–3: send the fact-check list to me for Aamir, then run the theme
bake-off with vox-director once I paste ATLASCLOUD_API_KEY. Preview first, no MP4 until I say export.
```

## 8. 3D cartoon cut (built 22 Nov 2026)

A second version in a cinematic 3D cartoon style, built from scratch in `hf-3d/` (HyperFrames 0.9.8 + three.js, every model procedural, no AI images; same story, cut and Verity VO).
- Look A "Gaslight Clay" (Imelda's pick from 3 look tests of shot 5a): night, warm gaslight, teal fog, matte clay toys; quiz + end card land in #2044D8. Numbers in `hf-3d/SPEC.md`.
- **Video:** `hf-3d/renders/the-pump-3d-v1.mp4` (1080 x 1920, 30 fps, 64.07 s, H.264 + AAC, -15.7 LUFS, peak -1.5 dB). **Cover:** `hf-3d/renders/the-pump-3d-cover.png`.
- Source: `hf-3d/src/` (kit, people, props, shots per beat) → `cd hf-3d/tools && npm run build`; `tools/gen_comps.py` (shots from timing.json), `gen_captions.py`, `gen_sfx.py` (19 ElevenLabs SFX), `mix.py` (VO + SFX + music-c1). Boards: `hf-3d/boards/review-boards.html`.
- Turn on Instagram's AI label when posting.
