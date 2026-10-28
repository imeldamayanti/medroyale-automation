#!/bin/zsh
# Render the 21 static key frames of storyboard-appstore/frames-v9.html into frames-v9/ (stills only, no video),
# then build frames-v9/00-contact-sheet.png. Optional args: frame numbers to render only those (e.g. 20 21).
cd "$(dirname "$0")/../.." || exit 1
mkdir -p frames-v9
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
names=(01-headline 02-icon-pop 03-icon-wordmark 04-notification-drop 05-notification-into-phone
       06-copd-lift-left 07-copd-struck-16 08-ccf-lift-right 09-ccf-green-68 10-plus20-flies
       11-header-card-20-0 12-race-mid 13-race-final-72-65 14-win-screen-card 15-explanation-lift
       16-rate-easy-tap 17-back-in-2-2-months 18-profile-card-lift 19-ending-assembling 20-ending-hold 21-loop-fade)
list=(${@:-${(@)$(seq 1 ${#names})}})
for i in $list; do
  "$CH" --headless --disable-gpu --hide-scrollbars --window-size=1920,1280 --virtual-time-budget=6000 \
    --screenshot="frames-v9/${names[$i]}.png" "file://$PWD/storyboard-appstore/frames-v9.html?f=$i" >/dev/null 2>&1
done
if [[ $# -eq 0 ]]; then
  rm -f frames-v9/00-contact-sheet.png
  # 21 frames on a 4-wide grid (6 rows; the last row has one frame)
  ffmpeg -loglevel error -y -pattern_type glob -i 'frames-v9/[0-9][0-9]-*.png' \
    -vf "scale=640:-1,tile=4x6:padding=8:color=0x0e1020" \
    -frames:v 1 frames-v9/00-contact-sheet.png
fi
echo "frames-v9 done"
