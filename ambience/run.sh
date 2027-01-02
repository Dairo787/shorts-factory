#!/bin/bash
# One cloud job. $1 = what to do, the rest = its options.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out ~/amb
SECONDS=0
blender_() {
  [ -d ~/amb/$BL ] || curl -sL https://download.blender.org/release/Blender4.5/$BL.tar.xz | tar xJ -C ~/amb
  sudo apt-get update -q >/dev/null; sudo apt-get install -y -q libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libegl1 libxkbcommon0 libsm6 >/dev/null
  python3 ambience/fetch.py ~/amb; ~/amb/$BL/blender -b --python-exit-code 3 -P "$@" > out/blender.log 2>&1 || { tail -40 out/blender.log; exit 3; }
  grep -iE "error|warn" out/blender.log | head -20 || true
}
py() { for i in 1 2 3; do timeout 120 pip install -q --break-system-packages numpy pillow opencv-python-headless scipy soundfile && break; done; command -v ffmpeg >/dev/null || { sudo apt-get update -q >/dev/null; sudo apt-get install -y -q ffmpeg >/dev/null; }; }
bank() { [ -f ~/amb/bank/index.json ] || python3 ambience/samples.py ~/amb/bank > out/samples.txt; }
mix() { /usr/bin/time -f "music %e s" python3 ambience/music.py ~/amb/bank out/music.flac $1 $2 ${3:-hearth}; [ -z "${5:-}" ] || python3 ambience/moodcheck.py out/music.flac out/mood.json $3; /usr/bin/time -f "mix %e s" python3 ambience/sound.py out/music.flac out/mix.flac $2 ${4:-room}; rm out/music.flac; }   # flac: a 5 hour wav would pass the 4 GB limit of that format
all() { mkdir -p in/plates; for r in ${1//,/ }; do [ $r = self ] && r=$GITHUB_RUN_ID; for n in $(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$r/artifacts?per_page=100" --jq '.artifacts[].name' | sort -u | grep -v small); do gh run download $r -R $GITHUB_REPOSITORY -n $n -D in/x; [ ! -d in/x/plates ] || cp -r in/x/plates/. in/plates/; rm -rf in/x; done; done; ls in/plates; }   # every scene part of these runs in one folder, later runs win
from() { gh run download $1 -R $GITHUB_REPOSITORY -n $2 -D $3; }   # a result of an earlier run
case $1 in
plates) blender_ ambience/$2.py -- out/plates $3 $4; py; python3 ambience/preview.py out/plates out/preview; [ ! -f ambience/$2_outside.py ] || exit 0; python3 ambience/comp.py out/plates out/still 240 still ${5:-0,.37}; [ $3 -lt 1900 ] || python3 ambience/comp.py out/plates out/clip.mp4 240 clip;;   # plates SCENE WIDTH SAMPLES [0,.37 = moments of the loop to show]
music) py; bank; cat out/samples.txt 2>/dev/null || true; mix $2 $3 ${4:-hearth} ${5:-room} numbers
  ffmpeg -v error -y -i out/mix.flac -b:a 160k out/mix.mp3; [ $2 -gt 900 ] || ffmpeg -v error -y -i out/mix.flac -lavfi showspectrumpic=s=1600x500:legend=0:fscale=log:stop=12000 out/spec.jpg; [ $2 -lt 900 ] || python3 ambience/unique.py out/mix.flac out/repeat.json; rm out/mix.flac;;   # music SECONDS SEED MOOD SCENE
clip) py; from $2 $3 in; python3 ambience/comp.py in/plates out/clip.mp4 $4 clip; python3 ambience/comp.py in/plates out/still $4 still;;      # clip RUN ARTIFACT LOOP_SECONDS: 12 s with the loop join in the middle
enc) py; from $2 $3 in; python3 ambience/comp.py in/plates out/raw.mp4 $4 raw; C="-c:v libx264 -profile:v high -preset slow -aq-mode 3 -pix_fmt yuv420p -keyint_min 240 -sc_threshold 0 -bf 2 -flags +cgop -v error"
  for v in "a -crf 17 -g 60 -keyint_min 60" "b -crf 15 -g 240" "c -crf 15 -g 240 -x264-params mbtree=0:ipratio=1.1:pbratio=1.1" "d -crf 12 -g 240" "e -crf 12 -g 240 -x264-params mbtree=0:ipratio=1.1:pbratio=1.1" "f -crf 14 -g 240 -tune stillimage"; do set -- $v; n=$1; shift; ffmpeg -y -i out/raw.mp4 $C "$@" out/$n.mp4; ls -l out/$n.mp4; python3 ambience/pulse.py out/$n.mp4 out/$n.jpg; done 2>&1 | tee out/enc.txt; rm out/raw.mp4;;   # enc RUN ARTIFACT LOOP_SECONDS: which compression keeps still areas still
strips) s=$2; blender_ ambience/$2_outside.py -- out/plates ${@:3}; grep ^strip out/blender.log | tee out/strips.txt; python3 -c "import numpy,PIL" 2>/dev/null || py; python3 ambience/stripview.py out/plates out;;   # strips SCENE [NAMES]: the land that passes a moving window; one machine per name
beds) py; pip install -q --break-system-packages faster-whisper; (cd ambience; python3 bedcheck.py ../out ${@:2});;   # beds NAMES: check recordings before using them as background
look) py; all $2; python3 ambience/comp.py in/plates out/still 240 still $3; [ "${4:-}" != clip ] || python3 ambience/comp.py in/plates out/clip.mp4 240 clip;;   # look RUNS MOMENTS [clip]: pictures from plates and strips of several runs (a,b,c; self = this run)
still) py; from $2 $3 in; python3 ambience/comp.py in/plates out/still 240 still $4;;   # still RUN ARTIFACT 0,.1,.5: moments of the loop from finished plates
loop) py; from $2 $3 in; python3 ambience/comp.py in/plates out/loop.mp4 $4 loop; ls -l out;;   # loop RUN ARTIFACT LOOP_SECONDS
part) py; all $2; python3 ambience/comp.py in/plates out/part_$4.mp4 $3 part 30 $4 $5;;   # part RUNS LOOP_SECONDS I K: piece I of K of the loop, so K machines can share it. RUNS: plates and strips (a,b,c; later ones win)
film) py; bank; R=$2; [ $R != self ] || R=$GITHUB_RUN_ID; v() { python3 -c "import json;print(json.load(open('ambience/videos/$SLUG.json')).get('$1','${2:-}'))"; }; SLUG=$4
  gh run download $R -R $GITHUB_REPOSITORY -D in; for f in $(ls in/*/part_*.mp4 | awk -F_ '{print $NF, $0}' | sort -n | cut -d' ' -f2); do echo "file '$PWD/$f'"; done > in/list.txt; cat in/list.txt; ffmpeg -v error -f concat -safe 0 -i in/list.txt -c copy -video_track_timescale 15360 in/loop.mp4; rm in/*/part_*.mp4
  mix $3 $(v seed) $(v mood hearth) $(v scene) numbers; python3 ambience/long.py in/loop.mp4 out/mix.flac out/film.mp4; rm -rf out/parts; df -h / | tail -1; python3 ambience/verify.py out/film.mp4 in/loop.mp4 out/mix.flac; /usr/bin/time -f 'repeat test %e s' python3 ambience/unique.py out/mix.flac out/repeat.json
  ffmpeg -v error -y -ss $(v thumb_s 31) -i in/loop.mp4 -frames:v 1 -vf "scale=1280:720:flags=lanczos,eq=gamma=1.18:saturation=1.08:contrast=1.03" -q:v 2 out/thumb.jpg
  X="-c:v libx264 -profile:v high -preset slow -aq-mode 3 -pix_fmt yuv420p"; ffmpeg -v error -y -i out/film.mp4 -t 180 -vf scale=1280:-2:flags=lanczos,fade=out:5280:120 -af afade=out:st=176:d=4 $X -crf 22 -maxrate 1100k -bufsize 4M -c:a aac -b:a 160k -movflags +faststart out/first3min_720p.mp4
  if [ "${5:-}" = small ]; then ffmpeg -v error -y -i in/loop.mp4 -vf scale=1280:-2:flags=lanczos $X -x264-params stitchable=1 -keyint_min 240 -sc_threshold 0 -bf 2 -flags +cgop -video_track_timescale 15360 -crf 23 -g 240 out/l720.mp4; python3 ambience/long.py out/l720.mp4 out/mix.flac out/film720.mp4 23; rm -rf out/parts out/l720.mp4; fi
  ls -l out; rm out/mix.flac;;   # film RUN SECONDS SLUG [small]: the long video from the pieces of a loop (self = this run), with the music and sounds named in videos/SLUG.json, checked; small adds a whole 720p copy
send) R=$2; gh run download $R -R $GITHUB_REPOSITORY -n ${4:-then0} -D in; [ -f in/thumb.jpg ] || { command -v ffmpeg >/dev/null || { sudo apt-get update -q >/dev/null; sudo apt-get install -y -q ffmpeg >/dev/null; }; ffmpeg -v error -ss 31 -i in/film.mp4 -frames:v 1 -vf "scale=1280:720:flags=lanczos,eq=gamma=1.18:saturation=1.08:contrast=1.03" -q:v 2 in/thumb.jpg; }; cp in/thumb.jpg out/; ls -l in; python3 ambience/upload.py send $3 in/film.mp4 in/thumb.jpg $R; cp in/sent.json out/;;   # send RUN SLUG [ARTIFACT]: to YouTube. Does nothing while ambience/upload.json says no
sendtest) python3 ambience/upload.py selftest; if [ -n "${2:-}" ]; then R=$2; [ $R != self ] || R=$GITHUB_RUN_ID; gh run download $R -R $GITHUB_REPOSITORY -n $3 -D in; cat in/film.mp4.check.json; df -h / | tail -1; /usr/bin/time -f 'whole film %e s' python3 ambience/upload.py selftest in/film.mp4; fi;;   # sendtest [RUN ARTIFACT]: the upload step against a pretend YouTube, also with a real long film
pick) from $2 $3 in; cp in/$4 out/;;   # pick RUN ARTIFACT FILE: one file of a big result on its own
contact) python3 ambience/fetch.py ~/amb; pip install -q --break-system-packages pillow; python3 ambience/contact.py ~/amb/tex out/contact.jpg;;
esac
echo "$* took $SECONDS s" | tee -a out/time.txt
