#!/usr/bin/env bash
# Copy the 9 Nov renders + covers into the prototype as sample media.
# Read-only on the source; the destination is gitignored.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/../automation/work/plan-nov09"
DST="$ROOT/apps/web/public/samples"
mkdir -p "$DST"
for f in "$SRC"/renders/rank*.mp4; do
  code="$(basename "$f" | sed -E 's/^rank[0-9]+-([A-Za-z0-9_-]{11})-.*/\1/')"
  cp "$f" "$DST/$code.mp4"
done
for f in "$SRC"/covers/rank*.png; do
  code="$(basename "$f" .png | sed -E 's/^rank[0-9]+-//')"
  cp "$f" "$DST/$code.png"
done
ls -1 "$DST"
