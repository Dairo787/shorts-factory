#!/bin/bash
# cloud_cut.sh [this run id]: collect the frames of RUNS and this run, cut VIDEO, make overview pictures; COMPARE = <release tag>/<file.mp4>
set -eo pipefail; mkdir -p cut frames; O=cut/$VIDEO.mp4
for r in $RUNS $1; do echo "== run $r"; bash cinema/gather.sh "$r" frames "$MOD" | cut -c1-600; done
python3 "video/$VIDEO/edit.py" frames "$O" 2>&1 | tee cut/edit.log
echo "SHA256 $(sha256sum "$O" | cut -d" " -f1)" | tee -a cut/edit.log
ffmpeg -v error -i "$O" -f null -; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of compact "$O" | tee -a cut/edit.log
ffmpeg -v error -y -i "$O" -vf "fps=2,scale=300:-1,tile=6x3" -q:v 3 cut/sheet_%02d.jpg   # the finished picture with captions, two a second
[ -z "$COMPARE" ] && exit 0
gh release download "${COMPARE%%/*}" -R "$GITHUB_REPOSITORY" -p "${COMPARE#*/}" -O old.mp4
ffmpeg -hide_banner -i "$O" -i old.mp4 -lavfi "[0:v][1:v]ssim=stats_file=ssim.txt" -f null - 2>&1 | grep SSIM | tee cut/compare.txt
for f in "$O" old.mp4; do ffmpeg -v error -y -i $f -f s16le -ac 1 -ar 48000 "$(basename $f).raw"; ffprobe -v error -show_entries stream=codec_type,nb_frames,duration -of compact $f; done | tee -a cut/compare.txt
python3 - "$(basename "$O").raw" <<'P' | tee -a cut/compare.txt
import re, sys
import numpy as np
q = sorted((float(re.search(r'All:([\d.]+)', l)[1]), i) for i, l in enumerate(open('ssim.txt'))); print('worst frames (likeness, frame):', q[:5])
a, b = (np.fromfile(f, np.int16).astype(float) for f in (sys.argv[1], 'old.mp4.raw')); n = min(len(a), len(b)); d = a[:n] - b[:n]
print('sound: length', len(a), len(b), '; difference', round(20 * np.log10((np.sqrt((d ** 2).mean()) + 1e-9) / np.sqrt((b ** 2).mean())), 1), 'dB under the sound itself')
P
