#!/bin/bash
# FINAL = finished film; NO Edit = same film as un-animated held frames, flat grade. Reference audio.
set -e
FINAL=${1:-../ave-intro/AVE_Studio_Intro_16x9.mp4}; AUD=${2:-../.reanimate/ref7/ref.mp4}; OUT=${3:-AVE_Showcase_9x16.mp4}; RAW=${4:-}
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$FINAL")
ffmpeg -v error -y -loop 1 -framerate 30 -t $D -i build/bg.png -i "$FINAL" -i "${RAW:-$FINAL}" \
  -loop 1 -framerate 30 -t $D -i build/maskTop.png -loop 1 -framerate 30 -t $D -i build/maskBot.png \
  -loop 1 -framerate 30 -t $D -i build/maskPills.png -loop 1 -framerate 30 -t $D -i build/fg.png -i "$AUD" \
  -filter_complex "
[1:v]fps=30,scale=1000:562:force_original_aspect_ratio=increase,crop=1000:562,fade=in:st=0:d=0.1:color=white,pad=1080:1920:40:496,format=rgba[top];
[3:v]format=gray[mt];[top][mt]alphamerge[topm];
[2:v]fps=30,$( [ -n "$RAW" ] && echo 'null' || echo "select='eq(n\,0)+gte(t-prev_selected_t\,1.6)'"),fps=30,scale=592:364:force_original_aspect_ratio=increase,crop=592:364,eq=contrast=0.86:saturation=0.55:brightness=-0.035:gamma=1.05,pad=1080:1920:244:1156,format=rgba[bot];
[4:v]format=gray[mb];[bot][mb]alphamerge[botm];
[0:v][topm]overlay=shortest=1[c1];[c1][botm]overlay[c2];
[c2]split[c3][c4];[c4]gblur=sigma=9[bl];[5:v]format=gray[mp];[bl][mp]alphamerge[blm];[c3][blm]overlay[c5];
[c5][6:v]overlay,format=yuv420p[v];
[7:a]atrim=0:$D,afade=t=out:st=$(echo "$D-0.6"|bc):d=0.6[a]" \
  -map "[v]" -map "[a]" -t $D -c:v libx264 -crf 16 -preset medium -r 30 -c:a aac -b:a 256k "$OUT"
