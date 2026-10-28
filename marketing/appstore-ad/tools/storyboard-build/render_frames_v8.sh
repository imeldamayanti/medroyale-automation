#!/bin/zsh
# Render the 20 static key frames of storyboard-appstore/frames-v8.html into frames-v8/ (stills only, no video),
# then build frames-v8/00-contact-sheet.png.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p frames-v8
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
names=(01-loop-start-blobs 02-headline-blur-in 03-headline-hold 04-underline-gathers 05-ring-opens-logo-blooms 06-logo-hold
       07-logo-lifts-phone-rises 08-notification-pops 09-slide-swap-mid 10-swipe-left-eliminate 11-swipe-right-answer
       12-score-plus-20 13-you-win 14-explanation-answers 15-explanation-marked 16-rate-easy 17-profile-badges
       18-recap-pills-in 19-recap-hold 20-exit-to-blobs)
for i in {1..${#names}}; do
  "$CH" --headless --disable-gpu --hide-scrollbars --window-size=1920,1280 --virtual-time-budget=6000 \
    --screenshot="frames-v8/${names[$i]}.png" "file://$PWD/storyboard-appstore/frames-v8.html?f=$i" >/dev/null 2>&1
done
rm -f frames-v8/00-contact-sheet.png
ffmpeg -loglevel error -y -pattern_type glob -i 'frames-v8/[0-9][0-9]-*.png' \
  -vf "scale=640:-1,tile=4x5:padding=8:color=0x0e1020" \
  -frames:v 1 frames-v8/00-contact-sheet.png
echo "frames-v8 done"
