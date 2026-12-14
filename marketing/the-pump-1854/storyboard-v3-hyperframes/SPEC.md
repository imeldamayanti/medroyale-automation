# SPEC: The Pump (London, 1854). Storyboard v3 (HyperFrames pose stage)

GOAL:    A UK med student who doesn't follow us watches to the end, comments the organism,
         and remembers MedRoyale as "the 1v1 quiz app".
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps. IG trial reel.
TIME:    71 s x 30 = 2130 frames. VO-led: about 2.2 words/s, 144 words.

LOOK:    The medium is a 1854 broadsheet, letterpress on newsprint, plus cut-paper pieces laid on top.
         - Ground: newsprint #e7ddc4 with fibre noise. Night/underground beats (2, 8) are dark.
         - Ink: soot #1c1915. Accent: oxblood #8e1b14, one focus per frame.
         - Spot plates per act: fog green, amber, terracotta, iron.
         - CTA world: MedRoyale blue #2044D8, plus the real logo on the end card.
         - Type:
           - Headlines: League Gothic 170 px on a torn newsprint strip with an oxblood seal.
           - Captions: Inter 800 46 px on a paper strip.
           - Hook and quiz: Inter 900 on white.
         - Nothing smaller than 28 px.
SAFE:    - Words only in 168-1330 px.
         - Headlines at 200-380 px. Captions at 1150 px (7a at 430 px).
         - Right 120 px clear.
SHOTS:   20 (19 from beats.json + the end card). See STORYBOARD.md and boards/storyboard.html.
BUILD:   ../tools/build_hf.py writes compositions/, index.html, STORYBOARD.md here (poses only, no motion).
