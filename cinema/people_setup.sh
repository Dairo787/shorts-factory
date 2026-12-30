#!/bin/bash
# Install the free character generator (MPFB, GPL) and its MakeHuman packs (CC0, a few CC-BY) on a cloud machine
set -eo pipefail
B=$1; W=$(mktemp -d); cd $W
$B --online-mode -b --command extension sync >/dev/null
$B --online-mode -b --command extension install -e mpfb | tail -2
D=~/.config/blender/4.5/extensions/.user/blender_org/mpfb/data; mkdir -p $D
M=https://files.makehumancommunity.org
for p in asset_packs/{makehuman_system_assets/makehuman_system_assets_cc0,skins01/skins01_cc0,skins02/skins02_cc0,hair01/hair01_cc0,hair02/hair02_ccby,hair03/hair03_ccby,shirts01/shirts01_cc0,shirts03/shirts03_ccby,pants01/pants01_cc0,pants02/pants02_ccby,pants03/pants03_ccby,shoes02/shoes02_ccby,eyebrows01/eyebrows01_cc0,eyelashes01/eyelashes01_cc0} functional/{haireditor,faceunits01}; do
  (curl -sfL --retry 4 -o $(basename $p).zip $M/$p.zip && unzip -qo $(basename $p).zip -d $D && rm $(basename $p).zip || echo "PACK MISSING $p") &
done; wait
du -sh $D; ls $D
