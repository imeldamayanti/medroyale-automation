# SPEC — The Pump (London, 1854) · MedRoyale IG trial reel

Gate 1 draft, 19 Nov 2026. Sources: `../PLAN.md` (story §5, facts §6), `../beats.json` (timing), `../storyboard.html`
(approved art, from `../tools/gen_sb.py`).

GOAL:    a UK med student who doesn't follow us watches to the end, comments an organism, and remembers "Med Royale = 1v1 UKMLA battles".
OUTPUT:  HyperFrames 0.9.8 (`npx hyperframes@0.9.8`), 1080 x 1920 (9:16), 30 fps, H.264 + AAC, ~-16 LUFS.
TIME:    71.0 s x 30 = 2130 frames. 10 beats / 19 shots, durations exactly as beats.json. No BPM grid (VO-led).

## 1. How the art becomes layers

- `tools/gen_sb.py` is refactored into `tools/gen_layers.py` (the old file stays, so the storyboard can still be rebuilt).
  It writes one SVG per beat to `hf/assets/svg/b01.svg … b10.svg`, plus `hf/assets/svg/defs.svg` (filters, patterns, symbols).
- Coordinates stay in the storyboard's 270 x 480 viewBox. At 1080 x 1920 that is exactly x4, so the approved framing carries
  over 1:1. In this spec, positions are in viewBox units ("u"); px = u x 4.
- Every collage element is its own `<g id="…">`, with its transform origin at its paper "pivot" (where tape or a pin would
  hold it). The scene file inlines the SVG and GSAP animates the groups.
- Per-layer filters (`cut`, `torn`) stay on the layer, so torn edges and drop shadows move with the paper. The halftone dots
  move with the scene. The grain is one static overlay on top of everything (`#grain`, opacity .9 as in the storyboard).
- Camera = one HTML wrapper per scene (`#cam`): x, y, scale only. Cut-ins are hard cuts to a tighter `#cam` on the SAME layers
  (1b, 3b, 4b, 5b, 8b), exactly the zooms gen_sb.py draws. The other b shots (2b, 6b, 7b, 9b) are their own layer sets,
  as in the storyboard.
- Risk: SVG filters re-rasterise when a layer moves, which can make the render slow. Fallback (only if the render takes more
  than 2x real time): bake each layer once to a transparent 2x PNG with its filter and animate the PNGs. Still separate layers,
  not flat frames.

## 2. Look (= the approved storyboard)

- Medium: Vox paper collage. Flat coloured paper ground per beat + white halftone dots (black on beat 4), cut-paper layers with
  a 1.6/2.2 u drop shadow (blur 1.1 u, 45%), torn banners (displacement 5 u), tape strips at 75%, grain 22%.
- Ground per beat (from gen_sb.py): 1 #3d4a24 · 2 #26262a · 3 #7c8f4e · 4 #e3d3ad · 5 #6e1c1c · 6 #c98a2b · 7 #4a5d78 ·
  8 #5b4632 · 9 #b9583a · 10 #2044D8. Ink #1b1a17, cream #efe6cf, accent red #b3261e (one focus per shot: circle, cross,
  seal, VS).
- Headlines: Georgia Bold (`@font-face local('Georgia')`, installed on this Mac), 30 u = 120 px, fitted to the banner.
- Hook / quiz / end card: SF Pro Display Heavy/Bold (`@font-face local('SF Pro Display')`, installed). Hook 13 u = 52 px,
  quiz 12.5 u = 50 px, options 10.5 u = 42 px. Nothing that must be read is under 28 px.

## 3. Safe zone (your numbers)

- Key text only inside x 60–960 px, y 180–1600 px (15–240 u, 45–400 u). Below 1600 px and right of 960 px: art only.
- What this moves from the storyboard (the art stays, only text moves):
  - Headline banners move up from y 410 u (1640 px) to y 346 u (top 1384 px, bottom ~1590 px). Width capped at 214 u (ends at 944 px).
  - Hook box moves from y 40 u to y 50 u (out of the 168 px status bar) and narrows to x 16–238 u.
  - Beat 10 re-stacks (the storyboard's quiz card and banner sit below 1600 px): YOUR TURN banner at the top (y 52 u),
    doctors + VS at y 110–250 u, quiz card at y 258–362 u (1032–1448 px). Stopwatch moves from x 230 u to x 214 u.

## 4. Motion rules

- Paper is rigid: it slides, flaps (rotation around its tape pivot, or scaleY on one edge), pops (scale 0.6 → 1.06 → 1)
  or settles (drops 6 u and lands). No morphing, no blur-ins, no fades on paper.
- Eases: arrivals `back.out(1.6)` 0.35 s · slides `power3.out` 0.5 s · exits `power3.in` 0.25 s · camera `sine.inOut` over the
  whole shot (one move per shot) · flutters = seeded yoyo tweens with finite repeats.
- Stop-motion jitter: idle layers step ±0.6 u / ±0.8° every 4 frames (on fours), from a seeded table. Never on text.
- Headline banner: slaps in at shot start + 0.25 s (from 140% scale, rotate +8°, 0.18 s `power4.in`, 2-frame squash) with a
  paper-slap SFX. The red seal pops 0.1 s later. The banner is still once it lands.
- Gate 2 changes (built): headline text crisp (only the banner paper is torn) · beats 3/4/6/8/9 shifted up 34/20/40/24/30 u so the
  banner at y 346 u doesn't cover the hero · 500 DEAD banner at the top (y 56 u) · end card = cream torn paper card on blue
  (the blue wordmark stays readable) · cut-ins hide the banner/rings that would show at the zoom.
- Camera sizes: push_in 1.00 → 1.12 · pull_out 1.15 → 1.00 · pan 26 u at scale 1.06 (60 u showed the empty frame edge) · tilt 48 u · parallax = 3 planes
  (back 0.4x, mid 0.7x, front 1x of a 40 u drift) · element = camera still, the element is the hero · static = locked.
- Something new every 2–4 s (each shot is 3–4 s, plus one element beat inside it).

## 5. Shots

| Shot | Time (s) | Cam | Layers (ids) | Element motion |
|---|---|---|---|---|
| 1a | 0.0–3.0 | push_in | `fog1–4` `doc1–3` `kerch1–3` `snow` `snowmap` `lamp` `news1` `tape1` `banner` `seal` | Fog slides L→R 30 u (fog4 at 0.6x). Top hats bob 3 u on fours, staggered 0.15 s. Snow's map flaps open (scaleX 0.2 → 1 at 1.2 s). Lamp flame flickers. |
| 1b | 3.0–6.0 | pan (cut-in x3.2 on 207,282) | same layers | Map panels unfold in 3 steps (0.4 s apart). Red circle `mapring` pulses 1 → 1.15 → 1, 0.8 s period, 3 times. |
| 2a | 6.0–9.5 | pan | `house1–6` `win*` `street` `cart` `coffin1–3` `cal` `banner` `seal` | Lit windows black out one by one (0.18 s apart, a hard step). Cart rolls in 40 u, wheels turn. `cal` sheet tears off and drops. |
| 2b | 9.5–13.0 | parallax | `ledger` `tally1–40` `days` | Tally strokes stamp in 0.07 s apart (1.15 → 1 pop). Ledger back, strokes mid, `10 DAYS` front. |
| 3a | 13.0–16.5 | tilt (up to the skull) | `skull` `eyes` `doc1–3` `arm1–3` `miasma` `banner` `seal` | Skull cloud swells 1 → 1.06 and drifts 8 u. Arms swing up 35° from the shoulder, 0.12 s apart. MIASMA clipping flaps. |
| 3b | 16.5–20.0 | push_in (cut-in x3.0 on 92,268, beat-3 green ground) | beat-1 doctor + `kerch` + `fog` | Fog curls slide around the kerchief. Kerchief flutters ±6° on fours. |
| 4a | 20.0–24.0 | parallax | `map` `bar1–26` `snow` `candle` `flame` `bottle` `chloro` `quill` `banner` `seal` | Quill scratches (±4° on twos). Death bars pop onto the map 0.09 s apart. Flame flickers. |
| 4b | 24.0–28.0 | pan (cut-in x3.0 on 160,265) | `map` `bar1–26` `tape2–3` | Bars along Broad Street grow taller from their base in 3 waves. Paper scraps slide in from the edge. |
| 5a | 28.0–31.0 | push_in | `ring1–3` `tick1–15` `pump` `drop` `banner` `seal` | Rings tighten (1.15 → 1, staggered). Ticks slide 12 u inward. One water drop falls from the spout at 30.2. |
| 5b | 31.0–34.0 | element (cut-in x2.4 on the pump) | `pump` `handle` `sign` | BROAD STREET sign slides in from the right and slaps down at 31.5 (SFX). Handle creaks down once at 32.4. |
| 6a | 34.0–38.0 | pan | `barrel1–4` `brewer1–2` `tank1–2` `cup` `cross` `foam*` `banner` `seal` | Tankards lift and clink at 35.6. Barrel4 rolls 30 u. Foam dots pop. Red cross stamps on the cup. |
| 6b | 38.0–42.0 | parallax | `tankard` `glass` `cross` | Foam bubbles grow over the rim. Red cross stamps onto the glass at 39.8. |
| 7a | 42.0–45.0 | element | `table` `council1–4` `snow` `map` `handle` `swoosh` | Handle lifts out and swings off frame at 43.2 (clank SFX). Council heads turn to it (6°, staggered). |
| 7b | 45.0–48.0 | push_in | `pump-nohandle` `socket` `notice` | BY ORDER / 8 SEPT 1854 notice is pasted on at 45.6 (slap), its corners curl. The last drop shrinks away. |
| 8a | 48.0–51.5 | tilt | `soil` `grass` `pit` `well` `seep` `line` `nappy1–5` `basin` `banner` `seal` | Seep line draws from the pit to the well (dash offset). Nappies sway on the line, seeded. |
| 8b | 51.5–55.0 | parallax (cut-in x2.6 on 140,320) | `pit` `well` `seep` `bricks` | Dark water trickles through the cracks. Brick layers drift at 3 depths. |
| 9a | 55.0–59.0 | pan | `roof1–6` `desk` `micro` `bact1–4` `banner` `seal` | Bacteria slide out of the eyepiece and drift across (rigid paper commas: rotate + slide). Roofs parallax 0.5x. |
| 9b | 59.0–63.0 | pull_out | `journal1–7` `lens` `bact` `dust*` | Dust scraps settle on the journals. The lens sweeps over the bacterium. |
| 10a | 63.0–69.5 | static | `banner` `f2` `reg` `lab-f2` `lab-reg` `vs` `stopwatch` `hand` `bact` `quizcard` `optA–D` | Banner slap 63.25. Doctors slide in from L/R and lean in. VS pops, pulses 3 times. Card settles at 64.0, options pop A→D 0.2 s apart (all on by 65.0). Stopwatch hand ticks every 0.5 s. No answer shown. |
| end | 69.5–71.0 | static | `endbg` (#2044D8 paper) `appicon` `wordmark` `tag` `badge` | Blue paper wipes in from the right (0.3 s). App icon pops (360 px), "1v1 UKMLA battles" (SF Pro Heavy 64 px, white), App Store badge. Still from 70.1. |

## 6. VO

One Verity clip per beat, starting at beat start + 0.15 s. Each clip must end at least 0.25 s before its beat ends.
Lines = PLAN.md §5. Only change for the TTS: "MedRoyale" → "Med Royale".

| Beat | Starts | Max length | Line |
|---|---|---|---|
| 1 | 0.15 | 5.6 s | Every doctor in London blamed the air. Except one. |
| 2 | 6.15 | 6.6 s | Soho, 1854. Cholera kills more than five hundred people in just ten days. |
| 3 | 13.15 | 6.6 s | Doctors are certain the cause is bad air, a poisonous fog they call miasma. |
| 4 | 20.15 | 7.6 s | John Snow, an anaesthetist, doesn't buy it. He walks the streets and marks every single death on a map. |
| 5 | 28.15 | 5.6 s | The deaths cluster around one water pump. On Broad Street. |
| 6 | 34.15 | 7.6 s | Then the strange part. The brewery next door? Its workers drank beer, not pump water. Almost none of them died. |
| 7 | 42.15 | 5.6 s | Snow convinces the council to take the pump's handle off. |
| 8 | 48.15 | 6.6 s | The source? A baby's nappies, washed into a cesspit just feet from the well. |
| 9 | 55.15 | 7.6 s | That same year, in Florence, Filippo Pacini saw the bacterium under a microscope. Nobody listened to him either. |
| 10 | 63.15 | 7.6 s | Your turn. Profuse rice-water diarrhoea. Which organism? Comment your answer, then battle real doctors one-v-one on Med Royale. |

Beats 4, 6, 9 and 10 are tight (19–22 words in 7.6 s). If a take runs long: first a faster take (v4 speed 1.05–1.1), then a
0.1–0.3 s nudge into the previous beat's tail. Shot timing never changes.

## 7. Text overlays (crisp HTML on top of the collage)

- Hook (0.0–3.5): white box, radius 20 px, x 64–952 px, y 200–432 px, SF Pro Display Heavy 52 px #111, two lines:
  "Every doctor blamed the air." / "Except one." The box slaps in over 0.0–0.2 s (paper slap). The text is fully on by 0.25 s,
  holds still until 3.5, then flips out in 0.15 s. The 0.4 s frame shows the full hook.
- Quiz card (63.5–69.5): white card, radius 32 px, "Profuse "rice-water" diarrhoea. Organism?" + 2 x 2 options
  "A  Shigella · B  V. cholerae · C  E. coli O157 · D  C. difficile". All four styled the same. No highlight, no tick.
- End card (69.5–71.0): `assets/brand/appicon.png` + `logo-blue.png` (white version), "1v1 UKMLA battles", App Store badge.

## 8. Audio

- VO: ElevenLabs Verity `oW8bn5YtBB89X2nJ0DT9`, `eleven_v4`, key read from `../../flow-light/.env` by the script (never printed).
  2 takes per beat → `hf/assets/vo/cand/b01-t1.mp3 …` + a review page. You pick → `hf/assets/vo/b01.wav …`.
- Music: dark Victorian chamber strings + a slow ticking pulse. At 63.0 it turns into playful pizzicato for the quiz, and it
  resolves on the end card. Ducked under the VO with a sidechain (threshold 0.02, ratio 4, attack 10 ms, release 400 ms,
  as in mix_vo_v9.py). Master: loudnorm -16 LUFS, true peak -1.5 dB, limiter.
- SFX (quiet, under the VO): paper slap on the hook, each banner, the sign and the notice; a metal clank at 43.2;
  a stopwatch tick every 0.5 s from 64.0 to 69.5; a soft paper whoosh on the end card wipe.
- Mix: `hf/tools/mix.py` (mix_vo_v9.py pattern) → `hf/assets/audio/mix.wav` = the one `<audio id="mix">` in index.html.

## 9. Project layout (copied from appstore-header)

```
hf/
  hyperframes.json  meta.json  package.json  index.html  SPEC.md  REVIEW.md
  compositions/  b01.html … b10.html  endcard.html   (the hook lives in b01)
  assets/  svg/  brand/  vo/  audio/  sfx/
  boards/  stills/  review.html
  tools/   gen_vo.py  mix.py
  renders/ the-pump-v1.mp4  the-pump-cover.png
```

`index.html` holds only the 11 scene hosts (`data-track-kind="graphics"`), the grain overlay and the mix `<audio>`.

## 10. Banned

- Flat screenshots of the storyboard frames as clips. Morphing paper, blur-ins, fades on paper, everything appearing at once.
- Glow, gradients, decorative particles, a dark void with small floating things.
- Text that moves while it is read (banners, hook, quiz are still once they land).
- Any hint of the answer (B) in the video, the cover, or the SFX timing.
- A likeness of real people: Snow and Pacini stay generic silhouettes (PLAN rule 6).
- Key text below 1600 px or right of 960 px. A logo docked in a corner before the end card.
- A cream ground for every beat (the storyboard's ground colour per beat is the look).

## 11. QA frames (after the boards and after the render)

0.4 (hook readable) · every cut: 3.0, 6.0, 9.5, 13.0, 16.5, 20.0, 24.0, 28.0, 31.0, 34.0, 38.0, 42.0, 45.0, 48.0, 51.5, 55.0,
59.0, 63.0, 69.5 · 66.0 (all 4 options, none highlighted) · 70.9 (end card complete).
Each one: text inside the safe zone, ≥ 28 px, headline crisp, torn edges + shadows visible, nothing cut off by the frame edge
by accident (e.g. text running out of its paper strip).

## 12. Open questions (before Gate 2)

1. App Store badge: there isn't one in the repo. Use Apple's official black "Download on the App Store" badge (from Apple's
   marketing guidelines), or do you have one?
2. Music: there's no Victorian strings track in the repo. Generate one with ElevenLabs Music (same key, ~71 s, 2 candidates),
   or do you have a track you prefer?
3. Captions: beats.json says `captions: true`, but your brief doesn't mention them. Many people watch muted. Add short VO
   captions (SF Pro 800, 46 px, on a paper strip at y 1380–1580 px, in shots without a headline banner), or no captions?
4. Fact-check: has Aamir confirmed PLAN.md §6? (Needed only before the render.)
