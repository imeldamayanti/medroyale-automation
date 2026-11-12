# Script: ScienceRoyale app flow (9:16, 56.75s)

Status: **draft**. Lines marked "confirm" depend on what the ScienceRoyale app actually has.
Keep `script.json` in sync with this file. `tools/gen_vo.py` reads the JSON, not this file.

## Rules

- **Voice:** ElevenLabs Verity (British, upbeat, fast-paced), model `eleven_v4`, same settings as MedRoyale. One clip per line.
- **Start times are fixed.** They match the on-screen action, for example the swipe starts at 4.55s.
- **Each clip must be no longer than `max`.** `max` = the MedRoyale clip length + 10%, capped so it never runs into the next line.
- **If a line is too long:** shorten the text first. Otherwise raise `tempo` in `script.json`, up to 1.15.
- **Estimating length:** Verity reads about 2.7 words per second. Run `python3 tools/gen_vo.py --dry-run` to check every line without spending credits.
- **Brand name:** `eleven_v4` misread "MedRoyale". `tts_text` sends "Science Royale." to the API. If it still sounds wrong, set `"model": "eleven_multilingual_v2"` for that line.
- **Music:** the bed is ducked under each VO start, so keep the starts unchanged.

## VO

| # | Start | Max | Step | MedRoyale (original) | ScienceRoyale (draft) |
|---|---|---|---|---|---|
| 1 | 0.30 | 1.28 | 01 | Find a match. | Find a match. |
| 2 | 1.55 | 2.27 | 02 | No one around? Play a bot. | No one around? Play a bot. |
| 3 | 4.48 | 2.02 | 03 | Swipe left to eliminate. | Swipe left to eliminate. |
| 4 | 6.52 | 1.69 | 03 | Swipe right to answer. | Swipe right to answer. |
| 5 | 9.20 | 1.55 | 04 | Now, review it. | Now, review it. |
| 6 | 10.80 | 1.65 | 04 | Review every question. | Review every question. |
| 7 | 12.50 | 4.85 | 05 | Tap any question to read the explanation, and see what other students say. | (same) |
| 8 | 17.40 | 1.67 | 06 | Open its flashcard. | Open its flashcard. |
| 9 | 19.50 | 1.68 | 07 | Swipe up for the answer. | Swipe up for the answer. |
| 10 | 21.60 | 2.15 | 08 | Like it? Add it to review mode. | Like it? Add it to review mode. |
| 11 | 23.80 | 1.97 | 09 | Then open review mode. | Then open review mode. |
| 12 | 27.15 | 1.55 | 10 | Swipe up to open it. | Swipe up to open it. |
| 13 | 28.75 | 1.79 | 11 | Rate it. Easy. | Rate it. Easy. |
| 14 | 30.65 | 3.00 | 12 | Jump to the textbook, straight from the question. | (same) |
| 15 | 33.90 | 1.74 | 13 | Then open another one. | Then open another one. |
| 16 | 37.55 | 2.70 | 14 | Two textbooks, open at once. | Questions and textbooks, one tap apart. (changed after boss feedback: GCSE students will not open two textbooks at once) |
| 17 | 40.90 | 1.45 | 15 | Check the leaderboards. | Check the leaderboards. |
| 18 | 43.80 | 3.52 | 16 | Filter by your university, and see where you stand. | Jump to your rank, and see where you stand. (confirm, changed after PRD check) |
| 19 | 48.00 | 1.73 | 17 | Show off your badges. | Show off your badges. |
| 20 | 51.25 | 1.75 | 18 | Make your way to Diamond. | Make your way to Diamond. |
| 21 | 55.10 | 0.95 | end | MedRoyale. | ScienceRoyale. (confirm) |

## Captions

Every caption has a kicker ("Step NN") and a heading. The accent is the light-blue part of the heading. A "/" marks a line break.

Keep each heading line to about 20 characters at most: the font is 96px Hanken 800 on a 1080px-wide canvas. Check every caption in the preview.

| Id | Kicker | MedRoyale | ScienceRoyale (draft) | Accent |
|---|---|---|---|---|
| cap1 | Step 01 | Find a match | Find a match | a match |
| cap2 | Step 02 | No match? Play a bot | No match? Play a bot | Play a bot |
| cap3 | Step 03 | Swipe to answer | Swipe to answer | to answer |
| cap4 | Step 04 | Win or learn | Win or learn | learn |
| cap5 | Step 04 | Review every question | Review every question | every question |
| cap6 | Step 05 | Tap a question | Tap a question | a question |
| cap7 | Step 06 | Open its flashcard | Open its flashcard | its flashcard |
| capL | Step 07 | Swipe up for the answer | Swipe up for the answer | for the answer |
| cap8 | Step 08 | Like it? / Add it to review mode | Like it? / Add it to review mode | Add it to review mode |
| cap9 | Step 09 | Open review mode | Open review mode | review mode |
| cap10 | Step 10 | Open it | Open it | it |
| cap11 | Step 11 | Rate it: Easy | Rate it: Easy | Easy |
| cap12 | Step 12 | Open the textbook | Open the textbook | the textbook |
| cap13 | Step 13 | Open another one | Open another one | another one |
| cap14 | Step 14 | Two at once | Switch in one tap | one tap |
| cap15 | Step 15 | Check the leaderboards | Check the leaderboards | leaderboards |
| cap16 | Step 16 | Find your university | Find your rank (confirm, changed after PRD check) | rank |
| cap17 | Step 17 | Display your badges | Display your badges | badges |
| cap18 | Step 18 | Make your way / to Diamond | Make your way / to Diamond | Diamond |

For captions 01, 02, 04 and 18, the accent above is my reading of the template. Check the `.acc` spans in `project/index.html`.

## Other on-screen text in the composition

| Where | MedRoyale text | Change? |
|---|---|---|
| `#pop` swipe hints | "← Swipe left to eliminate", "Swipe right to answer →" | Keep unless the app's gestures differ. |
| `#tiers` | STONE, BRONZE, SILVER, GOLD, DIAMOND, streak "3 6 10 ✓", caption under the badge | STONE, **COPPER**, SILVER, GOLD, DIAMOND (Figma). Streak numbers in the app are 3, 6, 10, 15, 20: check what the template shows under each badge. |
| End cards (`.fcard .lab`) | BATTLE, YOU WIN, HISTORY, FLASHCARDS, REVIEW MODE, TEXTBOOKS, LEADERBOARDS, BADGES | Rename to the ScienceRoyale features. |
| `#typed` (Step 16) | "manc" typed into search → University of Manchester | Not used. ScienceRoyale has no "View by" search (PRD). Remove the typing beat, or reuse the time for the "Go to my position" tap. |
| Logo `alt`, `<title>` | MedRoyale | ScienceRoyale |

## Figma check (2026-11-11)

Source: Figma `Frame 1305`, see `FIGMA-MAPPING.md`. **Bold = guess, needs your check.**

| Item | Figma says | Script |
|---|---|---|
| Brand | "ScienceRoyale" (Hanken Grotesk) | `ScienceRoyale` / spoken "Science Royale" (no change) |
| Step 02 | "Taking too long? … Play a bot" | VO 2 / cap2 fit, no change |
| Step 04 | "Win or learn - either way, it's a W." and "Want to stay sharp? Review the match in your history." | cap4 / VO 5–6 fit, no change |
| Step 05 | Question details has Explanation / Flashcard / Comments tabs | VO 7 fits, no change |
| Step 08–11 | "Review mode", "Remove flashcard", "Show answer", rating 20m / 15d / 1mo / 2.2mo (Easy) | VO 10–13 fit, no change |
| Step 12 | History card links to topic "Cell biology" → textbook "Cell structure" | VO 14 fits, no change |
| Step 13 | Textbook topics list: Cell biology, Bioenergetics, Organisation, Infection and response, … | VO 15 fits. Subject and topic screens missing. |
| Step 16 | PRD: "Remove View by" on Leaderboards. No school or university filter exists. | **Changed to "Jump to your rank, and see where you stand." (uses the "Go to my position" button). Needs your OK.** |
| `#typed` | No search in ScienceRoyale | Not used. |
| Tiers | Figma Badges screen has 5 Cell biology badges: 3 stone, 6 copper, 10 silver, 15 gold, 20 diamond (nodes 2545:3309–3321). PRD agrees (5 streak badges per topic). | "Diamond" is valid, no change. Tier 2 is **COPPER**, not Bronze. |
| End-card labels | Feature screens exist for all 8 | **Keep BATTLE, YOU WIN, HISTORY, FLASHCARDS, REVIEW MODE, TEXTBOOKS, LEADERBOARDS, BADGES (guess, from screen names).** |

Question used in the video: "Which part of a plant cell is the site of photosynthesis?" (answer: Chloroplast). The 5th option "Non-constrast CT" is MedRoyale residue and must be replaced before export.

`python3 tools/gen_vo.py --dry-run`: 17 lines `ok`. 4 lines flagged `LIKELY TOO LONG` (VO 9, 10, 12, 20) by the word-rate estimate. They are word-for-word the MedRoyale lines that fit in the original, so I expect them to pass in the real run (VO 10 has `tempo` 1.1). The real check is Phase 5.
