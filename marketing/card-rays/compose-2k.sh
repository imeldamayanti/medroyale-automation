#!/bin/bash
# 2560x1440 variant of compose.sh (compose.sh itself is untouched).
# usage: compose-2k.sh preview <t_seconds> <out.png>
#        compose-2k.sh alpha   <out.webm> [kbps]          transparent 16:9 card, VP9 + alpha, audio kept
#        compose-2k.sh matte   <out.mp4>  <hex> [kbps]    opaque 16:9 card on the matte colour, H.264, audio kept
#
# Same layers as compose.sh, scaled by 4/3 from the 1920x1080 geometry:
#   master 2160x3840 -> 811x1440 centred at x=875 (the 1080p layout was 608x1080 at x=656, centre 960)
#   rays layer 1920x1080 -> 2560x1440 (rays are soft gradients, so the upscale loses nothing visible)
# The 811 px column is 0.33 px wider per side than the rays cut-out (810.67), so the two cannot leave a gap.
set -euo pipefail
cd "$(dirname "$0")"
MASTER=../medroyale-card-master-wide-rays/renders/master-4k-alpha-norays.webm
RAYS=renders/rays-1920x1080.webm
W=2560; H=1440; MW=811; MX=875
mode=$1; shift

M="[0:v]fps=30,format=yuva420p,scale=${MW}:${H}:flags=lanczos[m]"
R="[1:v]fps=30,format=yuva420p,scale=${W}:${H}:flags=lanczos[r]"
IN="-c:v libvpx-vp9 -i $MASTER -c:v libvpx-vp9 -i $RAYS"

case $mode in
preview)
  t=$1; out=$2
  ffmpeg -v error -y -ss "$t" -c:v libvpx-vp9 -i $MASTER -ss "$t" -c:v libvpx-vp9 -i $RAYS -filter_complex \
    "$M;$R;color=c=0x004AE0:s=${W}x${H}:r=30:d=56.75,format=rgba[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=${MX}:y=0:shortest=1:format=auto,format=rgb24" \
    -frames:v 1 "$out"
  ;;
alpha)
  out=$1; k=${2:-2000}
  FC="$M;$R;color=c=black@0:s=${W}x${H}:r=30:d=56.75,format=yuva420p[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=${MX}:y=0:shortest=1:format=auto,format=yuva420p[v]"
  X="-c:v libvpx-vp9 -pix_fmt yuva420p -b:v ${k}k -maxrate $((k*2))k -deadline good -cpu-used 2 -row-mt 1 -tile-columns 2 -auto-alt-ref 0 -g 240 -r 30 -metadata:s:v:0 alpha_mode=1"
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -an $X -pass 1 -passlogfile pl2k_alpha -f null /dev/null
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -map 0:a $X -pass 2 -passlogfile pl2k_alpha -c:a copy "$out"
  rm -f pl2k_alpha*
  ;;
matte)
  out=$1; hex=$2; k=${3:-2000}
  FC="$M;$R;color=c=0x${hex}:s=${W}x${H}:r=30:d=56.75,format=rgba[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=${MX}:y=0:shortest=1:format=auto,format=gbrp,scale=${W}:${H}:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1:range=tv[v]"
  X="-c:v libx264 -preset slow -profile:v high -b:v ${k}k -maxrate $((k*2))k -bufsize $((k*4))k -r 30 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 -color_range tv"
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -an $X -pass 1 -passlogfile pl2k_matte -f null /dev/null
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -map 0:a $X -pass 2 -passlogfile pl2k_matte -c:a aac -b:a 96k -movflags +faststart "$out"
  rm -f pl2k_matte*
  ;;
vp9|hevc)
  # opaque on the matte colour, sized for ~9 MB: vp9 -> .webm (Chrome/Firefox), hevc -> .mp4 (Safari/iOS)
  out=$1; hex=$2; k=${3:-1200}
  FC="$M;$R;color=c=0x${hex}:s=${W}x${H}:r=30:d=56.75,format=rgba[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=${MX}:y=0:shortest=1:format=auto,format=gbrp,scale=${W}:${H}:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1:range=tv[v]"
  TAGS="-colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 -color_range tv"
  if [ "$mode" = vp9 ]; then
    X="-c:v libvpx-vp9 -b:v ${k}k -maxrate $((k*2))k -deadline good -cpu-used 2 -row-mt 1 -tile-columns 2 -auto-alt-ref 1 -lag-in-frames 25 -g 240 -r 30 $TAGS"
    A="-c:a copy"
  else
    X="-c:v libx265 -preset slow -b:v ${k}k -maxrate $((k*2))k -bufsize $((k*4))k -tag:v hvc1 -g 60 -r 30 -x265-params log-level=error $TAGS"
    A="-c:a aac -b:a 96k -movflags +faststart"
  fi
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -an $X -pass 1 -passlogfile pl2k_$mode -f null /dev/null
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -map 0:a $X -pass 2 -passlogfile pl2k_$mode $A "$out"
  rm -f pl2k_$mode*
  ;;
esac
echo done "$out"
