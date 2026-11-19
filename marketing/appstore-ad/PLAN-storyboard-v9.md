# MedRoyale App Store ad: plan + handoff (storyboard v9, 3 Nov 2026)

Paste the prompt in `PROMPT-v9.md` into a new chat; it points here. This file says what v9 is, why, with which assets, which rules hold, and how to work. Every decision below was settled with Imelda in a Q&A on 3 Nov 2026. Do not reopen them; ask only about things this file does not cover.

## 0. Ground rules (from Imelda, do not break)

1. **Static frames first, then motion, then MP4.** Each step waits for her "approve". No MP4 until she says so. (She was angry when a video was made without that.)
2. Announce multi-file work before doing it. Plan first, questions first, then build.
3. Usernames in any screen: only `ikhsansdq` and `imeldaa`. Figma has `qs2medic` and `ikhsansdqq`; both are always replaced. University: **University of Manchester** everywhere (Figma IG post says Leeds; replace).
4. Fonts: Hanken Grotesk (headline, captions), Inter (in-app text).
5. Output spec: stage 3840 × 2560 (3:2), muted, seamless loop, preview export 1920 × 1280 at 30 fps. 4K only if she asks.
6. **Never touch v8 files** (`frames-v8*`, `ad-v8.html`, `storyboard-v8.html`, `renders/*v8*`). v9 gets new files.
7. Reply to her in casual Indonesian, short.

## 1. Why v9 exists

v8 (`renders/medroyale-appstore-ad-v8.mp4`, 24 s) was approved and exported on 28 Oct, then Imelda said it is **too plain visually and feels like "AI slop"**. Diagnosis we agreed on:

- The phone is tilted in almost every frame (perspective mockup look = template feel).
- `+20` (v8 frame 12): a green pill floats between the two names with no cause; not tied to the right answer.
- `YOU WIN` (v8 frame 13): dark tilted cropped screen, confetti covering text, two score rows, imeldaa (the opponent) not visible. Does not read as a 1v1.
- The phone side-swap slide between every beat is the other template tell.

Her six notes: (1) open on "Medical revision. Made social." (2) MedRoyale logo (3) per-screen phone detail, transitions free, but not slop (4) the win-the-1v1 beat is wrong (5) the ikhsan +20 beat is wrong (6) the ending must match her App Store image: `assets/ref/ending-ref-imelda.jpg`.

Boss Aamir's notes from 28 Oct still apply: real-size full phone, zoom into the important part without weird crops, make what users must see as big as possible (it plays in an iPhone App Store search result), notification very early, show wrong and right answer.

## 2. Visual direction (settled)

- **Exploded UI.** The phone is the anchor; the important component of each beat lifts OUT of the screen as a big card (1.6–2.2× its in-phone size) over the background, like the floating cards in her ending image. The slot it left in the phone stays as a soft empty space.
- **Phone always upright, facing front.** No rotateX / rotateY / rotateZ, no perspective tilt, no 360 spins. Motion = camera push-in, pan, scale. (Imelda: "coba dulu"; she wants to see it, so make it clean.)
- **Background:** soft blue gradient like her reference (lighter periwinkle top-left, deeper blue centre, light lavender bottom-right). **Softer than the reference**: lower contrast, wide smooth stops, no blobs, no rays, no lines, no grain. Sample the colours from `assets/ref/ending-ref-imelda.jpg`, then soften.
- **Cards:** white (or the app's own surface colour), app corner radius, one soft shadow (large blur, low opacity, slight blue tint). No glow, no outlines, no glassmorphism.
- **Captions:** 2–4 words, beside the phone on the empty side, same type style as the headline (white + light-blue accent word, Hanken Bold). Lifted cards may overlap the space between phone and caption.
- **Transitions:** mainly **shared element**: the card lifted in one beat becomes the bridge into the next (answer card → flies into the score header; header → becomes the race; explanation card → turns into the rate row, etc.). Use a **hard cut on the beat + quick camera push-in** once or twice to change rhythm (suggested: logo → notification, rate → profile). The v8 side-swap slide is gone.
- **No confetti anywhere.**
- Motion feel: Apple-clean. Eases like `power3.out` / `expo.out` for lifts, short holds so every card is readable on a phone screen.

## 3. Beats (target about 26 s, max 30)

Suggested `T` (tune in the motion preview): `head 0, logo 2.0, notif 4.0, swipeL 6.0, swipeR 8.0, plus20 10.0, win 12.0, exp 14.5, rate 17.0, prof 19.5, end 21.5, loop 25.3`, `DUR 26`.

1. **0–2.0 Headline.** One line, centred, exactly like the reference: "Medical revision." white, "Made social." light blue with underline. Gradient only behind it. **This frame is also the loop's first and last frame.** Words blur/rise in as in v8 if it still looks good, but the start of the loop must already show the full headline (see beat 12).
2. **2.0–4.0 Logo.** The headline clears. The **app icon** (`assets/figma-28oct/appicon.png`, Figma `2295:719`) pops in with a scale-up, then the white **wordmark** "MedRoyale" slides out from behind the icon to its right. Short hold. Wordmark for the preview: `storyboard-appstore/v3/logo_hd.png` (1520 px, white on alpha). A white SVG wordmark from Figma is still needed for the final; look for it via TalkToFigma; if you cannot find it, ask Imelda.
3. **4.0–6.0 Notification.** Hard cut. A big notification drops from the top, styled as in the reference: app icon, "**imeldaa** replied to your comment", "Easy one to fall for. COPD causes pulmonary arterial hypertension, but upper lobe diversion p…", "now". Hold about 1.2 s so it can be read, then it shrinks and is "tapped" into the phone, which opens the question screen. Upright phone rises in under it.
4. **6.0–8.0 Swipe left.** Caption "Swipe left to eliminate." The COPD answer card lifts out of the screen, slides left, gets struck through, turns red, 16 % badge pops. A thin finger trail (a soft white dot moving along the swipe) makes the gesture readable.
5. **8.0–10.0 Swipe right.** Caption "Swipe right to answer." The "Congestive cardiac failure" card lifts, slides right, turns green, 68 % badge pops. 3 % and 1 % appear on the other answers in the phone. Same finger trail.
6. **10.0–12.0 +20.** The green card stays lifted; a "+20" leaves it and flies to the ikhsansdq score in the header. The score counts 0 → 20, the header progress bar fills, the header lifts out and grows into a big card "ikhsansdq 20 · imeldaa 0". The v8 floating pill is removed. Caption suggestion: "Right answer. +20 points."
7. **12.0–14.5 Win the 1v1 (race).** The same big header card continues: the label ticks fast "Question 2 … Question 5" while both scores climb in turns (a race, the lead may swap once) to the final **72 vs 65**. Then the real win screen (`assets/figma-28oct/win.png`, Figma `2345:1749`, patched name + UK flag) slides up in the phone, and a card "YOU WIN! · Score 72 · XP +17" lifts out. **No confetti, no face-off of avatars, no dark tilted crop.** Caption "Win the 1v1."
8. **14.5–17.0 Explanation.** Caption "Review every question." The highlighted explanation block ("Congestive cardiac failure: upper lobe diversion on chest x-ray is a classic feature of pulmonary venous hypertension…", yellow marker) lifts out as a card. v8's "explanation answers" and "explanation marked" are merged into this one beat.
9. **17.0–19.5 Rate.** The explanation card hands over to the rating row: Again / Hard / Good / Easy (with 20m / 15d / 1mo / 2.2mo) lifts out, Easy is tapped, the pill "Back in 2.2 months" appears. Caption "Rate it. Spaced repetition."
10. **19.5–21.5 Profile.** Hard cut + push-in. The profile card (photo, Medical Student, University of Manchester, UK flag, "The Conqueror" banner, three Neurology badges) lifts out of the profile screen (`assets/figma-28oct/profile.png`, Figma `2345:3596`). This card IS the card used in the ending. Caption "Show off your badges."
11. **21.5–25.3 Ending = her reference image.** Not a cut: it assembles from the previous beat. The profile card glides to top-left; the four pills (Real-time 1v1, UKMLA questions, Editable textbook, Pre-made flashcards) come in one by one below it; the notification + question screen come back on the right (question screen bleeds off the bottom edge as in the reference); the headline settles on top. Final layout matches `assets/ref/ending-ref-imelda.jpg` (Figma IG post `2295:654`), with the username/university patches applied. Hold about 3 s.
12. **25.3–26.0 Loop.** All cards fade out; only the headline stays in place. The last frame equals frame 1, so the loop is seamless (no blobs).

### Data shown

- Question: "A 72-year-old woman presents with worsening breathlessness. She has a history of hypertension and haemochromatosis. She has a 30 pack-year smoking history. A chest x-ray shows upper lobe diversion. / Which is the most likely diagnosis?"
- Percentages (from Figma): COPD 16 %, Congestive cardiac failure 68 %, Pulmonary embolism 3 %, Hepatocellular carcinoma 1 %.
- Header: ikhsansdq (left, `assets/vs/ikhsan.png`) vs imeldaa (right, `assets/vs/imeldaa.png`). "Question 1 | +20 score", "Time left: 30s".
- Final: ikhsansdq 72 · XP +17, imeldaa 65 · XP +7.

## 4. Frames to build first (`storyboard-appstore/frames-v9.html?f=N`)

Pure poses, no timeline, as in v8. Suggested list (adjust if a pose is missing):

| # | Pose |
|---|---|
| 01 | headline alone (= loop start/end) |
| 02 | app icon popped |
| 03 | icon + wordmark |
| 04 | notification big, dropped |
| 05 | notification shrinking into phone, question screen |
| 06 | COPD card lifted, sliding left, finger trail |
| 07 | COPD struck, red, 16 % |
| 08 | CCF card lifted, sliding right |
| 09 | CCF green, 68 %, 3 % / 1 % shown |
| 10 | "+20" flying from card to header |
| 11 | header card big: 20 · 0 |
| 12 | race mid (e.g. Question 3, close scores) |
| 13 | race final 72 · 65 |
| 14 | win screen in phone + "YOU WIN!" card lifted |
| 15 | explanation card lifted |
| 16 | rating row lifted, Easy tapped |
| 17 | "Back in 2.2 months" |
| 18 | profile card lifted |
| 19 | ending assembling (card moving, pills coming in) |
| 20 | ending hold = reference layout |
| 21 | loop fade (headline only) |

Render with a copy of `tools/storyboard-build/render_frames_v8.sh` → `render_frames_v9.sh` writing `frames-v9/NN-name.png` + `frames-v9/00-contact-sheet.png`, and a review page `storyboard-v9.html` (copy `storyboard-v8.html`). Send her the contact sheet, wait for approval.

## 5. Then motion (`storyboard-appstore/ad-v9.html`)

Copy the approved stage from `frames-v9.html`, add the GSAP timeline between the poses, keep the v8 page contract so the exporter works unchanged: `T` beats object, `const DUR`, `?still&t=X` gives one frame, `#scrub` input, `body.dataset.ready`. Wait for approval.

## 6. Then MP4 (only after she says go)

```bash
cd /Users/imelda/Documents/MedRoyale/videos/medroyale-appstore-ad-28oct26
node tools/storyboard-build/export.mjs renders/medroyale-appstore-ad-v9.mp4 "file://$PWD/storyboard-appstore/ad-v9.html?still" 26
```

`export.mjs` takes page + duration args (since v8). 1920 × 1280, 30 fps, yuvj420p full range like v8. Never overwrite an existing render.

## 7. Where everything is

| What | Path |
|---|---|
| Ending reference (her image) | `assets/ref/ending-ref-imelda.jpg` (2000 × 1333) |
| v8 base to copy from (stage, phone, HTML screens, status bar fix) | `storyboard-appstore/frames-v8.html`, `storyboard-appstore/ad-v8.html` |
| v8 frames + contact sheet (what NOT to repeat) | `frames-v8/` |
| Figma exports | `assets/figma-28oct/` (`appicon.png`, `pills.png`, `profile.png`, `review.png`, `win.png`, `statusbar.png`) |
| Wordmark (preview only) | `storyboard-appstore/v3/logo_hd.png` |
| Avatars | `assets/vs/ikhsan.png`, `assets/vs/imeldaa.png` |
| Frame renderer | `tools/storyboard-build/render_frames_v8.sh` |
| Exporter | `tools/storyboard-build/export.mjs` |
| Older plan (history, Figma notes) | `PLAN-storyboard-v7.md` |

## 8. Figma

- File `Post_Ig` · `https://www.figma.com/design/GT1LP9Ha4EKslsBWoUgw5v/Post_Ig` · page node `2100:17`. TalkToFigma channel `fvlwn7xe` (join first; may have changed, ask her if the join fails).
- IG post frame `2295:654` (3840 × 2560) = the ending layout: headline `2295:665`, notification `2295:718`, app icon `2295:719`, four pills `2295:655`, player card `2295:726` (Leeds → Manchester), in-game screen `2295:667` (top half only).
- App screens (402 × 874): YOU WIN `2345:1749`, Review mode answer revealed `2345:3933`, Profile `2345:3596`, Question details `2345:2221`. Export zoomed screens at scale 5; icon and pills at 2–3.
- Question and explanation screens are rebuilt in HTML (Figma colours and numbers) so they stay sharp when zoomed or lifted. Lifted cards should also be HTML, not cropped PNGs, wherever possible.

## 9. Gotchas (from v7/v8)

- In `?still` mode `body.still .wrap` needs `max-width:none; margin:0` or the frame shifts right 300 px.
- Class names `.t` and `.st` collide with page CSS; use other names.
- Status bar: keep it inside the scaled `.scr` layer (v7 bug: an unscaled `.island` sat as a tiny pill top-left). HTML screens use `assets/figma-28oct/statusbar.png`.
- The built-in browser pane opens local HTML as a `data:` URL, so relative images break. Verify frames with headless Chrome on `file://` (the render script does this).
- Captions on a zoomed white screen are unreadable; keep captions on the blue side.
- Check every rendered frame for the patched names (`ikhsansdq`, `imeldaa`, Manchester, UK flag) before sending.

## 10. Done means

1. `frames-v9/00-contact-sheet.png` sent, Imelda approves (iterate until she does).
2. `ad-v9.html` motion preview, Imelda approves.
3. Only then `renders/medroyale-appstore-ad-v9.mp4`.
4. Update memory `~/.claude/projects/-Users-imelda/memory/medroyale-appstore-ad.md` (current = v9, state) and its line in `MEMORY.md`.
