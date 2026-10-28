#!/bin/zsh
# Re-render the 15 key frames of ad-v7.html into ../../frames-v7 (stills only, no video).
cd "$(dirname "$0")/../.." || exit 1
mkdir -p frames-v7
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for pair in "0.9:01-opening-text-blur-in" "1.8:02-opening-hold" "3.4:03-phone-rises-notification" "4.6:04-notification-closeup" "6.5:05-swipe-left-wrong-answer" "8.2:06-swipe-right-correct-answer" "9.0:07-score-20" "10.2:08-you-win" "12.4:09-explanation-answers" "13.4:10-explanation-text" "15.6:11-review-mode-answers" "16.5:12-rate-easy" "18.0:13-profile-badges" "20.1:14-recap-pills" "22.4:15-logo-end"; do
  t=${pair%%:*}; n=${pair#*:}
  "$CH" --headless --disable-gpu --window-size=1920,1280 --virtual-time-budget=6000 --screenshot="frames-v7/$n.png" "file://$PWD/storyboard-appstore/ad-v7.html?still&t=$t" >/dev/null 2>&1
done
echo "frames-v7 done"
