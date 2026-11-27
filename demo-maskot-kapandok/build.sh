#!/bin/sh
set -eu
FILM=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
LIB=${LEMO_OPUSCAR_HOME:-"$HOME/lemo-opuscar"}
if [ -z "${PLAYWRIGHT_CHROME:-}" ] && command -v brave >/dev/null; then
  PLAYWRIGHT_CHROME=$(command -v brave); export PLAYWRIGHT_CHROME
fi
cd "$FILM"
node sound.mjs
cd "$LIB"
node core/render/video.mjs "$FILM" --size 1280x720 --fps 30 --workers "${WORKERS:-2}" --out "$FILM/out/picture.mp4"
LEMO_COLOR=bt709 sh core/render/mux.sh "$FILM/out/picture.mp4" "$FILM/out/score.wav" "$FILM/kapandok-demo.mp4" 30 0
ffmpeg -v error -y -ss 5 -i "$FILM/kapandok-demo.mp4" -frames:v 1 -q:v 2 "$FILM/poster.jpg"
