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
py() { pip install -q --break-system-packages numpy pillow opencv-python-headless scipy soundfile; command -v ffmpeg >/dev/null || { sudo apt-get update -q >/dev/null; sudo apt-get install -y -q ffmpeg >/dev/null; }; }
bank() { [ -f ~/amb/bank/index.json ] || python3 ambience/samples.py ~/amb/bank > out/samples.txt; }
case $1 in
plates) blender_ ambience/$2.py -- out/plates $3 $4; py; python3 ambience/preview.py out/plates out/preview.jpg; python3 ambience/comp.py out/plates out/still 60 still;;   # plates SCENE WIDTH SAMPLES
music) py; bank; cat out/samples.txt 2>/dev/null || true; time python3 ambience/music.py ~/amb/bank out/music.wav $2 $3; python3 ambience/sound.py out/music.wav out/mix.wav
  ffmpeg -v error -y -i out/mix.wav -b:a 160k out/mix.mp3; ffmpeg -v error -y -i out/mix.wav -lavfi showspectrumpic=s=1600x500:legend=0:fscale=log:stop=12000 out/spec.png; rm out/*.wav;;   # music SECONDS SEED
contact) python3 ambience/fetch.py ~/amb; pip install -q --break-system-packages pillow; python3 ambience/contact.py ~/amb/tex out/contact.jpg;;
esac
echo "$* took $SECONDS s" | tee -a out/time.txt
