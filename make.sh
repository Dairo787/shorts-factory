#!/bin/bash
# Render one short into out/<slug>.mp4 plus out/<slug>.txt (title + caption). Runs on the GitHub Actions Linux runner
# and on the Mac (set CHROME_PATH). Both engines are Canvas 2D, drawn on the CPU (no GPU needed).
#   ./make.sh dan-koe <slug>                 night-parable/stories/<slug>/{story.js,timeline.js,caption.txt}; sound effects made in code
#   ./make.sh minimalistic-graphics <slug>   wirefocus/<slug>/{story.js,caption.txt,narration/voice.wav,narration/words.json}
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE"; mkdir -p out
STYLE="$1"; SLUG="$2"; OUT="out/$SLUG"
case "$STYLE" in
  dan-koe)
    D=night-parable/stories/$SLUG
    DUR=$(node -e "import('./$D/timeline.js').then(m=>console.log(m.DUR))")
    node render2d.mjs night-parable "$OUT-silent.mp4" "$DUR" 30 --page "index.html?s=$SLUG"
    node night-parable/sfx.mjs "$OUT-audio.wav" "$D"
    ;;
  minimalistic-graphics)
    D=wirefocus/$SLUG
    DUR=$(python3 glow-figure/build.py "$D")
    node render2d.mjs "$D/work" "$OUT-silent.mp4" "$DUR" 30
    cp "$D/narration/voice.wav" "$OUT-audio.wav"
    ;;
  *) echo "unknown style $STYLE"; exit 2 ;;
esac
ffmpeg -v error -y -i "$OUT-silent.mp4" -i "$OUT-audio.wav" -map 0:v -map 1:a -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -movflags +faststart -af apad -c:a aac -b:a 192k -shortest "$OUT.mp4"
rm -f "$OUT-silent.mp4" "$OUT-audio.wav"
cp "$D/caption.txt" "$OUT.txt"
echo "done $STYLE $SLUG $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT.mp4") s, peak $(ffmpeg -i "$OUT.mp4" -af volumedetect -f null - 2>&1 | grep -o 'max_volume: .*')"
