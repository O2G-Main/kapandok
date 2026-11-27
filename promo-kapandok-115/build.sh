#!/bin/sh
set -eu
FILM=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
LIB=${LEMO_OPUSCAR_HOME:-"$HOME/lemo-opuscar"}
cd "$FILM"
mkdir -p work
if [ -z "${PLAYWRIGHT_CHROME:-}" ] && command -v brave >/dev/null; then
  PLAYWRIGHT_CHROME=$(command -v brave)
  export PLAYWRIGHT_CHROME
fi
if [ "${1:-}" != "--mix-only" ]; then
  (cd "$LIB" && node core/render/video.mjs "$FILM" --size 1920x1080 --fps 30 --workers "${WORKERS:-2}" --out "$FILM/work/picture.mp4")
fi
node music.mjs
python3 mix.py
ffmpeg -loglevel error -y -i work/picture.mp4 -i work/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 224k -t 115 -movflags +faststart work/promo.mp4
mv work/promo.mp4 promo-kapandok.mp4
if [ -f cadangan-kapandok.mp4 ]; then
  ffmpeg -loglevel error -y -i cadangan-kapandok.mp4 -i work/voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -af loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000 -t 115 -movflags +faststart work/cadangan.mp4
  mv work/cadangan.mp4 cadangan-kapandok.mp4
fi
ffmpeg -loglevel error -y -ss 6 -i promo-kapandok.mp4 -frames:v 1 -q:v 2 poster.jpg
