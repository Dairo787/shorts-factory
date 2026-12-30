#!/usr/bin/env bash
# Self-test of the placement check: the planted faults are found with the fixes off, and the fixes remove them.
set -euo pipefail
cd "$(dirname "$0")/.."
D=$(mktemp -d)/story; mkdir -p "$D/narration"
cp bloxtown-engine/placement-test/story.js "$D/"; cp bloxtown-engine/placement-test/words.json "$D/narration/"
ffmpeg -v error -f lavfi -i anullsrc=r=24000:cl=mono -t 9 "$D/narration/voice.wav"
found() { BT_NOFIX=$1 python3 bloxtown-engine/engine/build.py "$D" >/dev/null && node bloxtown-engine/precheck.mjs "$D/work" "$D/scene$1" 1 >/dev/null && python3 -c "import json;[print(c['what']) for c in json.load(open('$D/scene$1/scene.json'))['placement']]"; }
bad=$(found 1); echo "fixes off:"; echo "$bad"
for want in 'me is inside mum|mum is inside me' 'is inside the prop' "dad's (head|face)" 'clock floats'; do echo "$bad" | grep -Eq "$want" || { echo "SELFTEST FAILED: planted fault not found: $want"; exit 1; }; done
good=$(found ''); [ -z "$good" ] || { echo "SELFTEST FAILED: still wrong with the fixes on:"; echo "$good"; exit 1; }
echo "placement selftest ok"
