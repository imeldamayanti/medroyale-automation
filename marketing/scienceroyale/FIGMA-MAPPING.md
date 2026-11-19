# Figma mapping (Gate 1 draft, 2026-11-11)

Figma file: "MedRoyale" (channel `5ai64eko`). Source frame: `Frame 1305` (2545:4594), 30 components named `IG / Screen / …`, each 402x874 pt (Home is 402x888). Nothing exported yet. Template is unchanged.

Status: OK = direct match · DERIVE = needs a crop or a small edit · MISSING = not in Figma.

## Screens (assets/figma-light/)

| Template file | Figma node | Status | Note |
|---|---|---|---|
| home-12 | 2545:1659 Home | OK | 402x888 = same 804x1776 as template. |
| find3–find7 | 2545:1797 Finding a match | DERIVE | Figma has one frame with timer "40s". Template needs 5 timer frames (3s–7s). Also the "Play a bot" link sits at the bottom (y=800), not mid-screen (template tap y=732). |
| qA | 2545:2053 Question | OK | |
| qB | 2545:2090 Question crossed out | OK | |
| result-base | 2545:2283 You win vs bot | DERIVE | Template base has the pills and YOU WIN removed. Use the bot variant (bot XP +0). |
| res-pill1 / res-pill2 | 2545:2291 / 2545:2347 (score card children) | DERIVE | Crops, template is 740x70. Exact child to confirm after approval. |
| res-win | 2545:2329 (YOU WIN! + subtitle) | DERIVE | Crop, template is 740x172. |
| history-base-new | 2545:2386 Question history | DERIVE | Template base is the EMPTY list. Figma list is full. Needs the cards hidden. |
| hist1, hist-n1–n3 | card frames inside 2545:2389 Frame 972 (2545:2390, 2545:2416, 2545:2443, 2545:2469) | DERIVE | Card crops (742x370). Figma has 4 cards. |
| hist-clean | 2545:2386 Question history | OK | |
| qd72 | 2545:2506 Question details | DERIVE | Template has no sheet. Figma frame has the sheet open. Needs the sheet hidden. |
| expl-open | 2545:2506 Question details | OK (check tab) | Sheet is open. Confirm it shows the Explanation tab. |
| comm-open | 2545:3462 Comments | OK | |
| hf-open | 2545:2692 Flashcard answer | OK | Sheet open with answer. Front-only peek = 2545:2554 Flashcard. |
| hist-rm2 | 2545:2386 Question history | DERIVE | Template: card with "Remove −" in red, on the card that was just added. Figma: "Remove" is on card 4, not card 1. |
| rm-front | 2545:2830 Review mode | OK | |
| rm-ans | 2545:2851 Review rated | OK | Has 20m / 15d / 1mo / 2.2mo and Easy at (344,737), same as template. |
| tb-chf-hist | 2545:3002 Textbook page ("Cell structure") | OK | |
| tb-list1 | 2545:3028 Textbook topics | DERIVE | Corrected: it IS a picture grid with a "Topic icon / …" for all 7 science topics, in AQA order left to right (Cell biology, Organisation / Infection and response, Bioenergetics / Homeostasis, Inheritance / Ecology). Problem: 15 medical specialty cards remain below it, and "Rheumatology" sits at (213, 729), inside the visible area next to Ecology. |
| tb-cardio | – | MISSING | Subject → topic list screen. |
| tb-ahf | – | MISSING | Second textbook page. Only one textbook page in Figma. |
| lb-weekly | 2545:3144 Leaderboard | OK | |
| uni-a | – | NOT NEEDED | PRD: "Remove View by". No filter sheet in ScienceRoyale. |
| uni-b | – | NOT NEEDED | Same. |
| lb-applied-m | – | NOT NEEDED (new: lb-mypos, DERIVE) | Step 16 becomes "Go to my position" (2545:3263, pill at (118, 712)). Needs the board scrolled to #15 SwiftStoma12. Check if Frame 1009 (2545:3145) holds the full 20 rows unclipped. |
| profile-m | 2545:3274 Badges | OK | Figma also has Stats (3341) and Choose avatar (3393). The note in Figma says not to use the Stats screen. |

## Other assets

| Asset | Figma | Status |
|---|---|---|
| logo.png | Only the text "ScienceRoyale" (2545:1702 on Home, 2545:1781). "Logo · MedRoyale" in Banner final is an empty frame. | ASK |
| tiers/ ×5 (1254x1254) | FOUND (corrects the first draft). Badges screen: "Badge / Cell biology / 3 stone" 2545:3309, "6 copper" 2545:3312, "10 silver" 2545:3315, "15 gold" 2545:3318, "20 diamond" 2545:3321, each 100x100 (diamond 103x100). Export at scale 12.54. Source image resolution unknown: may look soft. Names: stone, copper, silver, gold, diamond (template: bronze → copper). Cell biology only; other 6 topics have no art yet (PRD). | OK, test export |
| endcards/ c0–c7 (536x572) | Not separate files. In the template they are 536x572 crops of the top of the feature screens (battle, win, history, flashcard, review, textbook, leaderboard, profile). Make them from the exported screens. | DERIVE |

## PRD check (2026-11-11)

Source: Notion "MedRoyale PRD" → Other Apps Exploration → ScienceRoyale (GCSE Science) and its table "Code changed from MedRoyale". Page is marked "Working notes, not a PRD yet". Row statuses: most Done, some In progress.

| PRD says | Effect on the video |
|---|---|
| Leaderboards / View by: **removed** (setting `otherPlayerDetails: hidden`). | Step 16 "Filter by your university" cannot exist. Replaced with "Go to my position". uni-a, uni-b, lb-applied-m, `#typed` not needed. |
| Profile / Header: **username and rank only**. No profession, university, country (Profile and Stats & Badges). | Figma Badges, Stats, Choose avatar still show "Medical Student / University of Manchester / United Kingdom". Wrong. Must be removed before export. |
| Find match / Player cards: username, avatar, weekly rank, win streak tiles. **No city, no country.** Bot card: one tile "I'm a bot! 🤖". | "Finding a match" and the bot card on "You win vs bot" are right. "Match found", "Play solo", and the player cards on "You win" show Medical Student / MIT / Telkom University / Indonesia / Unranked. Wrong. |
| Question screen / Answer options: **4 options**. MedRoyale has 5. | The 5th option "Non-constrast CT" is residue, confirmed. Layout has 4 options, so `#opt-cover`, `#tick-ring` and the swipe coordinates move (Phase 3). |
| Profile / Profile photo: **our avatars only**. No upload, no camera. | No camera badge on the profile photo. Figma Badges has a small icon (Frame 279, 24x24): check it is not a camera. |
| Profile / Badge seed: **5 streak badges per topic** (3 / 6 / 10 / 15 / 20), named "Cell biology Streak 3". Cell biology art is done, the other 6 topics are not. | These are the 5 "tiers". Figma names them stone, copper, silver, gold, diamond, and they are in this frame (see Other assets). |
| Textbook / Editing: **off**. | No Original / Editable switch on textbook screens. Figma Textbook page has none: OK. |
| Textbook / Topic cards: tall cards, each topic its own colour (pink to green), with a picture ("Topic pictures"). Order follows AQA. | tb-list1 should be a coloured topic grid with pictures in AQA order. Figma has the 7 science cards in the right order, but 15 medical specialty cards remain under them. |
| Textbooks: named by the AQA spec heading (Eukaryotes and prokaryotes, Animal and plant cells, Cell specialisation, Microscopy, Osmosis …). The app shows textbooks, not subtopics. | tb-cardio (list of textbooks inside Cell biology) can use these real names. Figma Textbook page title says "Cell structure" (a subtopic) while its content is "Eukaryotes and prokaryotes". Title should be the textbook name. Chloroplast content really belongs to "Animal and plant cells". |
| Question history / Comments: on, text only, each comment checked, **Report** next to Reply. | Figma Comments screen already has Reply and Report: OK. |
| Home / Mode switch hidden (Biology only). Exam countdown: Undecided. | Nothing to show. Do not add a countdown. |
| Brand: name "ScienceRoyale". Icon and website icon say "Science" over "Royale", white on MedRoyale blue. "SciRoyale" is only the name under the icon, never on a picture. Colours stay MedRoyale blue for now (green #14853F proposed, undecided). | Logo for the end card is the stacked "Science / Royale" wordmark, not the one-line text. Aspect differs from the template (628x106), so `#lg` needs a resize (Phase 2). Do not use "SciRoyale" anywhere. Background colour: MedRoyale blue. |
| Wording: never call the app official, never say an exam board made or approves it. No exam board logos. | Script is fine. Keep "GCSE" only as a course word. |
| Real Figma for ScienceRoyale: file "Atlas-MedRoyale", ScienceRoyale page (node 14715-55440), Release 8.3: app screens, marketing screens, store screenshots, brand sheet, avatars asset sheet. | The plugin is connected to a different file ("MedRoyale"). Logo, end cards and badges may be in the Atlas file. Needs you to open it in the plugin. |

## Re-check after your additions (2026-11-11, second scan)

Frame 1305 grew from 5922x2324 to 5922x4000. One new top-level item: `IG / Avatar` (2548:4703), a component set of 10 avatars, 240x240 each: Mitochondrion, Neuron, DNA, Red blood cell, Bacterium, Leaf, Virus, Tardigrade, Atom, Bee. No other screen was added or changed. The page still has the same 55 top-level frames.

Screens that still use PHOTOS instead of avatars (PRD: avatars only, no photos):
- Badges / Stats / Choose avatar: profile photo "Male 39".
- Comments: "Male 37", "Male 40" (the other three comment avatars are "Rectangle 122", unknown).
- Leaderboard: podium and rows ("notion-avatar-…").
- Textbook page: an image "WhatsApp Image 2025-04-04 …" inside the page body. Check it is our own figure.
- Question, Question crossed out, Answer explained, You win, You win vs bot, Match found, Play solo: "Rectangle 121/122/123" fills. Cannot tell from the data if they are avatars or photos. Looks like photos until exported.

Also found now that nested layers are loaded:
- Leaderboard header still has the "View by..." button (2545:3268, at (253, 78), 97x32) next to the search icon. PRD: removed. Must be hidden, otherwise the new step 16 contradicts the screen.
- Textbook page header has undo / redo / menu icons (editing controls). PRD: editing is off.
- Review filter lists medical topics (Diverticulitis, Peptic Ulcer Disease, Ulcerative Colitis …). Screen not used in the flow.

## Residue from MedRoyale inside the ScienceRoyale screens (must fix before export)

- Question / Question crossed out / Answer explained / Comments: 5th option is "Non-constrast CT".
- Match found / Play solo / Badges / Stats: "Medical Student", "Massachusetts Institute of Technology", "Doctor", "University of Manchester".
- Textbook topics: list continues with Rheumatology, Psychiatry, Ophthalmology, Nephrology, Urology, Obs & gynae, Breast, Orthopaedics, Endocrinology, Paediatrics, Haematology, ENT, Vascular, Infectious Disease.
- Review filter: "A global power", "The 20th century", "Britain since 1945" (history topics). Not used by the template flow.
- Textbook page: footer "Contains public sector information licensed under the Open Government Licence".
- Home: "Battle another GCSE student", but profile and result screens say "University" (Telkom University, Manchester, MIT). Mixed audience.
- Result screens: "Unranked", "Telkom University", "Indonesia".
- Flag images on player cards: "You win" / "You win vs bot" (image 92 2545:2302, image 94 2545:2353, 20x15) and Badges / Stats / Choose avatar (image 50, 20x15). PRD: no country.
- Leaderboard: the row for SwiftStoma12 (#15) sits at y=1125 in the node, outside the 874pt screen. For the "Go to my position" step the board must be shown scrolled. The List node is only 313pt high, so a plain export may clip it. Needs one extra frame.

## Tap coordinates (screen pt, 402x874) — Figma vs template

| Step | Template tap | Figma position | Change |
|---|---|---|---|
| 01 Find match | (201, 504) | Find match row centre (175, 484) | y −20 |
| 02 Play a bot | (200, 732) | "Play a bot" (294, 800) | x +94, y +68. Cam move too. |
| 04 Question history (result) | (145, 802) | (146, 802) | same |
| 06 View flashcard | (295, 520), 2nd card | card 1 "View flashcard" (296, 294) | y −226, flow now uses card 1 (photosynthesis) |
| 08 Review mode + | (107, 520) | card 1 "Review mode" (90, 294) | x −17, y −226 |
| 09 Review mode row | (201, 732) | Home "Review mode" row (183, 712) | x −18, y −20 |
| 11 Easy | (344, 737) | (344, 737) | same |
| 12 History tab / Textbook link | (120, 803) / (112, 380) | nav (120, 804) / "Cell biology" link (84, 216) | link: x −28, y −164 |
| Bottom nav tabs | x = 40, 120, 201, 281, 361, y = 803 | x = 40, 120, 201, 281, 361, y = 804 | same |
| 13 grid → subject → topic | (300,230) / (160,298) | screens missing | blocked |
| 15 trophy tab | (281, 803) | (281, 804) | same |
| 16 View by / search / pick | (300,94) / (200,396) / (110,462) | not in app. Replaced by "Go to my position" (118, 712) | new tap, new scroll |

Not yet checked: the `cam()` / `camTo()` / `HC()` calls and the overlay positions (`#tick-ring`, `#opt-cover`, `#plus20`, `#hist-list`, `#typed`, `res-pill*`). They get updated in Phase 3 once the new PNGs are in place.
