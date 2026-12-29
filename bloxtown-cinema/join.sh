#!/bin/bash
# Runs in render-bloxtown-cinema.yml after the 8 picture parts: joins them, builds the event-driven sound, muxes with the
# production loudness settings and checks. Nothing is published; the results go to result/ (artifact).
#   bash bloxtown-cinema/join.sh <slug> <duration> <from> <to>      (from/to = seconds; 0 and the duration = whole video)
set -euo pipefail
cd "$(dirname "$0")/.."; S="$1"; DUR="$2"; FROM="${3:-0}"; TO="${4:-0}"; D=bloxtown-cinema/stories/$S; mkdir -p out result
[ "$TO" = 0 ] || [ -z "$TO" ] && TO="$DUR"; FULL=$(python3 -c "print(int(float('${FROM:-0}') == 0 and abs(float('$TO') - $DUR) < .05))")
for k in 0 1 2 3 4 5 6 7; do [ -f "parts/p$k.mp4" ] && echo "file '$PWD/parts/p$k.mp4'"; done > parts/list.txt; cat parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i parts/list.txt -c copy out/silent.mp4
python3 bloxtown-cinema/build.py "$D" >/dev/null; [ -f "$D/work/events.json" ] || cp parts/events.json "$D/work/events.json"
RC=0; python3 bloxtown-cinema/sound.py "$D/work" "$D/narration/voice.wav" out/full.wav || RC=1; cp "$D/work/sound_report.json" "$D/work/events.json" result/
ffmpeg -v error -y -ss "${FROM:-0}" -to "$TO" -i out/full.wav out/cut.wav
ffmpeg -v error -y -i out/silent.mp4 -i out/cut.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -movflags +faststart -af loudnorm=I=-14:TP=-1.5:LRA=11,apad -ar 48000 -c:a aac -b:a 192k -shortest "out/$S.mp4"
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$S.mp4")
ffmpeg -v error -y -i "out/$S.mp4" -vf "fps=24/$LEN,scale=270:480,tile=8x3" -frames:v 1 "result/$S.sheet.jpg"; cp "out/$S.mp4" result/
echo "length $LEN s; $(ffmpeg -i "out/$S.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E ' I:| Peak:' | tail -2 | tr -s ' ' | tr '\n' ' ')" | tee result/loudness.txt
if [ "$FULL" = 1 ]; then
  python3 bloxtown-engine/precheck.py --transcribe "$D/narration/voice.wav" "$D/narration/heard.json" && cp "$D/narration/heard.json" result/
  python3 bloxtown-engine/precheck.py "out/$S.mp4" --story "$D" --json "result/$S.check.json" 2>&1 | tee result/precheck.txt || RC=1
fi
exit $RC
