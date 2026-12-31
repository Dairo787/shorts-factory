#!/bin/bash
# look.sh <run id> <folder>   wait for a run, fetch only its contact sheets and log
R=Dairo787/shorts-factory; O=$2; mkdir -p "$O"
until s=$(gh run view $1 -R $R --json status -q .status 2>/dev/null) && [ "$s" = completed ]; do sleep 12; done
gh run download $1 -R $R -n sheet -D "$O"; gh run view $1 -R $R --json conclusion -q .conclusion; cat "$O/log.txt"; ls "$O"
