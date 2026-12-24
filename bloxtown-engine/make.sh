#!/bin/bash
# Render one BloxTown engine short: bloxtown-engine/stories/<slug>/{story.js,narration/voice.wav,narration/words.json}
# -> out/<slug>.mp4, out/<slug>.sheet.jpg (16-frame contact sheet) and out/<slug>.report.json (length, loudness, peak,
# voice-over-song margin). Exit 1 if a check fails. Sound = narration + "Numbers" by TEMPOREX (music/) + the story's cue() effects (sfx/).
# Runs on the GitHub Linux runner (headless Chrome, WebGL through SwiftShader, 1080x1920 with shadows). Never run a full
# render on the 8 GB MacBook.
#   bash bloxtown-engine/make.sh <slug>
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
S="$1"; D=bloxtown-engine/stories/$S; O=out/$S
python3 -c "import json,pathlib,sys;p=pathlib.Path('bloxtown-engine/music');j=json.load(open(p/'music.json'));f=p/j['file'];sys.exit(f'MISSING SOUNDTRACK: {f} (private file, not in git: copy it from the private repo Dairo787/shorts-factory-assets; the workflow does this itself)' if not f.exists() else 'music.json: set start_s/end_s to a melody-only stretch' if j.get('end_s') is None else 0)"
DUR=$(python3 bloxtown-engine/engine/build.py "$D")
T0=$(date +%s)
node bloxtown-engine/engine/render.mjs "$D/work" "$O-silent.mp4" "$DUR" 30
T1=$(date +%s)
python3 bloxtown-engine/engine/audio.py "$D/work" "$D/narration/voice.wav" "$O-audio.wav"
ffmpeg -v error -y -i "$O-silent.mp4" -i "$O-audio.wav" -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -movflags +faststart -af loudnorm=I=-14:TP=-1.5:LRA=11,apad -ar 48000 -c:a aac -b:a 192k -shortest "$O.mp4"
rm -f "$O-silent.mp4" "$O-audio.wav"
ffmpeg -v error -y -i "$O.mp4" -vf "fps=16/$DUR,scale=270:480,tile=8x2" -frames:v 1 "$O.sheet.jpg"
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O.mp4")
PEAK=$(ffmpeg -i "$O.mp4" -af volumedetect -f null - 2>&1 | sed -nE 's/.*max_volume: (-?[0-9.]+) dB.*/\1/p')
LUFS=$(ffmpeg -i "$O.mp4" -af ebur128 -f null - 2>&1 | sed -nE 's/^ *I: *(-?[0-9.]+) LUFS.*/\1/p' | tail -1)
echo "done bloxtown $S: ${LEN} s, peak ${PEAK} dB, ${LUFS} LUFS, video render $((T1 - T0)) s"
python3 - "$LEN" "$DUR" "$PEAK" "$LUFS" "$((T1 - T0))" "$D/work/audio_report.json" "$D/narration/report.json" "$O.report.json" <<'P'
import json, sys
from pathlib import Path
ln, dur, peak, lufs, rsec = map(float, sys.argv[1:6]); ar = json.loads(Path(sys.argv[6]).read_text())
nr = Path(sys.argv[7]); nr = json.loads(nr.read_text()) if nr.exists() else {}
ev = json.loads(Path(sys.argv[6]).with_name('events.json').read_text())
rep = dict(length_s=round(ln, 2), narration_s=round(dur, 2), peak_db=peak, lufs=lufs, video_render_s=rsec, s_per_frame=round(rsec / (dur * 30), 2),
           shots=len(ev['shots']), mean_shot_s=round(dur / max(1, len(ev['shots'])), 2), audio=ar,
           voice={k: nr.get(k) for k in ('voice', 'model', 'flagged', 'seconds', 'wps') if k in nr})
Path(sys.argv[8]).write_text(json.dumps(rep, indent=1)); print(json.dumps(rep))
bad = [m for m, ok in ((f'length {ln:.2f} s is not the narration length {dur:.2f} s', abs(ln - dur) < .2), ('length outside 20-180 s', 20 <= ln <= 180),
                       (f'peak {peak} dB clips', peak < -0.1), (f'loudness {lufs} LUFS is not about -14', -16 <= lufs <= -12)) if not ok]
sys.exit('check failed: ' + '; '.join(bad) if bad else 0)
P
