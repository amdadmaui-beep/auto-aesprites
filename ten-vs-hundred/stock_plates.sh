#!/usr/bin/env bash
# Builds plates/ from openly licensed Mixkit stock footage (Mixkit Stock Video Free License:
# free for commercial and non-commercial use, no attribution required; https://mixkit.co/license/).
# Frame n of every plate sequence is shown at t = n/30 in the reel.
set -euo pipefail
SRC=plates/src; P=plates; mkdir -p $SRC
for id in 41272 41289 41271 41273 42323 42316 50422 42310 42308 49141 42305 42283; do
  [ -s $SRC/$id.mp4 ] || curl -sSf --retry 4 -o $SRC/$id.mp4 https://assets.mixkit.co/videos/$id/$id-720.mp4
done
rm -rf $P/main $P/land $P/raw $P/tiles $P/script $P/editor $P/still; mkdir -p $P/main $P/land $P/raw $P/tiles $P/script $P/editor $P/still
q="-q:v 3"
grade="eq=contrast=1.08:saturation=1.08:brightness=-0.02"
# talking head (41272), 9:16 crop following the face (x 0.40 -> 0.44 of the frame over the clip)
cx="(0.40+0.04*min((t+SS)/12.5\,1))*1280-202"
ffmpeg -v error -ss 0 -t 1 -i $SRC/41272.mp4 -vf "fps=30,crop=405:720:'${cx/SS/0}':0,scale=822:1444,$grade" $q -start_number 0 $P/main/%04d.jpg
ffmpeg -v error -ss 1 -t 12.45 -i $SRC/41272.mp4 -vf "fps=30,crop=405:720:'${cx/SS/1}':0,scale=822:1444,$grade" $q -start_number 195 $P/main/%04d.jpg
for n in $(seq 30 194); do ln -sf 0029.jpg $P/main/$(printf %04d $n).jpg; done
# landscape card: the same clip, full width (aspect 323:152), continuing the speech from n339
ffmpeg -v error -ss 5.8 -t 7.6 -i $SRC/41272.mp4 -vf "fps=30,crop=1280:602:0:30,scale=646:304,$grade" $q -start_number 339 $P/land/%04d.jpg
# $10 card: the raw, ungraded vertical take with the mic in front (41289), flat look
ffmpeg -v error -t 18.9 -i $SRC/41289.mp4 -vf "fps=30,scale=-2:900,crop=336:900:70:0,eq=contrast=0.9:saturation=0.8:brightness=0.03" $q -start_number 0 $P/raw/%04d.jpg
# UGC tiles, n30-n105 (t3 is the 9:16 card that opens the cluster)
tile(){ mkdir -p $P/tiles/$1; ffmpeg -v error -ss $3 -t 2.6 -i $SRC/$2.mp4 -vf "fps=30,$4" $q -start_number 30 $P/tiles/$1/%04d.jpg; }
tile t3 42323 1.0 "scale=540:960"
tile t1 42316 2.0 "crop=720:750:0:120,scale=240:250"
tile t2 50422 3.0 "crop=691:720:250:0,scale=240:250"
tile t4 42310 4.0 "crop=720:750:0:120,scale=240:250"
tile t5 42308 1.0 "crop=720:750:0:60,scale=240:250"
tile t6 49141 2.0 "crop=691:720:270:0,scale=240:250"
# fanned cards under "VIDEOS"
st(){ ffmpeg -v error -y -ss $2 -i $SRC/$1.mp4 -frames:v 1 -vf "$3" -q:v 2 $P/still/$4.jpg; }
st 42305 3 "crop=720:1040:0:60,scale=144:208" fan1
st 42308 8 "crop=720:1040:0:60,scale=144:208" fan2
st 42283 2 "crop=300:433:490:150,scale=144:208" fan3
# role cards, black and white like the reference
ffmpeg -v error -ss 8 -t 2.6 -i $SRC/41271.mp4 -vf "fps=30,crop=1280:381:0:200,scale=646:192,hue=s=0,eq=contrast=1.15" $q -start_number 422 $P/script/%04d.jpg
ffmpeg -v error -ss 4 -t 1.5 -i $SRC/41273.mp4 -vf "fps=30,crop=1280:381:0:230,scale=646:192,hue=s=0,eq=contrast=1.15" $q -start_number 453 $P/editor/%04d.jpg
echo "stock plates ready"
