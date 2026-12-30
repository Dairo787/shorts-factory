#!/bin/bash
# gather.sh <run id> <folder> [module]: collect the rendered frames of a cloud run into one folder (newest wins) and list what is missing
set -e; T=$(mktemp -d); gh run download "$1" -R Dairo787/shorts-factory -D "$T" >/dev/null 2>&1 || true; for x in $(find "$T" -name '*-still.log' -o -name '*-every*.log'); do rm -rf "$(dirname "$x")"; done; mkdir -p "$2"; find "$T" -name '*.jpg' -exec mv -f {} "$2"/ \;; rm -rf "$T"
python3 - "$2" "$(dirname "$0")/${3:-run200}.py" <<'P'
import os, re, sys, json
T = re.findall(r"\('([a-z]\w+)', (\d+), (\d+)\)", open(sys.argv[2]).read()); have = set(os.listdir(sys.argv[1])); M = [(n, i) for n, a, b in T for i in range(1, int(b) - int(a) + 1) if f'{n}_{i:03d}.jpg' not in have]
R = []
for n, i in M:
    if R and R[-1][0] == n and R[-1][2] == i - 1 and i - R[-1][1] < 6: R[-1][2] = i
    else: R.append([n, i, i])
print(len(have), 'frames,', len(M), 'missing'); print(json.dumps([f'shot:{n}:{a}-{b}' for n, a, b in R]))
P
