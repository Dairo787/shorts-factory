#!/bin/bash
# run.sh <what> <part>: one cloud machine's work
set -eo pipefail
B=~/cinema/$BL/blender; A=~/cinema/assets; mkdir -p out
case $1 in
  sheet) $B -b -P cinema/sheet.py -- $A out ${2%/*} ${2#*/} 2>&1 | grep -E "ASSET|Error" | tee out/sheet-${2%/*}.txt ;;
  people) bash cinema/people_setup.sh $B; A=$A $B -b -P cinema/people.py -- cinema/people.json $2 out 2>&1 | grep -vE '^Fra:|^Saved' | tail -60 | tee out/$2.txt ;;
  *) echo "unknown job $1"; exit 1 ;;
esac
