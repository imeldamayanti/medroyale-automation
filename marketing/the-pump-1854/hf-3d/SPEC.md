# The Pump (London, 1854): 3D cartoon cut. SPEC

Status: **Gate 3 (motion)**: all 20 shots, captions, SFX, mix (music c1) in the Studio preview, waiting for Imelda. Boards OK 22 Nov ("lanjut"). Imelda picked **look A · Gaslight Clay** on 22 Nov 2026; B and C stay in `src/looks.js` for reference only.
Interiors keep look A's rules: one warm practical key (candle / lamp #ffb45e family), teal-slate fill, matte clay roughness 0.82.
Built from scratch: none of the v1 (paper-collage) files were opened. Story, cut and VO are fixed (PLAN.md §5, hf/assets/vo/vo.json).

## GOAL
A UK med student who doesn't follow @medroyaleuk watches 64 s to the end, comments an organism, and leaves knowing
"Med Royale = 1v1 UKMLA battles".

## OUTPUT
HyperFrames 0.9.8 + three.js 0.170 (bundled locally, no CDN), 1080 x 1920, 30 fps, H.264 + AAC, -16 LUFS integrated, true peak -1.5 dBTP.
Preview: `npx hyperframes preview --port 3013` (launch.json entry "pump-3d").

## TIME
64.05 s x 30 = 1921.5 → 1922 frames. No BPM grid (VO-led); something new every 2-4 s, one hero move per shot.
VO starts (s): b01 0.15 · b02 4.32 · b03 11.34 · b04 17.42 · b05 25.03 · b06 29.35 · b07 37.81 · b08 41.59 · b09 47.47 · b10 55.49 (ends 63.90).

## RENDER ARCHITECTURE (why it is built this way)
- One shared `THREE.WebGLRenderer` for the whole film (Chrome allows ~16 live WebGL contexts; the film has 20 shots).
  Each shot's sub-composition owns a 2D `<canvas>`; on every `hf-seek` the active shot renders and is copied into it (`src/runtime.js`).
- Every frame = f(film time). Seeded PRNG (mulberry32) only. three.js's own `Math.random` (UUIDs) and rAF (`setAnimationLoop`)
  are swapped for a seeded PRNG and a no-op at build time (`tools/build.mjs`), so `check` sees no wall-clock code.
- Source in `src/` (kit, people, looks, shots), bundled by esbuild to `assets/js/pump3d.js`. Rebuild: `cd tools && npm run build`.
- Text that must be read is crisp 2D HTML over the canvas, never baked into a texture (except in-world signs: BROAD STREET, BY ORDER, labels).

## LOOK (A · Gaslight Clay chosen; the table keeps the three options for the record)
Common to all three:
- Medium: **toy diorama under real light**. Every form is a rounded primitive (RoundedBox radius 0.04-0.12 m, lathe, extrude, capsule).
  No texture photos; the only textures are procedural: low-contrast brick courses (lightness ±7%), paper fibre noise.
- Tone mapping ACES Filmic, sRGB out. PCF soft shadows, 2048² maps, shadow radius 4-5.
- Atmosphere = `FogExp2` + 26-30 billboard fog cards (6-14 m wide, opacity 0.10-0.26, drift 0.12-0.32 m/s sideways). Fog is scenery,
  never decoration: it thins where the story needs the eye.
- Accent: **MedRoyale blue #2044D8** appears nowhere in beats 1-9. It arrives in beat 10 (quiz light + card) and holds through the end card.
- Death colour: coffins/marks near-black (#121416-#1a1612, roughness 0.55). Red only for the map circle (beat 1b) and the crossed-out water (6b).

| | A · Gaslight Clay | B · Moonlit Vinyl | C · Pea-souper Felt |
|---|---|---|---|
| Time of day | night | night | dusk |
| Fog colour / density | #1f3438 teal-slate / 0.034 | #2c4744 verdigris / 0.027 | #b99a63 ochre / 0.045 |
| Key | gaslight spot #ffbe72, 260 cd, cone 0.78 rad, penumbra 0.85 | moonlight dir #c3dcf2, 2.6, from upper-left behind, shadows | low sun through fog #ffd49a, 1.7, backlight from street end |
| Fill | hemi #3d5c64 / #1b1511, 0.55 | hemi #5f7f86 / #151a19, 0.40 + env 0.32 | hemi #ead09a / #4f3d2a, 1.25 |
| Practical lamps | #ffb45e, 34 cd | #ffd9a0, 16 cd | #ffc37a, 10 cd |
| Material | matte clay, roughness 0.82, metal 0 | glossy vinyl, roughness 0.34, clearcoat 0.85 (cc rough 0.22) | felt/wool, roughness 1.0, sheen 1.0 (sheen rough 0.55) |
| Brick | #8c4b3b #7b5243 #94634a #83463c | #6f5a55 #5f5853 #76625a #665650 | #6e4a3a #604636 #7a5440 #684234 |
| Pump iron | #1f2c2b painted green-black | #4f8c7a verdigris | #2a2a2c soot |
| Lit windows | #ff9f45 x1.25, 26% lit | #ffc27a x1.1, 14% lit | #ffae55 x1.0, 24% lit |
| Exposure | 1.08 | 1.00 | 1.12 |

Type (same for all looks, tested on the stills):
- Chapter titles: **League Gothic** 150 px, tracking +4%, line-height 0.9, #f4e7c9, left-aligned at x 72, cap top ≈ y 230,
  shadow 0 4 px 0 rgba(0,0,0,.28) + 40 px soft rgba(0,0,0,.35). Lands with the cut, never drifts after it lands.
- Subtitles: **Nunito 800** 50 px, line-height 1.18, #fff8ea, centred in x 90-930, box bottom y 1560 (≤ 1580),
  1-2 balanced lines, shadow 0 3 px 0 rgba(0,0,0,.45) + 26 px soft rgba(0,0,0,.55).
- Hook (0.0-3.5 s): League Gothic 128 px, two lines, x 72-960, top band y 300-600. Quiz + end card: see SHOTS 10/end.
- Safe zone: every word inside x 60-960, y 180-1600; nothing under the right rail (x > 960) or in the bottom 320 px.

## OBJECTS (the kit, `src/kit.js` + `src/people.js`)
- **People**: head 0.52 m on a 1.24 m body (1 : 2.4). Head = sphere r 0.26; eyes = glossy black ellipsoids 0.036 x 0.05 with a
  0.011 catchlight; brows = 0.085 rounded bars that rotate ±0.35 rad for mood; mouth = torus arc that curves smile/frown + open disc.
  Frock coat = lathe (hem r 0.30, waist 0.23), skirts = lathe bell r 0.42. Hats: top, bowler, cap, bonnet.
  Archetypes only: no portrait features. Snow = top hat, grey sideburns, dark coat #2b2a33.
  Pacini (9) = no hat, round spectacles, waistcoat. Modern F2 / Registrar (10) = scrubs + lanyard badges.
- **Terraces**: 4.4-5.8 m wide, 11.2-13.5 m tall, 3 storeys over a 3.4 m stucco ground floor; sash windows 1.05 m wide with
  0.10 m frames, lintels and sills; door + fanlight + step; 45% get a blank shop fascia; 30% painted instead of brick; parapet + chimney
  stack with 2-4 terracotta pots. Merged per material (≈15 draw calls per street).
- **Street**: cobbles 0.30 x 0.21 m setts (instanced, lightness ±3.5%), 2.2 m pavements of 1.04 m flags, kerb 0.26 x 0.22 m.
- **Pump**: cast-iron lathe column 2.5 m + urn finial, brass collar, curved spout with lip, stone plinth and trough with water;
  scaled x1.3 (4.3 m) as toy exaggeration. The **handle is its own group** (pivot 2.02 m), so 7b can lift it off.
- **Coffin tiles**: hexagonal coffin outline 0.34 x 0.60 m (x1.35 in 5a), 0.07 m thick, stacked at each door: Snow's death bars made
  physical. Count per door = round(15·e^(−d/7)), d = metres from the pump (+2.5 m for the far side). A second stack starts after 8.
- **Gas lamp**: lathe post 3.1 m, square tapered lantern (emissive), pyramid roof, ladder bar.
- To build next: coffin handcart (2), miasma cloud with eyes (3), candle + chloroform bottle + desk + map (4),
  BROAD STREET enamel sign (5b), brewery barrels + tankards (6), council table + gavel (7), basement cross-section cesspit/well (8),
  brass microscope + comma bacteria + dusty paper (9), quiz arena + stopwatch (10).

## MOTION
Eases (`src/util.js`): camera moves `inOut2`; enters `out3` (12-18 f); impacts (tiles, stamps) `in3` drop then 2-frame settle;
characters `spring` ζ 0.5-0.6, f 2.2 Hz on position/rotation only; titles land in 6 f with `out5`, then hold still.
Secondary moves travel 50-70% of the hero move and start 3-6 f after it. Blinks: 4 f every 2.5-3.5 s (seeded offsets per character).
No idle bob on titles or UI. Camera never orbits; it cranes, dollies, pushes or tilts.

## SHOTS (lens = full-frame equivalent on the 36 mm long side: 24 mm → 73.7° vertical FOV, 50 mm → 39.6°, 85 mm → 23.9°)
| Shot | Frames (s) | Lens | Camera + one hero move | Viewer reads |
|---|---|---|---|---|
| 1a | 0.00-2.08 | 28 | eye 1.6 m, truck right 1.2 m along a row of 5 doctors on a foggy pavement; hero: last man turns away (yaw 0→150°) at 1.1 s | hook text from frame 0 |
| 1b | 2.08-4.17 | 85 | over-shoulder on his hands; hero: folded map opens (3 hinged panels), red circle drawn on one corner | the map + red circle |
| 2a | 4.17-7.68 | 24 | high wide over Soho at night, crane down 3 m; hero: handcart of coffins rolls through, windows go dark one by one | LONDON, deaths |
| 2b | 7.68-11.19 | 50 | parish notice board; hero: tally marks multiply, calendar flips 31 Aug → 9 Sep (10 leaves) | 500 DEAD · 10 DAYS |
| 3a | 11.19-14.23 | 28 | low angle up at 3 doctors pointing; hero: a sickly cloud with eyes billows over the rooftops | BAD AIR? miasma |
| 3b | 14.23-17.27 | 85 | profile close-up; hero: perfumed handkerchief pressed to nose, fog curls past in foreground | the nose + fog |
| 4a | 17.27-21.07 | 35 | candlelit desk, push in 8%; hero: Snow marks the map with a pen, chloroform bottle in the key light | THE MAP |
| 4b | 21.07-24.88 | 50 | top-down on the map, slow descend; hero: black bars pile up along one street | marks pile on one street |
| 5a | 24.88-27.04 | 24 | crane 8.4→5.6 m, push 1.8 m; hero: coffin tiles stack at the doors, tallest at the pump | ONE PUMP |
| 5b | 27.04-29.20 | 50 | tilt up from trough to the wall; hero: BROAD STREET enamel sign comes into the lamp light | BROAD STREET |
| 6a | 29.20-33.43 | 28 | brewery yard next to the pump; hero: workers raise tankards together, barrels stacked | THE BREWERY |
| 6b | 33.43-37.66 | 85 | table top; hero: tankard slides in, the water jug gets a red cross stamped | beer yes, pump water no |
| 7a | 37.66-39.55 | 35 | council table, dolly in; hero: gavel comes down | council agrees |
| 7b | 39.55-41.44 | 50 | the pump; hero: a workman lifts the handle off; BY ORDER 8 SEPT 1854 notice on the wall; no cure flash | NO HANDLE |
| 8a | 41.44-44.38 | 28 | cross-section of the basement, crane down; hero: nappy water poured into the cesspit beside the well | PATIENT ZERO |
| 8b | 44.38-47.32 | 85 | brick wall macro; hero: brown water seeps through the bricks into the well | seepage |
| 9a | 47.32-51.33 | 35 | Florentine room (terracotta, arched window), push into the eyepiece; hero: comma-shaped bacteria under the lens | FLORENCE, 1854 |
| 9b | 51.33-55.34 | 50 | shelf, pull back; hero: his paper is shelved, dust settles over it | ignored |
| 10 | 55.34-62.55 | 35 | F2 vs REGISTRAR face off across a table in blue #2044D8 light; stopwatch ticks evenly; quiz card overlay | quiz |
| end | 62.55-64.05 | – | 2D end card on #2044D8: icon + wordmark + "1v1 UKMLA battles" + App Store then Google Play badges, same height, static | brand |

Quiz card (10): "Profuse "rice-water" diarrhoea. Organism?" + A) Shigella · B) V. cholerae · C) E. coli O157 · D) C. difficile.
All four options identical style, size and timing; no comma shapes, no water imagery, no option-specific sound in shot 10.

## SOUND
VO = hf/assets/vo/b01-b10.wav at vo.json times (untouched). SFX (new, ElevenLabs) on visible 3D actions: tile drops, cart wheels,
map paper, gavel, handle clank, pen scratch, tankard clink, microscope focus, stopwatch tick (even, 2 Hz). Music under the VO,
sidechain-ducked (threshold 0.02, ratio 4, attack 10 ms, release 400 ms), mix to -16 LUFS / -1.5 dBTP (pattern: hf/tools/mix.py).

## BANNED
- Dark void with floating elements; bloom, glow, lens flares, glowing rings; floating particles as decoration.
- Purple/blue gradients, glass cards; cream paper + serif + italic accents; "01/02" labels; mono caps labels; pill chips.
- Everything centred; everything fading in at once; text that moves while read; titles that drift after landing.
- Corner labels, frame borders, HUD readouts; the logo docked in a corner; three cards in a row.
- Realistic human faces; likenesses of Snow/Pacini; recreating any studio's characters or films.
- The pump-handle removal shown as an instant cure (no light change, no cheering, no sickness lifting).
- Any hint of the quiz answer in shot 10 (picture, timing, SFX).
- Orbiting cameras; `Math.random`, rAF or wall-clock in shot code.
- Found in the look test: shiny tiled-looking cobbles (fixed: 0.30 m setts, ±3.5% lightness, matte); white-hot lit windows (fixed: amber, x1.0-1.25).

## QA
Frames to check: 0.4 s (hook fully readable), +0.1 s after every cut (2.08, 4.17, 7.68, 11.19, 14.23, 17.27, 21.07, 24.88, 27.04,
29.20, 33.43, 37.66, 39.55, 41.44, 44.38, 47.32, 51.33, 55.34, 62.55), 61.0 (quiz card whole), 64.0 (end card whole, badges unscaled).
Each must show one readable subject, text inside the safe zone, subtitles in sync with words (whisper timings, VO text as written).
