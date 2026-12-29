#!/bin/bash
# run.sh <what> <part>: one cloud machine's work
set -eo pipefail
B=~/cinema/$BL/blender; A=~/cinema/assets; mkdir -p out
case $1 in
  sheet) $B -b -P cinema/sheet.py -- $A out ${2%/*} ${2#*/} 2>&1 | grep -E "ASSET|Error" | tee out/sheet-${2%/*}.txt ;;
  *) echo "unknown job $1"; exit 1 ;;
esac
