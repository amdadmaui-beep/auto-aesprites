#!/usr/bin/env bash
# Cuts stand-in footage plates out of the reference video (not committed: plates/ is gitignored).
# Swap these for your own footage: same names, same sizes, 30 fps, frame index from 0.
set -euo pipefail
REF=${1:-../.reanimate/clip/ref.mp4}
P=plates; rm -rf $P; mkdir -p $P/main $P/raw $P/land $P/still
q="-q:v 3 -start_number 0"
# talking head as seen in the $100 card (411x722)
ffmpeg -v error -i "$REF" -vf "crop=411:722:233:300" $q $P/main/%04d.jpg
# raw footage in the $10 card (only the visible strip)
ffmpeg -v error -i "$REF" -vf "crop=168:450:72:422" $q $P/raw/%04d.jpg
# landscape card (323x152): land_plate.py crops along the card's measured top edge
python3 -I land_plate.py
# stills for tiles and b-roll cards
st(){ ffmpeg -v error -y -i "$REF" -vf "select=eq(n\,$1),crop=$2" -frames:v 1 -q:v 2 $P/still/$3.jpg; }
st 59 106:110:329:470 t1; st 59 106:110:437:462 t2; st 59 106:110:277:565 t3
st 59 106:110:501:548 t4; st 59 106:110:358:672 t5; st 59 106:110:464:650 t6
st 30 257:458:269:398 girl
st 271 56:86:345:790 fan1; st 271 56:86:410:785 fan2; st 271 56:86:468:792 fan3
st 465 290:96:278:600 script; st 465 290:97:278:701 editor
ffmpeg -v error -y -i "$REF" -vn -ac 2 -ar 48000 $P/audio.wav
echo "plates ready"
