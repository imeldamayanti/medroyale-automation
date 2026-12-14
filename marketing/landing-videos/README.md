# Landing page animated videos: what is live and how to remake them

Written 14 December 2026 by Imelda (with Claude), before she left MedRoyale. This folder holds the **sources** of the two animated videos Imelda made for medroyale.co.uk. With them anyone can change a video and render it again. Before this, parts of them were only on Imelda's Mac.

The website itself is a different repo, `Medroyale/medroyale-landing-page`. It only plays the finished files in its `public/video/` folder. Below, "the website repo" means that repo.

This repo normally keeps images and video out of git. This folder is the exception: its screens, music and screen recording were added on purpose (`git add -f`), so the videos can be rebuilt without Imelda's Mac.

## What they look like

The files in `preview/` are copies of what is live on 14 December 2026. The GIFs play right on this page without sound. GitHub cannot play an MP4 inside a page: click the MP4, then download it or open it with **View raw**.

### Home hero card (56.8 s, with music)

![Home hero card, the whole video](preview/home-hero-card.gif)

Full video: [preview/home-hero-card.mp4](preview/home-hero-card.mp4). This is the live `hero-card-v7.mp4`, HEVC: it opens in QuickTime or Safari.

| | | | |
| --- | --- | --- | --- |
| ![0:02](preview/screens/home-hero-card-02s.jpg)<br>0:02 No match? Play a bot | ![0:08](preview/screens/home-hero-card-08s.jpg)<br>0:08 Swipe to answer | ![0:15](preview/screens/home-hero-card-15s.jpg)<br>0:15 Tap a question | ![0:22](preview/screens/home-hero-card-22s.jpg)<br>0:22 Like it? Add it to review mode |
| ![0:29](preview/screens/home-hero-card-29s.jpg)<br>0:29 Rate it: Easy | ![0:36](preview/screens/home-hero-card-36s.jpg)<br>0:36 Open another one | ![0:43](preview/screens/home-hero-card-43s.jpg)<br>0:43 Check the leaderboards | ![0:52](preview/screens/home-hero-card-52s.jpg)<br>0:52 Make your way to Diamond |

### Download-app phone (12 s, silent loop)

![Download-app phone, the whole video](preview/download-app-phone.gif)

Full video: [preview/download-app-phone.mp4](preview/download-app-phone.mp4). This is the live `hero-iphone-v2.mp4`, H.264.

| | | | |
| --- | --- | --- | --- |
| ![0:01](preview/screens/download-app-phone-01s.jpg)<br>0:01 Home, tap Find match | ![0:04](preview/screens/download-app-phone-04s.jpg)<br>0:04 Match found | ![0:07](preview/screens/download-app-phone-07s.jpg)<br>0:07 You win | ![0:10](preview/screens/download-app-phone-10s.jpg)<br>0:10 Leaderboard filtered by university |

## 1. What is live

| Video | Where on the site | Files in the website repo's `public/video/` | Spec | Source here |
| --- | --- | --- | --- | --- |
| **Home hero card** (the app walkthrough in the blue card) | Home page, top. It is the only home hero since the A/B/C test ended: A won (MR-037, 3 Dec 2026). | `hero-card-wide-v7.webm` (Chrome, Firefox)<br>`hero-card-v7.mp4` (Safari, iOS)<br>`hero-card-poster-v2.webp` | 2560×1440, 30 fps, 56.8 s, with music. WebM = VP9 1.2 Mbps (9.0 MB). MP4 = HEVC `hvc1` 1.2 Mbps (8.8 MB). Blue matte `#0049DF` baked in, sRGB tagged. | `home-hero-card/` |
| **Download-app phone** (3D phone: find a match, swipe to answer, filter the leaderboard) | `/download-app` (it used to be home hero variant C) | `hero-iphone-v2.mp4`<br>`hero-iphone-poster-v2.jpg` | 2560×1440, 30 fps, 12.03 s, silent loop, H.264 CRF 18 (2.6 MB). | `download-app-phone/` |

The code that plays them, in the website repo:

- `src/lib/media/video-urls.ts`: the file names (`heroCard`, `heroCardSafari`, `heroCardPoster`, `downloadAppPhone`, `downloadAppPhonePoster`).
- `src/features/hero/hero-card-media.ts`: `pickHeroCardSource()` gives Safari/iOS the HEVC MP4 and every other browser the VP9 WebM. `useHeroMediaGate()` loads the video only after page load, and not at all with reduced motion, Save-Data or a slow connection.
- `src/features/hero/hero-video-card.tsx`: the card, the poster and the play-with-sound button. On phones the same 16:9 video is cropped with `object-cover`.

Imelda did not make the other videos in the website's `public/video/` (`section/*`, `pvp/*`, `textbook-desktop.mp4`). They are not covered here.

## 2. Tools you need

- Node.js and `npx`. Each project pins its HyperFrames version in `package.json`, and `npx` downloads it.
  - The home card uses `hyperframes@0.8.96`.
  - The phone uses `hyperframes@0.8.210`.
  - **Do not upgrade them.** A newer version can change how the frames look, and the card would stop matching what is live.
- Google Chrome (HyperFrames renders through it).
- `ffmpeg` with `libvpx-vp9`, `libx265` and `libx264` (Homebrew `ffmpeg` has all three).
- Disk space: the 4K master render checks for about **125 GB free** before it starts and refuses to run with less.

HyperFrames basics: `npx hyperframes@<version> preview` opens the video in the browser to scrub through it, and `npx hyperframes@<version> lint` checks the project. Docs: https://hyperframes.heygen.com

## 3. Home hero card: how it is made

```text
walkthrough-master/  (9:16 walkthrough, 1080×1920)  --render 4K, transparent-->  master-4k-alpha-norays.webm --+
                                                                                                              +--> compose-2k.sh --> hero-card-wide-vN.webm + hero-card-vN.mp4
rays-layer/          (16:9 light rays only)          --render------------------>  rays-1920x1080.webm --------+
```

The two projects share `home-hero-card/assets/`: the app screens exported from Figma, fonts and the music. The 9:16 walkthrough sits in the middle of the 16:9 card, and the rays layer fills the sides around it.

### To change the walkthrough (a screen, a caption, a timing)

1. Edit `home-hero-card/walkthrough-master/index.html`, or replace a PNG in `home-hero-card/assets/figma-light/` with the same name.
2. `rays-layer/index.html` also contains the walkthrough timeline, which it uses to place the rays around the phone. If you change a timing, make the same change there, then check a composed frame (step 5) to see that the rays still line up.
3. Check it: run `npx --yes hyperframes@0.8.96 preview` in `walkthrough-master/`.
4. Render the transparent 4K master. It takes about 20 minutes:

   ```bash
   cd home-hero-card/walkthrough-master
   npx --yes hyperframes@0.8.96 render --fps 60 --quality high --resolution portrait-4k --format webm --output renders/master-4k-alpha-norays.webm .
   ```

   Render the rays layer too, but only if its timing or look changed:

   ```bash
   cd ../rays-layer
   npx --yes hyperframes@0.8.96 render --fps 30 --quality high --format webm --output renders/rays-1920x1080.webm .
   ```

5. Compose the two layers and encode the site files. Use a **new version number** (v8, v9 …):

   ```bash
   ./compose-2k.sh preview 10 check.png                      # one frame at 10 s, look at it first
   ./compose-2k.sh vp9  renders/hero-card-wide-v8.webm 0049DF 1200
   ./compose-2k.sh hevc renders/hero-card-v8.mp4      0049DF 1200
   ffmpeg -ss 1 -i renders/hero-card-v8.mp4 -frames:v 1 -c:v libwebp -quality 85 renders/hero-card-poster-v3.webp
   ```

   - `0049DF` is the matte colour. It must match the blue hero section (`rgb(0,73,221)`). Otherwise the card shows a visible box.
   - `1200` is the bitrate in kbit/s; it keeps each file around 9 MB.
   - `compose.sh` is the older 1920×1080 version of the same script.

6. Copy the three files into the website repo's `public/video/` and point `heroCard`, `heroCardSafari` and `heroCardPoster` in `src/lib/media/video-urls.ts` at them. Delete the old files in the same pull request.

### Rules learned the hard way

- **Always use a new file name** (`-v8`, `-v9`). Files in `/video` are cached as immutable, so a file re-uploaded under the old name will not update for visitors.
- Keep the sRGB / BT.709 tags that `compose-2k.sh` writes. Without them Chrome shows the matte lighter than the page.
- Safari and iOS must get the HEVC MP4. The VP9 WebM does not play there.
- Test both files before merging: Chrome and Safari, desktop and a real iPhone.
- Content rules from the brand side:
  - usernames on screen are only `imeldaa` and `ikhsansdq`;
  - the Home screen stats are never blank (Weekly Rank #23, Daily Streak 7 🔥);
  - the last frame is clean;
  - the phone stays flat (no 3D tilt).

## 4. Download-app phone: how it is made

```text
taps-overlay/  screen recording flow-hero-6.mp4 + tap rings + swipe trail (1080×2346)  --render-->  flow-hero-6-taps-v2.mp4
                                                                                                      | copy as phone-3d/flow-hero-6-taps-png.mp4
phone-3d/      3D phone around that video (2560×1440)                                  --render-->  hero-iphone-vN.mp4
```

1. `taps-overlay/flow-hero-6.mp4` is the raw screen recording of the app (12 s). `index.html` draws the tap rings (Find match, University, All, Apply) and the swipe trail on top, timed to the frame where the app reacts.
2. Render it:

   ```bash
   cd download-app-phone/taps-overlay
   npx --yes hyperframes@0.8.210 render --fps 30 --crf 10 --video-frame-format png --output renders/flow-hero-6-taps-v2.mp4 .
   cp renders/flow-hero-6-taps-v2.mp4 ../phone-3d/flow-hero-6-taps-png.mp4
   ```

3. Render the phone. `--video-frame-format png` keeps the small text on the phone screen sharp:

   ```bash
   cd ../phone-3d
   npx --yes hyperframes@0.8.210 render --fps 30 --crf 18 --video-frame-format png --output renders/hero-iphone-v3.mp4 .
   ffmpeg -i renders/hero-iphone-v3.mp4 -c copy -movflags +faststart <website-repo>/public/video/hero-iphone-v3.mp4
   ffmpeg -ss 2 -i renders/hero-iphone-v3.mp4 -frames:v 1 -q:v 2 <website-repo>/public/video/hero-iphone-poster-v3.jpg
   ```

4. In the website repo, point `downloadAppPhone` and `downloadAppPhonePoster` in `src/lib/media/video-urls.ts` at the new files.

**Note:** `taps-overlay/index.html` already contains a change that is not live yet. On 11 November the empty Home stats were filled in (Weekly Rank #12, Daily Streak 7 🔥), but that render was never merged. The live `hero-iphone-v2.mp4` was rendered on 9 November, before the change. A new render from this folder therefore shows the filled-in stats.

## 5. Unfinished work and history

- Branches in the website repo with Imelda's unfinished hero work (not merged, not reviewed):
  - `wip/handover-hero-card-2k`
  - `wip/handover-hero-web` (a full-screen hero sized for phones; measured: a 9:15 canvas, 1080×1800, fits iPhone Safari under the navbar)
  - `wip/handover-hero-color-match`
  - `wip/handover-hero-leaderboard-flow`
  - `wip/handover-hero-on-staging`
- Merged pull requests in the website repo with the full reasoning and measurements:
  - #57: colour match and the Safari MP4;
  - #86: card A and variant C;
  - #87: the phone with tap indicators;
  - #89: the 2K card, the HEVC/VP9 choice with VMAF scores, and the dim layer removed.
- The older versions of these projects are in this repo under `marketing/`, as git tags:
  - v1–v6 of the walkthrough: `flow-light@v1…v6`;
  - older phone renders: `iphone-hero@v1…v4`;
  - `card-rays@v1…v2`.

  Only the PNG/audio assets for the versions above are copied here.
