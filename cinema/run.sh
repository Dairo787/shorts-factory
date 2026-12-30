#!/bin/bash
# run.sh <what> <part>: one cloud machine's work
set -eo pipefail
B=~/cinema/$BL/blender; A=~/cinema/assets; mkdir -p out
[ $1 = mix ] && set -- ${2%%:*} ${2#*:}   # one run can mix kinds of work: "people:max", "test:moctest"
case $1 in
  sheet) $B -b --python-exit-code 1 -P cinema/sheet.py -- $A out ${2%/*} ${2#*/} 2>&1 | grep -E "ASSET|Error" | tee out/sheet-${2%/*}.txt ;;
  test) A=$A PEOPLE=$PWD/people OUT=$PWD/out $B -b --python-exit-code 1 -P cinema/$2.py 2>&1 | grep -vE '^Fra:|^Saved' | tee out/$2.txt ;;
  shot) IFS=: read -r n fr w spp <<< "$2"; mod=${MOD:-run200}; [ -z "$MOD" ] && [[ $n == h* ]] && mod=heart; A=$A PEOPLE=$PWD/people OUT=$PWD/out $B -b --python-exit-code 1 -P cinema/render.py -- $mod $n $fr ${w:-1080} ${spp:-64} 2>&1 | tee out/$n-$fr.log | grep -vE '^Fra:|^Saved' | tee out/$n-$fr.txt ;;
  drape) A=$A PEOPLE=$PWD/people OUT=$PWD/out NAMES=$2 $B -b --python-exit-code 1 -P cinema/drape.py 2>&1 | grep -vE '^Fra:|^Saved' | tee out/drape_$2.txt ;;
  car) A=$A OUT=$PWD/out $B -b --python-exit-code 1 -P cinema/cars.py -- $2 2>&1 | grep -vE '^Fra:|^Saved' | tee out/car_$2.txt ;;
  people) bash cinema/people_setup.sh $B; A=$A $B -b --python-exit-code 1 -P cinema/people.py -- cinema/people.json $2 out 2>&1 | grep -vE '^Fra:|^Saved' | tee out/$2.txt ;;
  licence) bash cinema/people_setup.sh $B >/dev/null; for c in ${2//,/ }; do f=$(find ~/.config/blender -ipath "*$c*" -name "*.mhclo" | sort | sed -n 1p); echo "## $c"; echo "$f"; [ -z "$f" ] || grep -iE 'author|licen|credit|copyright|^name|description' "$f" || true; done | tee out/licence.txt ;;
  vet) A=$A OUT=$PWD/out NAMES=$2 $B -b --python-exit-code 1 -P cinema/vet.py 2>&1 | grep -vE '^Fra:|^Saved' | tee out/vet.txt ;;
  takes) A=$A PEOPLE=$PWD/people OUT=$PWD/out NAMES=$2 $B -b --python-exit-code 1 -P cinema/takes.py 2>&1 | grep -vE '^Fra:|^Saved' | tee out/takes.txt ;;
  scout) pip install -q pillow; python3 cinema/scout.py cinema/scout.json out ;;
  *) echo "unknown job $1"; exit 1 ;;
esac
