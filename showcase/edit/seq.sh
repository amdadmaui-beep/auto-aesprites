#!/bin/bash
# seq.sh T0 N TAG : side-by-side ref|ours at 30fps for N frames from T0 (ours from build/final.mp4)
T0=$1; N=$2; TAG=$3
ffmpeg -v error -y -ss $T0 -i ../../.reanimate/ref7/ref.mp4 -frames:v $N -vf "crop=666:374:27:331,scale=333:187" build/r_%03d.png
ffmpeg -v error -y -ss $T0 -i build/final.mp4 -frames:v $N -vf "scale=333:187" build/o_%03d.png
for i in $(seq -f %03g 1 $N); do ffmpeg -v error -y -i build/r_$i.png -i build/o_$i.png -filter_complex "[0][1]hstack,drawtext=text='$i':fontcolor=red:fontsize=14:x=3:y=3" build/p_$i.png; done
ffmpeg -v error -y -i build/p_%03d.png -vf "tile=3x$(( (N+2)/3 ))" -frames:v 1 build/$TAG.jpg; rm build/r_*.png build/o_*.png build/p_*.png
