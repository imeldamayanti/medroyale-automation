# Flow: beat sheet (9:16, 1080x1920, 56.75s, 60fps)

The flow and timing are copied from the MedRoyale video. Only the content changes. Times are approximate (≈), anchored on VO starts. Exact times live in `project/index.html`; each step has a `// S..` or `// Step ..` comment.

## Visual system (unchanged)

- A phone mockup (607x1291, inside a 1080x1920 frame) shows a 402x874pt app screen scaled 1.45x.
- A camera zooms and pans to the action. It is clamped, so the whole phone always stays inside the frame (max zoom ≈1.2x).
- Captions sit at the top: an "Step NN" kicker plus a heading of 96px Hanken 800. Words slide up in, and the caption lifts out.
- A touch dot with a ripple marks taps, and swipe hints appear as pills.
- Breakouts: some elements lift out of the phone (YOU WIN, the history card, badges).
- Ending: tier climb (Stone to Diamond), a burst of 8 feature cards, then the logo slam with rays.
- Audio: a 120bpm beat bed at volume 0.34, pre-ducked under the VO. SFX are click, whoosh, pop, ping, sparkle, impact, riser and chime.

## Steps

| ≈ Time | Step | What happens | Screens needed (2x PNG, 804px wide) | VO |
|---|---|---|---|---|
| 0.0–1.4 | 01 Find a match | Phone flies in. Home screen, tap "Find match". | Home with a rank card (`home-12`) | 1 |
| 1.4–3.5 | 02 No match? Play a bot | Finding-match screen, timer counts, tap "Play against a bot". | Finding match, 5 frames of the timer (`find3`–`find7`) | 2 |
| 3.5–6.5 | 03 Swipe to answer | Question card. Swipe left eliminates an option (strike), swipe right answers, then +20 and a tick. | Question (`qA`), question with the option struck (`qB`) | 3, 4 |
| 6.5–12.4 | 04 Win or learn / Review every question | Result screen, YOU WIN lifts out with sparks, tap Question history. The history list fills in. | Result base and score pills (`result-base`, `res-pill1`, `res-pill2`, `res-win`), history card (`hist1`), history list and its rows (`history-base-new`, `hist-n1`–`hist-n3`) | 5, 6 |
| 12.4–17.3 | 05 Tap a question | Tap a card, open question details, swipe up for the explanation, tap the Comments tab. | Question details (`qd72`), explanation open (`expl-open`), comments open (`comm-open`) | 7 |
| 17.3–19.4 | 06 Open its flashcard | Back, tap View flashcard. The sheet peeks with the front only. | Clean history (`hist-clean`), flashcard sheet (`hf-open`) | 8 |
| 19.4–21.5 | 07 Swipe up for the answer | Swipe the sheet up and the answer shows. | Flashcard answer (in the `hf-` / `rm-` set) | 9 |
| 21.5–23.7 | 08 Add it to review mode | Sheet down, tap "Review mode +", which turns into "Remove −". | History with the review state (`hist-rm2`) | 10 |
| 23.7–27.0 | 09 Open review mode | Home tab, then the Review mode row. | Home (`home-12`, reused) | 11 |
| 27.0–28.6 | 10 Open it | The same flashcard in review mode. Swipe up "Show answer". | Review mode front and answer (`rm-front`, `rm-ans`) | 12 |
| 28.6–30.5 | 11 Rate it: Easy | Tap Easy, and a "Back in 2.2 months" pill appears. | (`rm-ans` state) | 13 |
| 30.5–33.8 | 12 Open the textbook | History tab, tap a topic link, the textbook opens. | Textbook from history (`tb-chf-hist`) | 14 |
| 33.8–37.4 | 13 Open another one | Textbook tab, subject grid, a subject, a topic. | Subject grid (`tb-list1`), subject topic list (`tb-cardio`), second textbook (`tb-ahf`) | 15 |
| 37.4–40.8 | 14 Switch in one tap (ScienceRoyale; MedRoyale: "Two at once") | Toggle between Question history and the textbook with the bottom nav. | (reuses `hist-rm2` and the textbook screens) | 16 |
| 40.8–43.7 | 15 Check the leaderboards | Trophy tab, weekly leaderboard. | Leaderboard (`lb-weekly`) | 17 |
| 43.7–47.9 | 16 Find your school | "View by…" sheet, tap search, type a name, results, pick one, the filtered board shows. | Search results (`uni-a`, `uni-b`), filtered board (`lb-applied-m`) | 18 |
| 47.9–50.9 | 17 Display your badges | Profile tab, push into the banner, three badges lift out. | Profile (`profile-m`) | 19 |
| 49.0–53.0 | 18 Make your way to Diamond | Tier climb Stone, Bronze, Silver, Gold, Diamond, with a streak. | 5 tier badges (`assets/tiers/*.png`, 1254x1254, transparent) | 20 |
| 53.0–55.0 | End card burst | 8 feature cards fly in, then get sucked into the centre. | 8 card images (`assets/endcards/c0–c7.jpg`, 536x572) and their labels | – |
| 55.0–56.75 | Logo | Logo slam, rays, shine, chime. | Logo (`assets/figma/logo.png`, transparent, about 628x106) | 21 |

The asset-to-step mapping above comes from file names and the template's scene notes. Confirm it in the template preview before exporting screens; the preview shows each image in context.

## Screen export rules

- **Same file name, same size:** 804px wide (402pt at 2x). Heights in the template are 1748–1776px. A same-name replacement needs no code change.
- **Same layout:** the button the touch dot taps must sit where the MedRoyale button sat. Otherwise move the taps (see `PLAN.md` Phase 3).
- **Light theme.** Status bar shows 9:41, as in the MedRoyale exports.
- **People:** names, avatars and schools in the screens must be fictional or approved. MedRoyale used AI-generated portraits.

## Full asset list used by the template

`figma-light/`: comm-open, expl-open, find3–find7, hf-open, hist-clean, hist-n1–hist-n3, hist-rm2, hist1, history-base-new, home-12, lb-applied-m, lb-weekly, profile-m, qA, qB, qd72, res-pill1, res-pill2, res-win, result-base, rm-ans, rm-front, tb-ahf, tb-cardio, tb-chf-hist, tb-list1, uni-a, uni-b (34 files)

`figma/logo.png`, `tiers/` (stone, bronze, silver, gold, diamond), `endcards/` (c0–c7)

Audio is reused as-is: `audio/beat-5675-duck.wav` and `sfx/*`. VO goes in `vo/vo01–vo21.wav`.
