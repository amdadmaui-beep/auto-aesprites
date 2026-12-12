#!/usr/bin/env bash
# Builds plates/ for the reel. Frame n of a plate is shown at program time n/30.
# Sources: NASA "Kate Rubins: Scientist in Space" (jsc2021m000150, public domain, NASA JSC) cut by edl.py,
# and Mixkit #4503 "Students walking on a university campus" (Mixkit Stock Video Free License).
set -euo pipefail
NASA=jsc2021m000150_Kate_Rubins_Scientist_in_Space-MP4
[ -s src/rubins.mp4 ] || curl -sSfL -o src/rubins.mp4 "https://images-assets.nasa.gov/video/$NASA/$NASA~large.mp4"
[ -s src/campus.mp4 ] || curl -sSfL -o src/campus.mp4 https://assets.mixkit.co/videos/4503/4503-720.mp4
[ -s build/prog.mkv ] || python3 -I edl.py
P=plates; rm -rf $P; mkdir -p $P/main $P/land $P/raw $P/tiles $P/still $P/campus $P/station
q="-q:v 3 -start_number 0"
grade="eq=contrast=1.06:saturation=1.1:brightness=-0.01"
# talking head / b-roll in the $100 card: 9:16 centre crop of the program
python3 -I main_plate.py
# landscape card (stack beat): full width of the program
ffmpeg -v error -i build/prog.mkv -vf "crop=1280:602:0:59,scale=646:304,$grade" $q $P/land/%04d.jpg
# $10 card: the same cut with no edit on it, flat
ffmpeg -v error -i build/prog.mkv -vf "scale=-2:900,crop=336:900:630:0,eq=contrast=0.9:saturation=0.75:brightness=0.03" $q $P/raw/%04d.jpg
# tile ring (frames 120-240): her experiments, straight from the NASA video
tile(){ mkdir -p $P/tiles/$1; ffmpeg -v error -ss $2 -t 4.1 -i src/rubins.mp4 -vf "fps=30,$3" -q:v 3 -start_number 120 $P/tiles/$1/%04d.jpg; }
tile t3 64.0 "crop=405:720:560:0,scale=540:960"   # Kate holding a sample (opens as the 9:16 card)
tile t1 40.5 "crop=700:720:290:0,scale=240:250"   # plant water management
tile t2 55.5 "crop=700:720:290:0,scale=240:250"   # monoclonal antibodies
tile t4 80.5 "crop=700:720:290:0,scale=240:250"   # cardinal heart
tile t5 95.5 "crop=700:720:290:0,scale=240:250"   # microscope screen
tile t6 175.5 "crop=700:720:200:0,scale=240:250"  # biomolecule sequencing at the laptop
# fanned cards under "MORE EXPERIMENTS"
st(){ ffmpeg -v error -y -ss $1 -i src/rubins.mp4 -frames:v 1 -vf "$2" -q:v 2 $P/still/$3.jpg; }
st 45.5 "crop=500:720:390:0,scale=144:208" fan1
st 70.5 "crop=500:720:390:0,scale=144:208" fan2
st 85.5 "crop=500:720:390:0,scale=144:208" fan3
# stack cards: "University campus" (from f715) and "Space station" (from f825)
ffmpeg -v error -ss 1 -t 4.6 -i src/campus.mp4 -vf "fps=30,crop=1280:381:0:170,scale=646:192,$grade" -q:v 3 -start_number 715 $P/campus/%04d.jpg
ffmpeg -v error -ss 120 -t 1.2 -i src/rubins.mp4 -vf "fps=30,crop=1280:381:0:170,scale=646:192,$grade" -q:v 3 -start_number 825 $P/station/%04d.jpg
echo plates ready
