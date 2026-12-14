# Prompt: The Pump (London, 1854) as a cinematic 3D cartoon

Paste everything below the line into a NEW Claude Code session (a different model from the one that built v1),
opened in `Documents/MedRoyale`. Written 22 Nov 2026.

---

/hyperframes

Build a new version of the MedRoyale IG trial reel "The Pump (London, 1854)" in a **cinematic 3D cartoon** style,
with HyperFrames (`npx hyperframes@0.9.8`) and **three.js** (real 3D, built in code; no AI image or video generation).
The story, timing and voiceover are fixed and already recorded. Everything visual is yours to design from scratch.

## 0. Don't look at the old version (this matters)

A paper-collage version already exists. Imelda wants a look that is NOT influenced by it. So:
- Do NOT open, list or screenshot: `the-pump-1854/storyboard*.html`, `the-pump-1854/storyboard-v3-hyperframes/`,
  `the-pump-1854/hf/compositions/`, `the-pump-1854/hf/boards/`, `the-pump-1854/hf/SPEC.md`, `the-pump-1854/hf/renders/`,
  `the-pump-1854/cover/`, `the-pump-1854/tools/` (gen_sb, gen_layers, pump_motion, gen_cover, build_hf), `the-pump-1854/beats.json`
  (its prompts describe the old look) and the "Built 21 Nov" note at the top of `PLAN.md`.
- If a memory note or earlier summary describes the old look (collage, torn paper, banners, colours), ignore it.
- You MAY read only the data listed in section 4, plus `hf/tools/mix.py` and `hf/tools/gen_captions.py` for their audio /
  timing logic (design your own caption look; don't copy theirs).

## 1. Goal and output

- Audience: UK medical students who don't follow @medroyaleuk yet (IG trial reel). They should watch to the end,
  comment an organism, and remember "Med Royale = 1v1 UKMLA battles".
- Output: 1080 x 1920 (9:16), 30 fps, **64.05 s** (same cut as the VO), H.264 + AAC, about -16 LUFS.
- New project folder: `web-editor/marketing/the-pump-1854/hf-3d/` (own `hyperframes.json`, `index.html`, `compositions/`,
  `assets/`, `SPEC.md`). Copy the structure of `web-editor/marketing/appstore-header/` (structure only).
- Preview server on port **3013** (3012 is the v1 preview), e.g. a `.claude/launch.json` entry in the session folder.

## 2. The look: cinematic 3D cartoon (turn every word into numbers in SPEC.md)

- Stylised, original 3D characters and props: rounded chunky forms, big heads (about 1 : 2.5 head to body), simple faces
  with readable expressions, soft toy-like materials. Your own designs: no recreation of any studio's characters or films.
- Real people (John Snow, Filippo Pacini) are generic period archetypes, never likenesses. No realistic human faces.
- Cinematic: a lens per shot (wide 24-28 mm equivalent for establishing shots, 50-85 mm for close-ups), real camera moves,
  depth (foreground/midground/background), motivated light (gaslight, candle, moonlight, microscope lamp), atmosphere
  (fog, dust, haze built from layered geometry or particles that serve the scene, not decoration).
- Colour story is yours, but the quiz + end card must land in MedRoyale blue **#2044D8**.
- Build models procedurally in three.js (primitives, lathe/extrude, rounded boxes) as a small reusable kit
  (doctor, crowd, terraced houses, cart + coffins, street pump with a removable handle, map + death marks, brewery barrels +
  tankards, council table, basement cross-section with cesspit and well, microscope, comma-shaped bacterium, F2 + registrar).
  If you want a free CC0 model instead, ask Imelda first (name, source, licence, size) before downloading anything.
- Read the HyperFrames skill's 3D guidance first (`/hyperframes`, `references/types/3d.md`, `references/runtimes.md`).
  Rendering must be deterministic: every frame is a function of timeline time (no rAF clock, seeded randomness only).

## 3. Flow (fixed: shot times, what must happen, the VO line)

Beat and cut times are absolute film seconds. Each beat has two shots (a = establishing, b = closer/cut-in) except beat 10.

| Beat | Time | Shot a / shot b (cut at) | What the viewer must understand | VO line (plays over the beat) |
|---|---|---|---|---|
| 1 | 0.00-4.17 | a 0.00 / b 2.08 | London fog; a row of doctors cover their noses against "bad air"; one man turns away holding a folded map (b: the map, a red circle on one corner) | Every doctor in London blamed the air. Except one. |
| 2 | 4.17-11.19 | a 4.17 / b 7.68 | Soho at night, deaths everywhere (coffins on a cart, lights going out, Aug-Sept 1854); b: a tally/count, "10 days" | Soho, 1854. Cholera kills more than five hundred people in just ten days. |
| 3 | 11.19-17.27 | a 11.19 / b 14.23 | Doctors point at a menacing cloud: "miasma"; b: a nose in a perfumed handkerchief, fog curling | Doctors are certain the cause is bad air, a poisonous fog they call miasma. |
| 4 | 17.27-24.88 | a 17.27 / b 21.07 | One physician (an anaesthetist: chloroform bottle) at a candlelit desk marking deaths on a street map; b: the marks pile up along one street | John Snow, an anaesthetist, doesn't buy it. He walks the streets and marks every single death on a map. |
| 5 | 24.88-29.20 | a 24.88 / b 27.04 | The deaths cluster around ONE water pump; b: the pump close up, the street sign BROAD STREET | The deaths cluster around one water pump. On Broad Street. |
| 6 | 29.20-37.66 | a 29.20 / b 33.43 | Twist: the brewery next door; workers drink beer, not pump water, and survive; b: beer tankard vs crossed-out water | Then the strange part. The brewery next door? Its workers drank beer, not pump water. Almost none of them died. |
| 7 | 37.66-41.44 | a 37.66 / b 39.55 | The council agrees; the pump handle is taken off; b: the handle-less pump, a notice BY ORDER, 8 SEPT 1854 | Snow convinces the council to take the pump's handle off. |
| 8 | 41.44-47.32 | a 41.44 / b 44.38 | Cross-section: a baby's nappies washed into a cesspit right next to the well; b: dirty water seeping through bricks into the well | The source? A baby's nappies, washed into a cesspit just feet from the well. |
| 9 | 47.32-55.34 | a 47.32 / b 51.33 | Florence, same year: a scientist at a microscope sees comma-shaped bacteria; b: his paper ignored, gathering dust | That same year, in Florence, Filippo Pacini saw the bacterium under a microscope. Nobody listened to him either. |
| 10 | 55.34-62.55 | one shot | The quiz: two young doctors, F2 vs REGISTRAR, face off; a stopwatch ticks; the quiz card | Your turn. Profuse rice-water diarrhoea. Which organism? Comment your answer, then battle real doctors one-v-one on Med Royale. |
| end | 62.55-64.05 | end card | MedRoyale end card (VO finishes "…on Med Royale" over it at 63.90) | |

Something new every 2-4 s; one hero move per shot. Historians say the outbreak was already falling when the handle came off,
so never show the pump removal as an instant cure.

## 4. Fixed assets you reuse (copy into hf-3d/assets/)

- VO (ElevenLabs Verity, approved): `the-pump-1854/hf/assets/vo/b01.wav … b10.wav`; exact start times in
  `the-pump-1854/hf/assets/vo/vo.json` (`{"b01": {"src", "start", "dur"}, …}`); beat lengths in `the-pump-1854/hf/timing.json`.
  Do not re-record or retime the VO.
- Word timings for subtitles: `the-pump-1854/hf/assets/vo/words/bNN.json` (whisper; it mishears, so the subtitle TEXT is the
  VO line above, with "one-v-one" shown as "1v1" and "Med Royale" as two words).
- Music: you may reuse `the-pump-1854/hf/assets/audio/music-c1.mp3` (dark Victorian strings, ticking pulse, pizzicato at the
  quiz) or generate a new bed that fits 3D cinema better (ElevenLabs Music; key in `web-editor/marketing/flow-light/.env`,
  never print it). Send Imelda music candidates before using a new one.
- SFX: new ones that match YOUR 3D actions (ElevenLabs Sound Effects, same key). Mix: VO + SFX + music ducked under the VO
  (sidechain), about -16 LUFS, true peak -1.5 dB; see `hf/tools/mix.py` for the pattern.
- Brand: `the-pump-1854/hf/assets/brand/appicon.png`, `logo-blue.png`, `apple/appstore-badge-black-en-us.svg`,
  `google/googleplay-badge-en.png` (official badges; the Google PNG has 41 px transparent padding on a 646 x 250 canvas).

## 5. Text overlays (crisp 2D on top of the 3D)

- Hook: fully readable by 0.4 s, held until 3.5 s, max 8 words: "Every doctor blamed the air. Except one."
- A short chapter title per beat (LONDON, 1854 · 500 DEAD · BAD AIR? · THE MAP · ONE PUMP · THE BREWERY · NO HANDLE ·
  PATIENT ZERO · FLORENCE, 1854 · YOUR TURN). Style and placement are yours (it can live in the 3D world).
- Subtitles for every VO line, one or two balanced lines, synced to the words.
- Quiz card (beat 10): "Profuse "rice-water" diarrhoea. Organism?" A) Shigella · B) V. cholerae · C) E. coli O157 ·
  D) C. difficile. All four styled the same. Never reveal or hint the answer (not in the picture, the timing or the SFX).
- End card: app icon + wordmark + "1v1 UKMLA battles" + both store badges, App Store first, same height, shown whole,
  never scaled, cropped (except the Google PNG's transparent padding) or animated.
- Reels safe zone: every word inside x 60-960 px and y 180-1600 px. Subtitles sit low but their box bottom is at or above
  1580 px. Nothing important under the right-hand action rail (right 120 px) or in the bottom 320 px.
- Fonts: bundled or `@font-face` (`local()` works for fonts installed on this Mac); text meant to be read is at least 28 px.

## 6. Workflow: Imelda's gates (never skip one)

1. **SPEC + look test.** Write `hf-3d/SPEC.md` (look as numbers, character/prop kit, lens + camera per shot, motion, banned
   defaults). Then render 2-3 different look options of ONE shot (5a, the pump) as stills (`hyperframes snapshot`) on a review
   page. Wait for her pick.
2. **Boards.** A still at the key pose of every shot + hook, quiz and end card, on a review page. Wait for her OK.
3. **Motion.** Build all compositions with the VO, subtitles, music and SFX in place; open the Studio preview. Wait for her OK.
4. **Export** only when she says "export": `render -q delivery` → `hf-3d/renders/the-pump-3d-v1.mp4`. Then check frames at
   0.4 s, right after every cut, and the last frame; measure LUFS. Make a cover PNG (1080 x 1920: "LONDON, 1854 / THE PUMP" +
   the hook, key text inside the centre 4:5 crop).
- Show progress shot by shot; send stills/pages as files. Preview first, never an MP4 per change.
- The facts (PLAN.md §6) were confirmed by Aamir on 21 Nov 2026 and the story text is unchanged, so no new fact-check is
  needed unless you change a claim.
- Do not touch `hf/` (v1) or any other project in `web-editor/marketing/`. Don't commit unless Imelda asks.
- Turn on Instagram's AI label when it is posted (Imelda does that).

## 7. Done means

- `hf-3d/renders/the-pump-3d-v1.mp4` (1080 x 1920, 64.05 s, about -16 LUFS) + `hf-3d/renders/the-pump-3d-cover.png`.
- A short note under a new heading in `PLAN.md`: what was built and where the files are.
