#!/bin/bash
# usage: compose.sh preview <t_seconds> <out.png>      one composited frame, for checking
#        compose.sh alpha   <out.webm>                  16:9 transparent card (rays extended past the 9:16 column)
#        compose.sh matte   <out.mp4|out.webm> <hex>    16:9 opaque card on the matte colour, audio kept
#
# Inputs: the 9:16 4K alpha master (rendered by medroyale-flow-light-v6-web-desktop) and the rays-only 16:9
# layer rendered by this project. The rays layer is already cut out where the master sits, so the two never overlap.
set -euo pipefail
cd "$(dirname "$0")"
MASTER=../medroyale-card-master-wide-rays/renders/master-4k-alpha-norays.webm
RAYS=renders/rays-1920x1080.webm
mode=$1; shift

# master: 2160x3840 -> 608x1080, centred at x=656 (same geometry the rays layer was rendered with)
M="[0:v]fps=30,format=yuva420p,scale=608:1080:flags=lanczos[m]"
R="[1:v]fps=30,format=yuva420p[r]"
IN="-c:v libvpx-vp9 -i $MASTER -c:v libvpx-vp9 -i $RAYS"

case $mode in
preview)
  t=$1; out=$2
  ffmpeg -v error -y -ss "$t" -c:v libvpx-vp9 -i $MASTER -ss "$t" -c:v libvpx-vp9 -i $RAYS -filter_complex \
    "$M;$R;color=c=0x004AE0:s=1920x1080:r=30:d=56.75,format=rgba[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=656:y=0:shortest=1:format=auto,format=rgb24" \
    -frames:v 1 "$out"
  ;;
alpha)
  out=$1
  FC="$M;$R;color=c=black@0:s=1920x1080:r=30:d=56.75,format=yuva420p[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=656:y=0:shortest=1:format=auto,format=yuva420p[v]"
  X="-c:v libvpx-vp9 -pix_fmt yuva420p -b:v 800k -maxrate 1600k -deadline good -cpu-used 2 -row-mt 1 -tile-columns 1 -auto-alt-ref 0 -g 240 -r 30 -metadata:s:v:0 alpha_mode=1"
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -an $X -pass 1 -passlogfile pl_alpha -f null /dev/null
  ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -map 0:a $X -pass 2 -passlogfile pl_alpha -c:a copy "$out"
  rm -f pl_alpha*
  ;;
matte)
  out=$1; hex=$2
  FC="$M;$R;color=c=0x${hex}:s=1920x1080:r=30:d=56.75,format=rgba[bg];[bg][r]overlay=shortest=1:format=auto[a];[a][m]overlay=x=656:y=0:shortest=1:format=auto,format=gbrp,scale=1920:1080:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1:range=tv[v]"
  case $out in
  *.webm)
    X="-c:v libvpx-vp9 -b:v 1100k -maxrate 2200k -deadline good -cpu-used 2 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 240 -r 30 -colorspace bt709 -color_range tv"
    ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -an $X -pass 1 -passlogfile pl_matte -f null /dev/null
    ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -map 0:a $X -pass 2 -passlogfile pl_matte -c:a copy "$out"
    rm -f pl_matte*
    ;;
  *.mp4)
    ffmpeg -v error -y $IN -filter_complex "$FC" -map "[v]" -map 0:a -c:v libx264 -preset slow -profile:v high -b:v 1100k -maxrate 2200k -bufsize 4400k -r 30 -g 60 \
      -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 -color_range tv -c:a aac -b:a 96k -movflags +faststart "$out"
    ;;
  esac
  ;;
esac
echo done "$out"
