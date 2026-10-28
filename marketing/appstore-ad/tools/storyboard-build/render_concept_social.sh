#!/bin/zsh
# Render the 8 static key frames of storyboard-appstore/concept-social.html into frames-social/ (stills only, no video),
# then build frames-social/00-contact-sheet.png. Optional args: frame numbers to render only those (e.g. 2 4).
cd "$(dirname "$0")/../.." || exit 1
mkdir -p frames-social
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
names=(01-solo-revision 02-invite-friend 03-card-splits 04-duel-swipe 05-win 06-learn-together 07-city-ranking 08-loop-back)
list=(${@:-${(@)$(seq 1 ${#names})}})
for i in $list; do
  "$CH" --headless --disable-gpu --hide-scrollbars --window-size=1920,1280 --virtual-time-budget=6000 \
    --screenshot="frames-social/${names[$i]}.png" "file://$PWD/storyboard-appstore/concept-social.html?f=$i" >/dev/null 2>&1
done
if [[ $# -eq 0 ]]; then
  rm -f frames-social/00-contact-sheet.png
  ffmpeg -loglevel error -y -pattern_type glob -i 'frames-social/[0-9][0-9]-*.png' \
    -vf "scale=960:-1,tile=2x4:padding=10:color=0x0e1020" \
    -frames:v 1 frames-social/00-contact-sheet.png
fi
echo "frames-social done"
