# SPEC — MedRoyale App Store header ("Play a friend" storyline)

GOAL:    a med student scrolling the App Store gets it in one loop: revising here means playing a real person, then learning from each other.
OUTPUT:  HyperFrames, 1920 x 1280 (3:2, delivery 3840 x 2560 like the earlier ad), 30 fps, muted.
TIME:    15 s x 30 fps = 450 frames, seamless loop (frame 449 == frame 0). No music, no voice.

LOOK:
- Ground: two worlds. Act 1 "Medical revision." = app white #F4F5FB, flat. Act 2 "Made social." = MedRoyale brand blue #2B3BCD
  (the app's own Weekly Rank / Daily Streak tiles), flat, no gradient. The switch is a colour flood caused by the opponent being found.
- Ink: #121217 on white, #FFFFFF on blue. Accent: #A9C4FF on the word "social." only.
- Display: Hanken Grotesk 700, 104 px (8.1% of height), tracking -2.8%, left column x = 140, never centred.
- Medium: the real app. Every screen is a Figma export (`assets/screens/`); patches only fix names/university/flag/avatars.
- Phone: real iPhone shape, #101117 body, 14 pt bezel, 62 pt radius, Dynamic Island; contact shadow 0 40px 90px rgba(18,24,80,.28).
  No tilt, no 3D, no glass.

OBJECTS:
- Home screen (real) with the "Find match · Battle another med student" row the finger taps.
- Finding match screen (real): ikhsansdq card (patched to Manchester / UK), "7s", searching card that becomes imeldaa's card.
- Duel question (real qA → qB): COPD struck, CCF green, Score 20.
- Question details → comments thread (real): imeldaa "Quick way to remember it", ikhsansdq "@imeldaa this is so helpful, thank you".
- Weekly leaderboard podium (real): imeldaa #1, ikhsansdq #2.
- Touch dot: 88 px white ring, 60% fill, appears only while a finger acts.

MOTION:
- Camera = one wrapper (`#cam`): x, y, scale. Moves 0.5–0.7 s `power2.inOut`, then dead still while the UI acts.
- Arrivals `expo.out` 0.5 s; exits 40–50% shorter, `power3.in`.
- Title words: blur 8 px → 0 + opacity 0 → 1, 0.15 s, words 0.08 s apart, no translate. Landed titles never move.
- +20 chip: one carry-across, 0.45 s `power2.inOut`, blur peak 6 px.

SHOTS (one continuous take, no hard cut between worlds):
- 0.0–1.4   Home, phone at 85% height, right of centre. "Medical revision." held left. Finger enters, rests on "Find match".
- 1.4–2.2   Tap → zoom through the row (z 1.2 → 2.0); match cut into Finding match on the row's rebound.
- 2.2–3.6   Finding match: ikhsansdq card + "7s". Camera drifts to the searching card; it becomes imeldaa's card at 3.0.
- 3.2–3.6   Colour flood white → brand blue; "Made social." blurs in word by word. (reads 3.4–5.0)
- 3.6–7.0   Blur swap to the duel. Swipe left strikes COPD (5.0), swipe right turns CCF green (5.9), +20 carries into Score 20 (6.3).
- 7.0–11.0  Blur swap to the question's comments. Camera at z 2.5 reads imeldaa's tip (7.6–9.0), pans to ikhsansdq's reply (9.2–10.6).
- 11.0–13.0 Blur swap to Weekly leaderboard; punch on the podium imeldaa #1 / ikhsansdq #2.
- 13.0–15.0 Pull back to Home, "Made social." blurs out, ground floods back to white = frame 0.

BANNED: gradients, glow, particles, glass; floating cards on an empty ground; invented screens or skeleton UI;
pill feature tags; centred title over UI; titles that move after landing; floating/breathing loops; tilted phones;
the logo docked in a corner; a feature list; three panels in a row; text under 31 px at 1280.

QA: frames 0.8, 2.0, 3.5, 5.4, 6.5, 9.0, 12.0, 14.6 — phone ≥ 40% of the frame, every read line ≥ 31 px,
only imeldaa / ikhsansdq named in the duel and comments, frame 14.6 matches frame 0.
