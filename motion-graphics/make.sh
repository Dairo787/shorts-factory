#!/bin/bash
# InfoMotion Daily (motion-graphics): render one video into out/<slug>.mp4 plus out/<slug>-sheet.jpg (12-frame contact sheet).
# Runs on the GitHub Actions Linux runner (render-motion-graphics.yml). Never run a full render on the MacBook (8 GB, control room).
#   motion-graphics/make.sh <slug>     needs motion-graphics/<slug>/{story.js,narration/voice.wav,narration/words.json}
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
SLUG="$1"; D=motion-graphics/$SLUG; E=motion-graphics/engine; OUT="out/$SLUG"
DUR=$(python3 $E/build.py "$D")
node $E/render.mjs "$D/work" "$OUT-silent.mp4" "$DUR" 30
node $E/music.mjs "$D/narration/voice.wav" "$D/narration/words.json" "$DUR" "$OUT-audio.wav"
ffmpeg -v error -y -i "$OUT-silent.mp4" -i "$OUT-audio.wav" -map 0:v -map 1:a -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p \
  -movflags +faststart -af apad -c:a aac -b:a 192k -shortest "$OUT.mp4"
rm -f "$OUT-silent.mp4" "$OUT-audio.wav"
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT.mp4")
ffmpeg -v error -y -i "$OUT.mp4" -vf "fps=12/$LEN,scale=270:-1,tile=6x2:padding=6:color=0x0A0F26" -frames:v 1 -q:v 3 "$OUT-sheet.jpg"
echo "done motion-graphics $SLUG $LEN s, peak $(ffmpeg -i "$OUT.mp4" -af volumedetect -f null - 2>&1 | grep -o 'max_volume: .*')"
