#!/bin/zsh
# Grabs one still per beat from ad-v3.html (?still=1) with headless Chrome -> v3/frames/bNN.jpg
cd "${0:A:h}/.."
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROF="${TMPDIR:-/tmp}/adv3-chrome"; mkdir -p "$PROF" v3/frames
TIMES=(2.7 4.6 6.1 7.5 9.4 12.7 15.3 17.35 20.5 22.85 24.0 25.6 26.9)
i=0
for t in $TIMES; do
  n=$(printf "%02d" $i)
  "$CH" --headless=new --disable-gpu --user-data-dir="$PROF" --allow-file-access-from-files --hide-scrollbars \
    --window-size=1200,800 --virtual-time-budget=4000 --screenshot="v3/frames/b$n.png" "file://$PWD/ad-v3.html?t=$t&still=1" >/dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('v3/frames/b$n.png').convert('RGB').save('v3/frames/b$n.jpg', quality=86)" && rm "v3/frames/b$n.png"
  i=$((i+1))
done
echo done $i
