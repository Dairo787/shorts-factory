#!/bin/bash
# One cloud job. $1 = what to do, the rest = its options.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out ~/amb
SECONDS=0
case $1 in
contact) python3 ambience/fetch.py ~/amb; pip install -q --break-system-packages pillow; python3 ambience/contact.py ~/amb/tex out/contact.jpg;;
esac
echo "$* took $SECONDS s" | tee -a out/time.txt
