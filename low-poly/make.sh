#!/bin/bash
# Render one Poly Jitter short: low-poly/<slug>/{story.js,narration/voice.wav,narration/words.json} -> out/<slug>.mp4,
# plus out/<slug>.sheet.jpg (16-frame contact sheet) and a length / loudness / peak check (exit 1 if it fails).
# Runs on the GitHub Linux runner (CHROME_PATH=/usr/bin/google-chrome, WebGL through SwiftShader). Never run a full render on
# the 8 GB MacBook.
#   bash low-poly/make.sh <slug>
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
S="$1"; D=low-poly/$S; O=out/$S
DUR=$(python3 low-poly/engine/build.py "$D")
node low-poly/engine/render.mjs "$D/work" "$O-silent.mp4" "$DUR" 30
SFX="$D/work/sfx.json" node low-poly/engine/music.mjs "$D/narration/voice.wav" "$D/narration/words.json" "$O-audio.wav" "$DUR" $(cat "$D/music.txt" 2>/dev/null || true)
ffmpeg -v error -y -i "$O-silent.mp4" -i "$O-audio.wav" -map 0:v -map 1:a -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p \
  -movflags +faststart -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:attack=2:release=50:level=false,apad -ar 48000 -c:a aac -b:a 192k -shortest "$O.mp4"
rm -f "$O-silent.mp4" "$O-audio.wav"
ffmpeg -v error -y -i "$O.mp4" -vf "fps=16/$DUR,scale=270:480,tile=8x2" -frames:v 1 "$O.sheet.jpg"
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O.mp4")
PEAK=$(ffmpeg -i "$O.mp4" -af volumedetect -f null - 2>&1 | sed -nE 's/.*max_volume: (-?[0-9.]+) dB.*/\1/p')
LUFS=$(ffmpeg -i "$O.mp4" -af ebur128 -f null - 2>&1 | sed -nE 's/^ *I: *(-?[0-9.]+) LUFS.*/\1/p' | tail -1)
echo "done low-poly $S: ${LEN} s, peak ${PEAK} dB, ${LUFS} LUFS"
python3 - "$LEN" "$DUR" "$PEAK" "$LUFS" <<'P'
import sys
ln, dur, peak, lufs = map(float, sys.argv[1:])
bad = [m for m, ok in ((f'length {ln:.2f} s is not the narration length {dur:.2f} s', abs(ln - dur) < .2), ('length outside 20-180 s', 20 <= ln <= 180),
                       (f'peak {peak} dB clips', peak < -0.1), (f'loudness {lufs} LUFS is not about -14', -16 <= lufs <= -12)) if not ok]
sys.exit('check failed: ' + '; '.join(bad) if bad else 0)
P
