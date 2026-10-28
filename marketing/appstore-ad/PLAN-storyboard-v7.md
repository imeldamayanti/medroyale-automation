# MedRoyale App Store ad: plan + handoff (storyboard v7, 28 Oct 2026)

Paste this whole file into a new chat. It says what to build, with which assets, which rules to follow, and what is still open.

## 0. Ground rules (from Imelda, do not break)

1. Storyboard and still frames first. Her review comes before anything else. **No video / MP4 is exported until she says "approve".** (She was angry when a video was made without that.)
2. Plan first, questions first, then build. Announce multi-file work before doing it.
3. Usernames in any screen: only `ikhsansdq` and `imeldaa`. Figma has `qs2medic` and `ikhsansdqq`; both are replaced.
4. Ending is the MedRoyale logo only. The logo is NOT shown early (the boss said it showed twice at 4s).
5. Headline "Medical revision. Made social." appears only in the opening (her answer: "di depan aja").
6. Use our fonts: Hanken Grotesk (titles, captions) and Inter (in-app text). Not the font of the reference video.
7. Output spec: stage 3840 × 2560 (3:2), muted, loop, preview export 1920 × 1280 at 30 fps. 4K only if she asks.
8. Reply to her in casual Indonesian, short.

## 1. Goal

App Store search-result ad (iPhone, top of results, autoplay, muted) for MedRoyale, a UK medical-student quiz app. Boss Aamir's notes (28 Oct):

- The logo shows twice (4s and the end): remove the early one.
- Use the **real-size, full phone**, but zoom into the important part. Do not crop the phone weirdly.
- Make the part users must see **as big as possible** (it is a phone search result).
- Show the notification coming in **very early**.
- Show the wrong answer and the right answer.
- Opening slide: "Medical revision. Made social." because people already know the name MedRoyale; "Made social" is the difference.

Imelda added: the opening should feel animated and ad-like. Reference video: `/Users/imelda/Downloads/jojothecre8tor_ssspin.io_1793179707.mp4` (green phone promo: blurred light blobs, glowing blur-in title, phone rises from the bottom with a 3D tilt, small captions typed letter by letter on the left, phone spins to its back to change screen). "This, but use our font."

## 2. Where everything is

Project folder: `/Users/imelda/Documents/MedRoyale/videos/medroyale-appstore-ad-28oct26/` (a duplicate of `videos/medroyale-appstore-preview/`, which keeps v3–v5).

| What | Path |
|---|---|
| Storyboard (static HTML, the thing to review) | `storyboard-v7.html` |
| 15 key frames + contact sheet | `frames-v7/` |
| Moving preview (HTML, GSAP; not a video) | `storyboard-appstore/ad-v7.html` |
| Earlier cut (zoom 1.75x, pills, no left captions) | `storyboard-appstore/ad-v6.html` |
| Figma exports | `assets/figma-28oct/` (`win.png`, `review.png`, `profile.png`, `pills.png`, `appicon.png`) |
| Logo (1520px, white on alpha) | `storyboard-appstore/v3/logo_hd.png` |
| Avatars | `assets/vs/ikhsan.png`, `assets/vs/imeldaa.png` |
| Generators (v5 → v6 → v7) | `tools/storyboard-build/make_v6.py`, `make_v7.py` (run from `storyboard-appstore/`) |
| Re-render the 15 stills | `tools/storyboard-build/render_frames.sh` |
| MP4 exporter (only after approval) | `tools/storyboard-build/export.mjs` (see section 7) |

No MP4 exists for v7.

## 3. Figma

- File: `Post_Ig` · `https://www.figma.com/design/GT1LP9Ha4EKslsBWoUgw5v/Post_Ig` · page node `2100:17`.
- TalkToFigma (MCP) channel code: `fvlwn7xe` (join it first; export with `export_node_as_image`).
- IG post frame: `2295:654` (3840 × 2560): headline `2295:665`, notification `2295:718`, app icon `2295:719`, four pills `2295:655`, player card (Leeds) `2295:726`, in-game screen `2295:667` (layers; only the top half exists).
- App screens are 402 × 874 frames on the same page. Used: YOU WIN `2345:1749`, Review mode answer revealed `2345:3933`, Profile `2345:3596`. Also available: Home `2345:1898`, Question details `2345:2221`, `2345:3737`, `2345:2431`, Leaderboards `2345:2812`, Finding match `2345:1629`.
- Export at scale 5 for screens that get zoomed (2010 × 4370). The app icon and pills at 2–3.

Patches applied on top of Figma images (done in HTML, not in Figma): win screen name `ikhsansdqq` → `ikhsansdq`, French flag → UK flag. The question screen and the explanation screen are rebuilt in HTML with Figma's colours and numbers so they stay sharp when zoomed.

Percentages shown (from Figma): COPD 16%, Congestive cardiac failure 68%, Pulmonary embolism 3%, Hepatocellular carcinoma 1%.

## 4. The 9 beats (23.75 s)

Times are `T` in `ad-v7.html`: `hook 0, q 2.5, win 9.5, review 11.9, flash 14.7, prof 17.3, recap 19.5, end 21.7`, `DUR 23.75`.

1. **0–2.5 Opening.** Light blobs drifting. One line, centred, Hanken Bold 250px with glow: "Medical revision." (white) "Made social." (light blue #8fd0ff, underline drawn). Each word blurs in (blur 28 → 0, rises 60px, scale 1.1 → 1, 1.0 s, 0.16 s apart). Line shrinks slowly, then blurs out.
2. **2.5–5.1 Phone + notification.** One full-height iPhone (2200 × 4618 world px, tilted 8°) rises from the bottom. Notification "ikhsansdq replied to your comment / Easy one to fall for. COPD causes pulmonary arterial hypertension, but upper lobe diversion points to the left heart." drops in at +0.6 s, phone buzzes, camera leans in 1.15×. No caption.
3. **5.1–9.5 Answers.** Camera on the question band. Caption "Swipe left to eliminate ←": COPD slides, struck, red, 16%. Caption "Swipe right to answer →": CCF green, 68%; 3% and 1% appear. Camera up to the header: Score 0 → 20, "+20" floats up.
4. **9.5–11.9 YOU WIN.** Phone spins 360° (1.0 s); screen swaps while the back faces us; flash + 90 confetti; Figma result screen.
5. **11.9–14.7 Explanation.** Caption "Review every question". Camera on red/green answers, then the explanation sheet; yellow marker sweeps under "Congestive cardiac failure:".
6. **14.7–17.3 Review mode.** Answer list, then Again/Hard/Good/Easy. Caption "Rate it: Easy". Finger taps Easy, pill "Back in 2.2 months".
7. **17.3–19.5 Profile.** ikhsansdq, Weekly #15, The Conqueror banner with 3 Neurology badges. Caption "Show off your badges". White glint across the badges.
8. **19.5–21.7 Recap.** Phone small on the right, four pills slide in on the left: Real-time 1v1, UKMLA questions, Editable textbook, Pre-made flashcards.
9. **21.7–23.75 Logo.** White logo, ring, soft rays, then shrinks. The last 0.25 s equals the first frame (blobs only) so the loop is seamless.

Camera system (in `ad-v7.html`): one `#world` holding the phone; `focus(t, x, y, scale, dur, ease, vx, vy)` pans/zooms in phone points (402 × 874). `flip()` spins `#buzz` (preserve-3d, front screen + back plate with camera lenses). `cap()` types captions letter by letter. Background blobs are `#bl1..#bl4`, animated out and back so the loop closes.

## 5. Open questions (Imelda has not answered yet)

1. Usernames: confirm only ikhsansdq / imeldaa (Figma uses qs2medic / ikhsansdqq).
2. Leaderboard is cut because the Figma leaderboard screen shows other usernames. Bring it back with our names?
3. University: Figma IG post says Leeds, in-app screens say Manchester. Currently Manchester.
4. Zoom vs captions: with left captions the phone stays right and zoom is about 1.0–1.15×; without captions it can reach 1.75× (v6). Which?
5. Opening is a single 250px line (as in Figma) and looks small next to the reference. Make it two big lines?
6. Length: 23.75 s now; cut Profile or Recap to reach about 20 s?
7. OK to show percentages 16 / 68 / 3 / 1?
8. Final logo needs an SVG (white) from Figma; the current file is 1520px and is only fine for the preview.

## 6. How to rebuild or change the storyboard

```bash
cd /Users/imelda/Documents/MedRoyale/videos/medroyale-appstore-ad-28oct26
# 1) edit storyboard-appstore/ad-v7.html (or re-run the generators from storyboard-appstore/)
cd storyboard-appstore
python3 -I ../tools/storyboard-build/make_v6.py   # needs ad-v5.html in cwd, writes ad-v6.html
python3 -I ../tools/storyboard-build/make_v7.py   # needs ad-v6.html in cwd, writes ad-v7.html
cd ..
# 2) re-render the stills
tools/storyboard-build/render_frames.sh
# 3) open storyboard-v7.html in Chrome to review
```

Notes: run the generators from `storyboard-appstore/`. `make_v7.py` replaces the LAST `#open` CSS rule (there are two in v6; replacing the first one once deleted half of the CSS). The v7 file has small hand edits after generation (caption width 1320px / font 100px); re-apply them if you regenerate. Frame still of any time: open `storyboard-appstore/ad-v7.html?still&t=6.5` (a plain window of 1920 × 1280). Any change to `T` or beats also needs `storyboard-v7.html` text updated by hand.

## 7. Export, only after approval

`tools/storyboard-build/export.mjs` drives headless Chrome through the CDP, seeks the timeline frame by frame (`#scrub` input), pipes JPEGs into ffmpeg (H.264, yuv420p, crf 15, 30 fps). It is written for the older folder: before use, change `PAGE` to `.../medroyale-appstore-ad-28oct26/storyboard-appstore/ad-v7.html?still`, `DUR` to `23.75`, and run `node export.mjs <out.mp4>`. Needs Chrome, node ≥ 22, ffmpeg. Save to `renders/` with a new name (never overwrite).

Gotchas found on the way:
- In `?still` mode the page wrapper has `max-width: 1320px`; without `body.still .wrap { max-width:none; margin:0 }` the frame shifts right by 300px (already fixed in v5+).
- Class names `.t` and `.st` collide with the page's own CSS; the phone screens use `.ot`, `.op3`, etc.
- Captions on a zoomed white screen are unreadable; captions live on the blue side (left) in v7.
- Pinterest reference pins need a login; use the video file instead.

## 8. Memory pointer

Project memory: `~/.claude/projects/-Users-imelda/memory/medroyale-appstore-ad.md` (also indexed in `MEMORY.md`). It says: preview HTML first, no MP4 until she says go.
