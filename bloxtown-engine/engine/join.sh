#!/bin/bash
# Cinema stories ("// cinema"), run by render-bloxtown-test.yml after the 8 picture parts (parts/p<k>.mp4, parts/events.json):
# joins them, builds the event-driven sound, muxes with the production loudness settings and runs the pre-publish check.
# Results: result/<slug>.mp4 .check.json .report.json .sheet.jpg. Fails only when there is no video or no verdict.
#   bash bloxtown-engine/engine/join.sh <slug>
set -euo pipefail
cd "$(dirname "$0")/../.."; S="$1"; D=bloxtown-engine/stories/$S; mkdir -p out result
for k in 0 1 2 3 4 5 6 7; do echo "file '$PWD/parts/p$k.mp4'"; done > parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i parts/list.txt -c copy out/silent.mp4
DUR=$(python3 bloxtown-engine/engine/build.py "$D"); cp parts/events.json "$D/work/events.json"
# A sound problem must not stop here: precheck reads work/sound_report.json and blocks with the reason.
python3 bloxtown-engine/engine/sound.py "$D/work" "$D/narration/voice.wav" out/full.wav || true
ffmpeg -v error -y -i out/silent.mp4 -i out/full.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -movflags +faststart -af loudnorm=I=-14:TP=-1.5:LRA=11,apad -ar 48000 -c:a aac -b:a 192k -shortest "out/$S.mp4"
cp "out/$S.mp4" result/
ffmpeg -v error -y -i "out/$S.mp4" -vf "fps=24/$DUR,scale=270:480,tile=8x3" -frames:v 1 "result/$S.sheet.jpg"
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$S.mp4")
PEAK=$(ffmpeg -i "out/$S.mp4" -af volumedetect -f null - 2>&1 | sed -nE 's/.*max_volume: (-?[0-9.]+) dB.*/\1/p')
LUFS=$(ffmpeg -i "out/$S.mp4" -af ebur128 -f null - 2>&1 | sed -nE 's/^ *I: *(-?[0-9.]+) LUFS.*/\1/p' | tail -1)
python3 - "$LEN" "$DUR" "$PEAK" "$LUFS" "$D" "result/$S.report.json" <<'P'
import json, sys
from pathlib import Path
ln, dur, peak, lufs = map(float, sys.argv[1:5]); d = Path(sys.argv[5])
read = lambda p: json.loads((d / p).read_text()) if (d / p).exists() else {}
ev, snd, nr = read('work/events.json'), read('work/sound_report.json'), read('narration/report.json')
rep = dict(length_s=round(ln, 2), narration_s=round(dur, 2), peak_db=peak, lufs=lufs, shots=len(ev['shots']),
           mean_shot_s=round(dur / max(1, len(ev['shots'])), 2), audio={k: v for k, v in snd.items() if not k.endswith('_list')},
           voice={k: nr.get(k) for k in ('voice', 'model', 'flagged', 'seconds', 'wps') if k in nr})
Path(sys.argv[6]).write_text(json.dumps(rep, indent=1)); print(json.dumps(rep))
P
python3 bloxtown-engine/precheck.py --transcribe "$D/narration/voice.wav" "$D/narration/heard.json"
# the verdict goes into the artifact only, not into this public log; no check.json = BLOCK
python3 bloxtown-engine/precheck.py "out/$S.mp4" --story "$D" --json "result/$S.check.json" > /dev/null 2>&1 || true
test -s "result/$S.check.json"
