#!/bin/bash
# StickFolkFacts: one video folder -> out/<slug>.mp4 (GitHub Actions, Linux; Canvas 2D on the CPU). 2026-12-19.
#   stick-figure/make.sh stick-figure/<slug>                       full video (needs the real narration)
#   stick-figure/make.sh stick-figure/<slug> stills 1,5,9,...      check only: page, sound names, stills + contact sheet
#                                                                  in out/st-<slug>/ (the stand-in narration is fine)
# Steps: build.py (page in <dir>/work) -> cues.mjs (shot spans, sound cues) -> mix.cjs (voice, music, SFX) ->
# render2d.mjs (frames) -> ffmpeg (H.264 + AAC, loudness -14 LUFS like the approved video).
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; cd "$HERE"; mkdir -p out
D="${1%/}"; SLUG=$(basename "$D"); OUT="out/$SLUG"
python3 stick-figure/build.py "$D" >/dev/null
node stick-figure/cues.mjs "$D/work"
node stick-figure/mix.cjs check "$D"
DUR=$(node -e "console.log(require('./$D/work/scenes.json').dur)")
if [ "${2:-}" = stills ]; then
  rm -rf "out/st-$SLUG"; node render2d.mjs "$D/work" "out/st-$SLUG" 0 30 --at "$3"
  ffmpeg -v error -y -pattern_type glob -i "out/st-$SLUG/at-*.jpg" -vf "scale=270:-1,tile=8x2:padding=4" -frames:v 1 "out/st-$SLUG/sheet.jpg"
  echo "stills: out/st-$SLUG/ (sheet.jpg), video length $DUR s"; exit 0
fi
node stick-figure/mix.cjs "$D"
node render2d.mjs "$D/work" "$OUT-silent.mp4" "$DUR" 30
ffmpeg -v error -y -i "$OUT-silent.mp4" -i "$D/work/mix.wav" -map 0:v -map 1:a -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p \
  -movflags +faststart -af loudnorm=I=-14:TP=-1.5,apad -c:a aac -b:a 192k -ar 48000 -shortest "$OUT.mp4"
rm -f "$OUT-silent.mp4"
echo "done stick-figure $SLUG $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT.mp4") s, peak $(ffmpeg -i "$OUT.mp4" -af volumedetect -f null - 2>&1 | grep -o 'max_volume: .*')"
